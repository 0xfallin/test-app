import './globals.css';
import './styles/base.css';
import './styles/pages.css';
import './styles/motion.css';
import './styles/mobile.css';

import './styles/mobile-art.css';
import './styles/loader.css';

export const metadata = {
  title: 'EmotradeX',
  description: 'EmotradeX — meet your robots. Hire a robot, earn daily payouts, withdraw to GCash, Maya or GoTyme.',
  applicationName: 'EmotradeX',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'EmotradeX', statusBarStyle: 'default' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16', type: 'image/x-icon' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FFFDFB',
};

const themeScript = `(function(){try{var t=localStorage.getItem('bota-theme');var d=t==='dark';document.documentElement.dataset.theme=d?'dark':'light';if(d){var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute('content','#17120F');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
