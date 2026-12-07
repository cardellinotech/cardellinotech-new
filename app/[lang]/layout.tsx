import type { Metadata } from 'next';
import '../globals.css';
export const metadata: Metadata = { metadataBase: new URL('https://cardellino.tech'), title: 'CardellinoTech — DevOps & Platform Engineering', description: 'Planbare Releases. Verlässliche Infrastruktur. DevOps, SRE und Cloud Engineering für Softwareteams – vom klaren Fahrplan bis zur laufenden Betreuung.' };
export function generateStaticParams() { return [{ lang: 'de' }, { lang: 'en' }]; }

export default async function RootLayout({children, params}: {children: React.ReactNode; params: Promise<{lang?: string}>}) {
  const {lang} = await params;
  return <html lang={lang === 'en' ? 'en' : 'de'} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
