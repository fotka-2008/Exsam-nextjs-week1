import type { Metadata } from 'next';
import { Manrope, Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { GlobalOverlays } from '@/components/layout/GlobalOverlays';
import { getServerLocale } from '@/lib/localeServer';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700', '800']
});

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-montserrat',
  weight: ['600', '700', '800', '900']
});

export const metadata: Metadata = {
  title: 'KINOLUX — Кинотеатр, Афиша и Онлайн-Бронирование Билетов',
  description: 'Премиальный 3D и IMAX кинотеатр KinoLux в Душанбе и Худжанде. Афиша фильмов, расписание сеансов, выбор мест на схеме зала и мгновенное бронирование билетов онлайн.'
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getServerLocale();
  const htmlLang = locale === 'tj' ? 'tg' : locale;

  return (
    <html lang={htmlLang} className={`${manrope.variable} ${montserrat.variable}`}>
      <body>
        <LocaleProvider initialLocale={locale}>
          <QueryProvider>
            {children}
            <GlobalOverlays />
          </QueryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
