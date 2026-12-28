import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/app/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seeded",
  description: "A sowing calendar for US and Canadian gardeners.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var stored=localStorage.getItem("seeded-theme");var theme=stored==="dark"||stored==="light"?stored:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <Suspense fallback={<header className="navbar" />}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
