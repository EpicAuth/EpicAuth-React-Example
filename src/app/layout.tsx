import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EpicAuth React",
  description:
    "Client-side Next.js static export authentication example powered by EpicAuth and js-cookie",
};

const darkThemeBootstrapScript = `(function(){try{var d=document.documentElement;d.classList.add("dark");d.style.colorScheme="dark";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: darkThemeBootstrapScript }}
        />
      </head>
      <body className="min-h-full bg-background font-sans text-[14px] leading-relaxed text-foreground selection:bg-foreground selection:text-background">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
