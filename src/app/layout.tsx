import type { Metadata } from 'next';
import { Orbitron, Space_Grotesk, Noto_Sans_Thai } from 'next/font/google';
import './globals.css';

const orbitron = Orbitron({
  variable: '--font-orbitron',
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
});

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const notoThai = Noto_Sans_Thai({
  variable: '--font-noto-thai',
  subsets: ['thai'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'COSMOS — Interactive 3D Universe',
  description:
    'Explore the infinite beauty of the cosmos in real-time WebGL 3D. Journey through the Solar System, spiral galaxies, nebulae, and supermassive black holes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${spaceGrotesk.variable} ${notoThai.variable} dark`}
    >
      <body className="min-h-screen bg-[#020512] text-slate-50 antialiased">
        {children}
      </body>
    </html>
  );
}
