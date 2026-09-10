'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import {
  authenticate,
  createSession,
  destroySession,
  requireAdmin,
  requireSession,
} from '@/lib/auth';
import { deleteImages, readImageUrl, readImageUrls } from '@/lib/blob';
import { Prisma } from '@prisma/client';

import { prisma } from '@/lib/db';
import { isValidWhatsapp, makeSlug, parseList, toInternationalNumber } from '@/lib/utils';

export type ActionState = { error?: string; success?: string } | null;

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function optional(form: FormData, key: string) {
  const value = text(form, key);
  return value === '' ? null : value;
}

function checked(form: FormData, key: string) {
  return form.get(key) === 'on' || form.get(key) === 'true';
}

function decimal(form: FormData, key: string) {
  const raw = text(form, key).replace(',', '.');
  if (raw === '') return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function integer(form: FormData, key: string, fallback = 0) {
  const parsed = Number.parseInt(text(form, key), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function fail(error: unknown, fallback: string): ActionState {
  if (error instanceof Error && error.message === 'UNAUTHORIZED') {
    return { error: 'msg.sessionExpired' };
  }
  // Prisma unique-constraint violation
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
    return { error: 'msg.duplicate' };
  }
  console.error('[admin action]', error);
  return { error: fallback };
}

/** Refreshes every surface that can show catalogue data. */
function revalidateStore() {
  revalidatePath('/', 'layout');
}

/* ------------------------------------------------------------------ auth */

export async function loginAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const email = text(form, 'email').toLowerCase();
  const password = text(form, 'password');
  const next = text(form, 'next') || '/admin';

  if (!email || !password) return { error: 'msg.credentialsMissing' };

  let admin: { id: string; email: string; name: string } | null = null;
  try {
    admin = await authenticate(email, password);
  } catch (error) {
    return fail(error, 'msg.dbUnreachable');
  }

  if (!admin) return { error: 'msg.credentialsWrong' };

  try {
    await createSession({ sub: admin.id, email: admin.email, name: admin.name });
  } catch (error) {
    return fail(error, 'msg.sessionFailed');
  }

  redirect(next.startsWith('/admin') ? next : '/admin');
}

export async function logoutAction() {
  await destroySession();
  redirect('/admin/login');
}

export async function changePasswordAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const session = await requireSession();
    const current = text(form, 'currentPassword');
    const next = text(form, 'newPassword');
    const confirm = text(form, 'confirmPassword');

    if (next.length < 8) return { error: 'msg.passwordShort' };
    if (next !== confirm) return { error: 'msg.passwordMismatch' };

    const admin = await authenticate(session.email, current);
    if (!admin) return { error: 'msg.passwordWrong' };

    const { hashPassword } = await import('@/lib/auth');
    await prisma.adminUser.update({
      where: { id: session.sub },
      data: { password: await hashPassword(next) },
    });

    return { success: 'msg.passwordUpdated' };
  } catch (error) {
    return fail(error, 'msg.passwordFailed');
  }
}

/* ------------------------------------------------------------ categories */

export async function saveCategoryAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireSession();

    const id = optional(form, 'id');
    const name = text(form, 'name');
    if (!name) return { error: 'msg.categoryNameRequired' };

    // The browser uploaded the file already; the form carries its URL.
    const image = readImageUrl(form, 'image');

    const data = {
      name,
      nameAr: optional(form, 'nameAr'),
      description: optional(form, 'description'),
      descriptionAr: optional(form, 'descriptionAr'),
      featured: checked(form, 'featured'),
      sortOrder: integer(form, 'sortOrder'),
      image,
    };

    if (id) {
      const previous = await prisma.category.findUnique({
        where: { id },
        select: { image: true, name: true, slug: true },
      });
      // Only re-slug when the name actually changed, so existing links survive.
      const slug = previous && previous.name !== name ? makeSlug(name) : undefined;

      await prisma.category.update({ where: { id }, data: slug ? { ...data, slug } : data });

      if (previous?.image && previous.image !== image) {
        await deleteImages([previous.image]);
      }
    } else {
      await prisma.category.create({ data: { ...data, slug: makeSlug(name) } });
    }

    revalidateStore();
  } catch (error) {
    return fail(error, 'msg.categoryFailed');
  }

  redirect('/admin/categories');
}

export async function deleteCategoryAction(form: FormData): Promise<void> {
  const id = text(form, 'id');
  try {
    await requireSession();
    if (!id) return;

    const category = await prisma.category.findUnique({
      where: { id },
      select: { image: true, products: { select: { images: true } } },
    });

    // Products cascade with the category — clean up their blobs too.
    const orphanImages = [
      ...(category?.image ? [category.image] : []),
      ...(category?.products.flatMap((product) => product.images) ?? []),
    ];

    await prisma.category.delete({ where: { id } });
    await deleteImages(orphanImages);

    revalidateStore();
  } catch (error) {
    console.error('[admin] delete category failed:', error);
  }

  redirect('/admin/categories');
}

/* -------------------------------------------------------------- products */

export async function saveProductAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireSession();

    const id = optional(form, 'id');
    const name = text(form, 'name');
    const categoryId = text(form, 'categoryId');
    const price = decimal(form, 'price');

    if (!name) return { error: 'msg.productNameRequired' };
    if (!categoryId) return { error: 'msg.productCategoryRequired' };
    if (price === null) return { error: 'msg.productPriceRequired' };

    const images = readImageUrls(form, 'images', 10);

    const data = {
      name,
      nameAr: optional(form, 'nameAr'),
      description: optional(form, 'description'),
      descriptionAr: optional(form, 'descriptionAr'),
      price,
      oldPrice: decimal(form, 'oldPrice'),
      currency: text(form, 'currency') || 'EGP',
      images,
      sizes: parseList(form.get('sizes')),
      colors: parseList(form.get('colors')),
      inStock: checked(form, 'inStock'),
      featured: checked(form, 'featured'),
      isNew: checked(form, 'isNew'),
      sortOrder: integer(form, 'sortOrder'),
      categoryId,
    };

    if (id) {
      const previous = await prisma.product.findUnique({
        where: { id },
        select: { images: true, name: true },
      });
      const slug = previous && previous.name !== name ? makeSlug(name) : undefined;

      await prisma.product.update({ where: { id }, data: slug ? { ...data, slug } : data });

      // Remove blobs the admin dropped from the gallery.
      const removed = (previous?.images ?? []).filter((url) => !images.includes(url));
      await deleteImages(removed);
    } else {
      await prisma.product.create({ data: { ...data, slug: makeSlug(name) } });
    }

    revalidateStore();
  } catch (error) {
    return fail(error, 'msg.productFailed');
  }

  redirect('/admin/products');
}

export async function deleteProductAction(form: FormData): Promise<void> {
  const id = text(form, 'id');
  try {
    await requireSession();
    if (!id) return;

    const product = await prisma.product.findUnique({
      where: { id },
      select: { images: true },
    });

    await prisma.product.delete({ where: { id } });
    await deleteImages(product?.images ?? []);

    revalidateStore();
  } catch (error) {
    console.error('[admin] delete product failed:', error);
  }

  redirect('/admin/products');
}

/** Inline toggles from the product table (stock / featured / new). */
export async function toggleProductFlagAction(form: FormData): Promise<void> {
  try {
    await requireSession();
    const id = text(form, 'id');
    const field = text(form, 'field');
    const value = checked(form, 'value');

    if (!id || !['inStock', 'featured', 'isNew'].includes(field)) return;

    await prisma.product.update({ where: { id }, data: { [field]: value } });
    revalidateStore();
    revalidatePath('/admin/products');
  } catch (error) {
    console.error('[admin] toggle failed:', error);
  }
}

/* -------------------------------------------------------------- settings */

export async function saveSettingsAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireSession();

    // Stored in international form so every wa.me link opens the chat, whatever
    // shape the number was typed in.
    const whatsappCountry = text(form, 'whatsappCountry').replace(/\D/g, '') || '20';
    const whatsappNumber = toInternationalNumber(text(form, 'whatsappNumber'), whatsappCountry);

    if (!isValidWhatsapp(whatsappNumber)) {
      return { error: 'msg.whatsappInvalid' };
    }

    const heroImage = readImageUrl(form, 'heroImage');

    const data = {
      storeName: text(form, 'storeName') || 'ATREES',
      tagline: text(form, 'tagline') || "Men's Fashion & More",
      taglineAr: optional(form, 'taglineAr'),
      whatsappNumber,
      whatsappCountry,
      whatsappMsg: text(form, 'whatsappMsg') || 'Hello ATREES 👋',
      whatsappMsgAr: optional(form, 'whatsappMsgAr'),
      phone: optional(form, 'phone'),
      email: optional(form, 'email'),
      address: optional(form, 'address'),
      addressAr: optional(form, 'addressAr'),
      facebook: optional(form, 'facebook'),
      instagram: optional(form, 'instagram'),
      tiktok: optional(form, 'tiktok'),
      heroTitle: text(form, 'heroTitle') || 'Elevate Your Everyday Style',
      heroTitleAr: optional(form, 'heroTitleAr'),
      heroSubtitle: text(form, 'heroSubtitle'),
      heroSubtitleAr: optional(form, 'heroSubtitleAr'),
      heroImage,
      heroCtaText: text(form, 'heroCtaText') || 'Shop the Collection',
      heroCtaTextAr: optional(form, 'heroCtaTextAr'),
      heroCtaLink: text(form, 'heroCtaLink') || '/products',
      aboutTitle: text(form, 'aboutTitle') || 'Crafted for the Modern Man',
      aboutTitleAr: optional(form, 'aboutTitleAr'),
      aboutText: text(form, 'aboutText'),
      aboutTextAr: optional(form, 'aboutTextAr'),
      currency: text(form, 'currency') || 'EGP',
    };

    const previous = await prisma.settings.findUnique({
      where: { id: 'settings' },
      select: { heroImage: true },
    });

    await prisma.settings.upsert({
      where: { id: 'settings' },
      create: { id: 'settings', ...data },
      update: data,
    });

    if (previous?.heroImage && previous.heroImage !== heroImage) {
      await deleteImages([previous.heroImage]);
    }

    revalidateStore();
    return { success: 'msg.settingsSaved' };
  } catch (error) {
    return fail(error, 'msg.settingsFailed');
  }
}

/* --------------------------------------------------------------- banners */

export async function saveBannerAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireSession();

    const id = optional(form, 'id');
    const title = text(form, 'title');
    if (!title) return { error: 'msg.bannerTitleRequired' };

    const image = readImageUrl(form, 'image');
    if (!image) return { error: 'msg.bannerImageRequired' };

    const data = {
      title,
      titleAr: optional(form, 'titleAr'),
      subtitle: optional(form, 'subtitle'),
      subtitleAr: optional(form, 'subtitleAr'),
      image,
      link: optional(form, 'link'),
      active: checked(form, 'active'),
      sortOrder: integer(form, 'sortOrder'),
    };

    if (id) {
      const previous = await prisma.banner.findUnique({ where: { id }, select: { image: true } });
      await prisma.banner.update({ where: { id }, data });
      if (previous?.image && previous.image !== image) await deleteImages([previous.image]);
    } else {
      await prisma.banner.create({ data });
    }

    revalidateStore();
    return { success: id ? 'msg.bannerUpdated' : 'msg.bannerAdded' };
  } catch (error) {
    return fail(error, 'msg.bannerFailed');
  }
}

export async function deleteBannerAction(form: FormData): Promise<void> {
  try {
    await requireSession();
    const id = text(form, 'id');
    if (!id) return;

    const banner = await prisma.banner.findUnique({ where: { id }, select: { image: true } });
    await prisma.banner.delete({ where: { id } });
    if (banner?.image) await deleteImages([banner.image]);

    revalidateStore();
    revalidatePath('/admin/homepage');
  } catch (error) {
    console.error('[admin] delete banner failed:', error);
  }
}

/* ------------------------------------------------------------- analytics */

/** Clears the view counter for one product, or for the whole catalogue. */
export async function resetViewsAction(form: FormData): Promise<void> {
  try {
    await requireSession();
    const id = optional(form, 'id');

    if (id) {
      await prisma.$transaction([
        prisma.productView.deleteMany({ where: { productId: id } }),
        prisma.product.update({ where: { id }, data: { views: 0 } }),
      ]);
    } else {
      await prisma.$transaction([
        prisma.productView.deleteMany({}),
        prisma.product.updateMany({ data: { views: 0 } }),
      ]);
    }

    revalidatePath('/admin/analytics');
    revalidatePath('/admin');
  } catch (error) {
    console.error('[admin] reset views failed:', error);
  }
}

/* ---------------------------------------------------------- admin users */

const MIN_PASSWORD = 8;

function normaliseEmail(form: FormData, key = 'email') {
  return text(form, key).toLowerCase();
}

/** Basic shape check. Delivery is what really proves an address, not a regex. */
function looksLikeEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/** Creates another admin account with a password the owner hands over. */
export async function createAdminAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireAdmin();

    const email = normaliseEmail(form);
    const name = text(form, 'name') || 'Admin';
    const password = text(form, 'password');
    const confirm = text(form, 'confirmPassword');

    if (!looksLikeEmail(email)) return { error: 'msg.emailInvalid' };
    if (password.length < MIN_PASSWORD) {
      return { error: 'msg.passwordShort' };
    }
    if (password !== confirm) return { error: 'msg.passwordMismatch' };

    const existing = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
    if (existing) return { error: 'msg.emailTaken' };

    const { hashPassword } = await import('@/lib/auth');
    await prisma.adminUser.create({
      data: { email, name, password: await hashPassword(password) },
    });

    revalidatePath('/admin/team');
    return { success: 'msg.accountCreated' };
  } catch (error) {
    return fail(error, 'msg.accountCreateFailed');
  }
}

/** Renames an admin or moves them to a different email address. */
export async function updateAdminAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireAdmin();

    const id = text(form, 'id');
    const email = normaliseEmail(form);
    const name = text(form, 'name') || 'Admin';

    if (!id) return { error: 'msg.accountMissing' };
    if (!looksLikeEmail(email)) return { error: 'msg.emailInvalid' };

    const clash = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
    if (clash && clash.id !== id) return { error: 'msg.emailTakenOther' };

    await prisma.adminUser.update({ where: { id }, data: { email, name } });

    revalidatePath('/admin/team');
    return { success: 'msg.accountUpdated' };
  } catch (error) {
    return fail(error, 'msg.accountUpdateFailed');
  }
}

/**
 * Sets another admin's password. The owner types it, so they can pass it on;
 * the recipient can change it later from Settings.
 */
export async function setAdminPasswordAction(
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireAdmin();

    const id = text(form, 'id');
    const password = text(form, 'password');
    const confirm = text(form, 'confirmPassword');

    if (!id) return { error: 'msg.accountMissing' };
    if (password.length < MIN_PASSWORD) {
      return { error: 'msg.passwordShort' };
    }
    if (password !== confirm) return { error: 'msg.passwordMismatch' };

    const target = await prisma.adminUser.findUnique({ where: { id }, select: { email: true } });
    if (!target) return { error: 'msg.accountMissing' };

    const { hashPassword } = await import('@/lib/auth');
    await prisma.adminUser.update({
      where: { id },
      data: { password: await hashPassword(password) },
    });

    revalidatePath('/admin/team');
    return { success: 'msg.accountPasswordSet' };
  } catch (error) {
    return fail(error, 'msg.accountPasswordFailed');
  }
}

/**
 * Removes an admin account.
 *
 * Two guards: you cannot remove yourself (that would lock you out mid-session),
 * and the last remaining admin cannot be removed (that would lock everyone out
 * with no way back in except a database edit).
 */
export async function deleteAdminAction(form: FormData): Promise<void> {
  try {
    const current = await requireAdmin();
    const id = text(form, 'id');
    if (!id || id === current.id) return;

    const total = await prisma.adminUser.count();
    if (total <= 1) return;

    await prisma.adminUser.delete({ where: { id } });
    revalidatePath('/admin/team');
  } catch (error) {
    console.error('[admin] delete admin failed:', error);
  }

  redirect('/admin/team');
}

/* ------------------------------------------------------------ page copy */

/**
 * Repeatable blocks arrive as one JSON string per list, produced by the
 * repeater in the form. Anything malformed is stored as null so the page falls
 * back to its built-in wording instead of rendering empty cards.
 */
function readBlocks(form: FormData, key: string, fields: string[]) {
  const raw = text(form, key);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const rows = parsed
      .filter((row): row is Record<string, unknown> => typeof row === 'object' && row !== null)
      .map((row) => Object.fromEntries(fields.map((f) => [f, String(row[f] ?? '').trim()])))
      .filter((row) => fields.some((f) => row[f] !== ''));

    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

/** Saves the editable copy of the About, Contact and Home pages. */
export async function savePagesAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireAdmin();

    await prisma.settings.upsert({
      where: { id: 'settings' },
      create: { id: 'settings' },
      update: {
        aboutTitle: text(form, 'aboutTitle') || 'Crafted for the Modern Man',
        aboutTitleAr: optional(form, 'aboutTitleAr'),
        aboutText: text(form, 'aboutText'),
        aboutTextAr: optional(form, 'aboutTextAr'),
        aboutIntro: optional(form, 'aboutIntro'),
        aboutIntroAr: optional(form, 'aboutIntroAr'),
        aboutIntro2: optional(form, 'aboutIntro2'),
        aboutIntro2Ar: optional(form, 'aboutIntro2Ar'),
        aboutPillars:
          readBlocks(form, 'aboutPillars', ['title', 'titleAr', 'text', 'textAr']) ?? Prisma.DbNull,
        aboutStats:
          readBlocks(form, 'aboutStats', ['value', 'valueAr', 'label', 'labelAr']) ?? Prisma.DbNull,

        contactTitle: optional(form, 'contactTitle'),
        contactTitleAr: optional(form, 'contactTitleAr'),
        contactText: optional(form, 'contactText'),
        contactTextAr: optional(form, 'contactTextAr'),
        contactCardTitle: optional(form, 'contactCardTitle'),
        contactCardTitleAr: optional(form, 'contactCardTitleAr'),
        contactCardText: optional(form, 'contactCardText'),
        contactCardTextAr: optional(form, 'contactCardTextAr'),

        homeFeatures:
          readBlocks(form, 'homeFeatures', ['title', 'titleAr', 'text', 'textAr']) ?? Prisma.DbNull,
      },
    });

    revalidateStore();
    return { success: 'msg.pagesSaved' };
  } catch (error) {
    return fail(error, 'msg.pagesFailed');
  }
}
