import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vola & Vinci sul Borgo · Monti Azzurri',
  description:
    'Sorvola Serrapetrona, Tolentino, San Ginesio e Sarnano, prendi i biglietti al volo e completa il Passaporto dei Monti Azzurri.',
  icons: { icon: '/ticket.svg' },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#91d4ff',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <head>
        <link rel="preload" as="font" href="/fonts/nunito.woff2" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" href="/fonts/fraunces.woff2" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
