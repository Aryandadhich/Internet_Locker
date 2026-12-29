import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'One Buck Board | Your $0.50 space on the web. Forever.',
  description: 'Tap a dot to open a box or anywhere else to explore.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0b1122] text-foreground min-h-screen font-sans antialiased overflow-hidden select-none m-0 p-0">
        {children}
      </body>
    </html>
  );
}
