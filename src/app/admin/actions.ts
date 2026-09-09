'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { authenticate, createSession, destroySession, requireSession } from '@/lib/auth';
import { deleteImages, readImageUrl, readImageUrls } from '@/lib/blob';
import { prisma } from '@/lib/db';
import { makeSlug, normalizeWhatsapp, parseList } from '@/lib/utils';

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
    return { error: 'Your session expired. Please sign in again.' };
  }
  // Prisma unique-constraint violation
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
    return { error: 'A record with that name already exists — try a slightly different name.' };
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

  if (!email || !password) return { error: 'Enter both your email and password.' };

  let admin: { id: string; email: string; name: string } | null = null;
  try {
    admin = await authenticate(email, password);
  } catch (error) {
    return fail(error, 'Could not reach the database. Check your DATABASE_URL and try again.');
  }

  if (!admin) return { error: 'Incorrect email or password.' };

  try {
    await createSession({ sub: admin.id, email: admin.email, name: admin.name });
  } catch (error) {
    return fail(error, 'Could not start a session. Is AUTH_SECRET configured?');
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

    if (next.length < 8) return { error: 'The new password must be at least 8 characters.' };
    if (next !== confirm) return { error: 'The new passwords do not match.' };

    const admin = await authenticate(session.email, current);
    if (!admin) return { error: 'Your current password is incorrect.' };

    const { hashPassword } = await import('@/lib/auth');
    await prisma.adminUser.update({
      where: { id: session.sub },
      data: { password: await hashPassword(next) },
    });

    return { success: 'Password updated.' };
  } catch (error) {
    return fail(error, 'Could not update the password.');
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
    if (!name) return { error: 'The category name is required.' };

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
    return fail(error, 'Could not save the category.');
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

    if (!name) return { error: 'The product name is required.' };
    if (!categoryId) return { error: 'Choose a category for this product.' };
    if (price === null) return { error: 'Enter a valid price (0 or more).' };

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
    return fail(error, 'Could not save the product.');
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

    const whatsappNumber = normalizeWhatsapp(text(form, 'whatsappNumber'));
    if (whatsappNumber.length < 8) {
      return { error: 'Enter a full WhatsApp number including the country code (e.g. 201234567890).' };
    }

    const heroImage = readImageUrl(form, 'heroImage');

    const data = {
      storeName: text(form, 'storeName') || 'ATREES',
      tagline: text(form, 'tagline') || "Men's Fashion & More",
      taglineAr: optional(form, 'taglineAr'),
      whatsappNumber,
      whatsappMsg: text(form, 'whatsappMsg') || 'Hello ATREES 👋',
      whatsappMsgAr: optional(form, 'whatsappMsgAr'),
      phone: optional(form, 'phone'),
      email: optional(form, 'email'),
      address: optional(form, 'address'),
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
    return { success: 'Settings saved.' };
  } catch (error) {
    return fail(error, 'Could not save the settings.');
  }
}

/* --------------------------------------------------------------- banners */

export async function saveBannerAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  try {
    await requireSession();

    const id = optional(form, 'id');
    const title = text(form, 'title');
    if (!title) return { error: 'The banner title is required.' };

    const image = readImageUrl(form, 'image');
    if (!image) return { error: 'Upload an image for the banner.' };

    const data = {
      title,
      subtitle: optional(form, 'subtitle'),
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
    return { success: id ? 'Banner updated.' : 'Banner added.' };
  } catch (error) {
    return fail(error, 'Could not save the banner.');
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
