// web/app/layout.js
import Script from "next/script";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Gebeya - shop every seller in one place",
  description:
    "Browse fashion, shoes and more from independent sellers. Pay with Telebirr, CBE, any bank or cash on delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <head>
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link
          rel='preconnect'
          href='https://fonts.gstatic.com'
          crossOrigin=''
        />
        <link
          rel='stylesheet'
          href='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600;700&family=Kanit:ital,wght@1,700;1,800&family=Noto+Sans+Ethiopic:wght@400;600&display=swap'
        />
      </head>
      <body>
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Providers>
        <Script
          src='https://supportai-es8u.onrender.com/static/widget.js'
          data-key='pk_gebeya'
          data-color='#C2500F'
          data-greeting='Hello! Ask me about ordering, payment or delivery.'
          strategy='afterInteractive'
        />
      </body>
    </html>
  );
}
