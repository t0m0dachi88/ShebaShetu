import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoProvider } from "@/context/demo-context";
import { AuthProvider } from "@/context/auth-context";
import { ThemeProvider } from "@/context/theme-context";
import { LanguageProvider } from "@/context/language-context";
import { ToastRegion } from "@/components/ui/confirm-dialog";

export const metadata: Metadata = {
  title: {
    default: "ShebaSetu (সেবাসেতু) ",
    template: "%s | ShebaSetu Prototype",
  },
  description:
    "Interactive frontend prototype for ShebaSetu: Bangladesh-focused healthcare resource discovery and coordination across ShebaSetu Pharma, ShebaSetu Blood, and planned Rescue modules.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
    { media: "(prefers-color-scheme: light)", color: "#FBFBF9" },
  ],
  width: "device-width",
  initialScale: 1,
};

const PREFERENCE_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('shebasetu_theme');var d=t!=='light';document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';var l=localStorage.getItem('shebasetu_lang');document.documentElement.lang=l==='bn'?'bn':'en';}catch(e){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';document.documentElement.lang='en';}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCE_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <DemoProvider>
              <AuthProvider>
                {children}
                <ToastRegion />
              </AuthProvider>
            </DemoProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
