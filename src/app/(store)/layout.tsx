import Footer from '@/components/Footer';
import Header from '@/components/Header';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import { getCategories } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const navCategories = categories.map((category) => ({
    name: category.name,
    slug: category.slug,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-silver-100">
      <Header
        storeName={settings.storeName}
        tagline={settings.tagline}
        categories={navCategories}
        whatsappNumber={settings.whatsappNumber}
        whatsappMsg={settings.whatsappMsg}
      />

      <main className="flex-1">{children}</main>

      <Footer settings={settings} categories={navCategories} />

      <WhatsAppFloat number={settings.whatsappNumber} message={settings.whatsappMsg} />
    </div>
  );
}
