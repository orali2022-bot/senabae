import type { Metadata } from 'next';
import { localeConfigs } from '@/i18n';
import { ReactNode } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const localeConfig = localeConfigs[locale as 'en' | 'ar'] || localeConfigs.en;

  return {
    title: 'Senaba - Micro Business Opportunities Platform',
    description:
      locale === 'en'
        ? 'Connect local talents with business opportunities'
        : 'ربط المواهب المحلية بالفرص التجارية',
    icons: {
      icon: '/favicon.ico',
    },
    openGraph: {
      locale,
    },
  };
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Don't await params here since it's a Server Component that returns JSX
  // The actual locale will be available in client components that await it
  
  return (
    <html lang="en" dir="ltr">
      <body className="font-sans">{children}</body>
    </html>
  );
}
