import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RSS Reader',
  description: 'Technology news aggregator from major media outlets and tech companies',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
