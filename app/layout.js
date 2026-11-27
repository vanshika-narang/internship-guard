import Nav from '@/components/Nav';
import './globals.css';

export const metadata = {
  title: 'InternGuard – Verified Internships & Fraud Detection',
  description: 'AI-powered internship fraud detection and verified internship listings for students. Spot fake offers and discover genuine career opportunities.',
  themeColor: '#F4EFE6',
};

export default function Root({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="aurora-canvas" aria-hidden="true">
          <div className="aurora-orb orb-1" />
          <div className="aurora-orb orb-2" />
          <div className="aurora-orb orb-3" />
        </div>
        <Nav />
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
