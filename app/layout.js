import './globals.css';

export const metadata = {
  title: 'Heartspace',
  description: 'Book calm, private sessions with Nia, your AI therapy companion.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2F5D8A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Outfit:wght@500;600;700&display=swap"
        />
      </head>
      <body>
        <div className="app">{children}</div>
      </body>
    </html>
  );
}
