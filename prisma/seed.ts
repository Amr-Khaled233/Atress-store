/**
 * Seeds the ATREES database:
 *  - the first admin user (from ADMIN_EMAIL / ADMIN_PASSWORD)
 *  - the settings singleton
 *  - a starter set of categories and products (skipped if products exist)
 *
 * Run with: npm run db:seed
 */
import { randomBytes } from 'node:crypto';

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? 'admin@atrees.com').toLowerCase();

/**
 * Never fall back to a fixed password: a default that ships in the repo would
 * be public knowledge. Without ADMIN_PASSWORD we mint a strong random one and
 * print it once, so an unattended seed can never leave a guessable account.
 */
// An empty ADMIN_PASSWORD="" counts as "not set", so `??` is not enough here.
const PROVIDED_PASSWORD = process.env.ADMIN_PASSWORD?.trim();
const GENERATED_PASSWORD = !PROVIDED_PASSWORD;
const ADMIN_PASSWORD = PROVIDED_PASSWORD || randomBytes(12).toString('base64url');

const CATEGORIES = [
  {
    name: 'Shirts',
    nameAr: 'قمصان',
    slug: 'shirts',
    description: 'Crisp cottons and structured collars, from workday oxfords to weekend linens.',
    sortOrder: 1,
  },
  {
    name: 'T-Shirts & Polos',
    nameAr: 'تي شيرت وبولو',
    slug: 't-shirts-polos',
    description: 'Heavyweight jersey and pique that keeps its shape wash after wash.',
    sortOrder: 2,
  },
  {
    name: 'Trousers',
    nameAr: 'بنطلونات',
    slug: 'trousers',
    description: 'Tailored chinos, relaxed denim and everything between.',
    sortOrder: 3,
  },
  {
    name: 'Jackets & Outerwear',
    nameAr: 'جاكيتات',
    slug: 'jackets-outerwear',
    description: 'Layers built for weather and for presence.',
    sortOrder: 4,
  },
  {
    name: 'Shoes',
    nameAr: 'أحذية',
    slug: 'shoes',
    description: 'Leather, suede and clean-lined sneakers.',
    sortOrder: 5,
  },
  {
    name: 'Accessories',
    nameAr: 'إكسسوارات',
    slug: 'accessories',
    description: 'Belts, wallets, watches and the details that finish a fit.',
    sortOrder: 6,
  },
];

const PRODUCTS: Array<{
  name: string;
  nameAr: string;
  slug: string;
  categorySlug: string;
  price: number;
  oldPrice?: number;
  description: string;
  sizes: string[];
  colors: string[];
  featured?: boolean;
  isNew?: boolean;
  inStock?: boolean;
}> = [
  {
    name: 'Oxford Slim-Fit Shirt',
    nameAr: 'قميص أوكسفورد سليم فيت',
    slug: 'oxford-slim-fit-shirt',
    categorySlug: 'shirts',
    price: 1250,
    oldPrice: 1550,
    description:
      'Long-staple Egyptian cotton woven into a classic oxford. Slim through the body with a\nstructured button-down collar that holds its shape all day.\n\n• 100% combed cotton\n• Mother-of-pearl buttons\n• Machine wash cold',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Sky Blue', 'Charcoal'],
    featured: true,
    isNew: true,
  },
  {
    name: 'Linen Camp-Collar Shirt',
    nameAr: 'قميص كتان بكولّة كامب',
    slug: 'linen-camp-collar-shirt',
    categorySlug: 'shirts',
    price: 1450,
    description:
      'Pure washed linen with an open camp collar and a relaxed drape. The summer answer to\nheat without losing the shape.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Sand', 'Olive', 'Off-White'],
    featured: true,
  },
  {
    name: 'Heavyweight Cotton Tee',
    nameAr: 'تي شيرت قطن سميك',
    slug: 'heavyweight-cotton-tee',
    categorySlug: 't-shirts-polos',
    price: 550,
    description:
      '240 gsm compact jersey with a ribbed neckline that will not stretch out. Cut boxy but\nnot oversized.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'Forest Green', 'Bone', 'Grey Melange'],
    featured: true,
    isNew: true,
  },
  {
    name: 'Pique Polo Shirt',
    nameAr: 'بولو بيكيه',
    slug: 'pique-polo-shirt',
    categorySlug: 't-shirts-polos',
    price: 780,
    oldPrice: 950,
    description: 'Textured pique cotton with a two-button placket and clean side vents.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Navy', 'Dark Green', 'White'],
  },
  {
    name: 'Tailored Chino Trousers',
    nameAr: 'بنطلون شينو',
    slug: 'tailored-chino-trousers',
    categorySlug: 'trousers',
    price: 1350,
    description:
      'Mid-rise twill chino with a tapered leg and just enough stretch to move in. Finished\nwith a clean waistband and hidden coin pocket.',
    sizes: ['30', '32', '34', '36', '38'],
    colors: ['Stone', 'Navy', 'Black', 'Olive'],
    featured: true,
  },
  {
    name: 'Slim Straight Denim',
    nameAr: 'جينز سليم ستريت',
    slug: 'slim-straight-denim',
    categorySlug: 'trousers',
    price: 1650,
    oldPrice: 1990,
    description:
      '13 oz rigid denim that fades with wear. Slim through the thigh, straight from the knee.',
    sizes: ['30', '32', '34', '36'],
    colors: ['Indigo', 'Washed Black'],
    isNew: true,
  },
  {
    name: 'Quilted Field Jacket',
    nameAr: 'جاكيت مبطن',
    slug: 'quilted-field-jacket',
    categorySlug: 'jackets-outerwear',
    price: 2850,
    description:
      'Water-repellent shell over a diamond-quilted lining, with a corduroy collar and four\nutility pockets.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Dark Green', 'Black'],
    featured: true,
  },
  {
    name: 'Wool Blend Overcoat',
    nameAr: 'معطف صوف',
    slug: 'wool-blend-overcoat',
    categorySlug: 'jackets-outerwear',
    price: 4200,
    description:
      'Single-breasted overcoat in a wool-rich melton. Structured shoulders, full lining, and a\nlength that works over a suit or a hoodie.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Charcoal', 'Camel'],
    inStock: false,
  },
  {
    name: 'Leather Derby Shoes',
    nameAr: 'حذاء ديربي جلد',
    slug: 'leather-derby-shoes',
    categorySlug: 'shoes',
    price: 2450,
    description:
      'Full-grain leather uppers on a stitched leather sole. Open-laced derby construction for\na roomier fit than an oxford.',
    sizes: ['40', '41', '42', '43', '44', '45'],
    colors: ['Black', 'Dark Brown'],
    featured: true,
  },
  {
    name: 'Minimal Leather Sneakers',
    nameAr: 'سنيكرز جلد',
    slug: 'minimal-leather-sneakers',
    categorySlug: 'shoes',
    price: 1890,
    description: 'Clean low-top silhouette in soft leather with a cupsole and no visible branding.',
    sizes: ['40', '41', '42', '43', '44'],
    colors: ['White', 'Black', 'Grey'],
    isNew: true,
  },
  {
    name: 'Full-Grain Leather Belt',
    nameAr: 'حزام جلد طبيعي',
    slug: 'full-grain-leather-belt',
    categorySlug: 'accessories',
    price: 650,
    description: 'Single-piece full-grain leather with a brushed gunmetal buckle. 35 mm width.',
    sizes: ['85', '90', '95', '100', '105'],
    colors: ['Black', 'Tan'],
  },
  {
    name: 'Bifold Leather Wallet',
    nameAr: 'محفظة جلد',
    slug: 'bifold-leather-wallet',
    categorySlug: 'accessories',
    price: 480,
    oldPrice: 590,
    description: 'Slim bifold with six card slots, a full-length note compartment and no bulk.',
    sizes: [],
    colors: ['Black', 'Brown'],
  },
];

async function main() {
  console.log('▸ Seeding ATREES database…');

  // 1. Admin user. An existing account keeps its current password.
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: ADMIN_EMAIL } });
  const createdAdmin = !existingAdmin;

  if (createdAdmin) {
    await prisma.adminUser.create({
      data: {
        email: ADMIN_EMAIL,
        name: 'ATREES Admin',
        password: await bcrypt.hash(ADMIN_PASSWORD, 12),
      },
    });
  }
  console.log(`  ${createdAdmin ? '✔ admin user created:' : '• admin user already exists:'} ${ADMIN_EMAIL}`);

  // 2. Settings singleton
  await prisma.settings.upsert({
    where: { id: 'settings' },
    update: {},
    create: {
      id: 'settings',
      storeName: 'ATREES',
      tagline: "Men's Fashion & More",
      taglineAr: "أزياء رجالية وأكثر",
      whatsappNumber: process.env.WHATSAPP_NUMBER ?? '201000000000',
      whatsappMsg: 'Hello ATREES 👋 I would like to ask about a product.',
      whatsappMsgAr: 'مرحباً ATREES 👋 حابب أسأل عن منتج.',
      heroTitle: 'Elevate Your Everyday Style',
      heroTitleAr: 'ارتقِ بأناقتك اليومية',
      heroSubtitle:
        'Premium menswear built from honest fabrics and cut to fit. Browse the collection and order in one message.',
      heroSubtitleAr:
        'أزياء رجالية فاخرة من خامات صادقة وبقصّات مضبوطة. تصفح المجموعة واطلب برسالة واحدة.',
      heroCtaTextAr: 'تسوق المجموعة',
      aboutTitle: 'Crafted for the Modern Man',
      aboutTitleAr: 'مصنوعة للرجل العصري',
      aboutText:
        'ATREES brings together timeless tailoring and contemporary streetwear, with pieces built from honest fabrics, cut to fit, and made to last well beyond the season.',
      aboutTextAr:
        'ATREES بتجمع بين الأناقة الكلاسيكية وروح الستريت وير العصرية، بقطع من خامات صادقة، وقصّات مضبوطة، ومصنوعة لتدوم أكثر من موسم.',
    },
  });
  console.log('  ✔ settings');

  // 3. Categories
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: { ...category, featured: true },
    });
  }
  console.log(`  ✔ ${CATEGORIES.length} categories`);

  // 4. Demo products — only when the catalogue is still empty
  const existingProducts = await prisma.product.count();
  if (existingProducts > 0) {
    console.log(`  • ${existingProducts} products already present, skipping demo products`);
  } else {
    const categoryMap = new Map(
      (await prisma.category.findMany({ select: { id: true, slug: true } })).map((category) => [
        category.slug,
        category.id,
      ]),
    );

    for (const [index, product] of PRODUCTS.entries()) {
      const categoryId = categoryMap.get(product.categorySlug);
      if (!categoryId) continue;

      const { categorySlug: _categorySlug, ...rest } = product;
      await prisma.product.create({
        data: {
          ...rest,
          categoryId,
          images: [],
          inStock: product.inStock ?? true,
          featured: product.featured ?? false,
          isNew: product.isNew ?? false,
          sortOrder: index,
          currency: 'EGP',
        },
      });
    }
    console.log(`  ✔ ${PRODUCTS.length} demo products (no images, upload them in the dashboard)`);
  }

  console.log('\n✅ Seed complete.');
  console.log(`   Admin email: ${ADMIN_EMAIL}`);

  if (createdAdmin) {
    console.log(`   Admin password: ${ADMIN_PASSWORD}`);
    if (GENERATED_PASSWORD) {
      console.log('   (generated for you because ADMIN_PASSWORD was not set)');
    }
    console.log('\n   Copy it now, it is not shown again.');
    console.log('   Change it from Admin > Settings after your first sign-in.\n');
  } else {
    console.log('   This account already existed, so its password was left unchanged.\n');
  }
}

main()
  .catch((error) => {
    console.error('✖ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
