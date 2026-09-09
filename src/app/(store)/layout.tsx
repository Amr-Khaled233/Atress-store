import Footer from '@/components/Footer';
import Header from '@/components/Header';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import { localized } from '@/lib/i18n/content';
import { getI18n } from '@/lib/i18n/server';
import { getCategories } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, { locale }] = await Promise.all([
    getSettings(),
    getCategories(),
    getI18n(),
  ]);

  const navCategories = categories.map((category) => ({
    name: localized(category.name, category.nameAr, locale),
    slug: category.slug,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-silver-100 dark:bg-gunmetal-950">
      <Header
        storeName={settings.storeName}
        tagline={localized(settings.tagline, settings.taglineAr, locale)}
        categories={navCategories}
        whatsappNumber={settings.whatsappNumber}
        whatsappMsg={localized(settings.whatsappMsg, settings.whatsappMsgAr, locale)}
      />

      <main className="flex-1">{children}</main>

      <Footer settings={settings} categories={navCategories} />

      <WhatsAppFloat
        number={settings.whatsappNumber}
        message={localized(settings.whatsappMsg, settings.whatsappMsgAr, locale)}
      />
    </div>
  );
}
