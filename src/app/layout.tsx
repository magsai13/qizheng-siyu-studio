import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "七政四余学习和实践看星盘 | Qi Zheng Si Yu Studio",
  description:
    "果老星宗七政四余多师对照研习、交互式实战看盘与同象不同验真实案例探索工作台 (Bilingual PWA)",
  manifest: "./manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "七政四余",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D1321",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-[#C9A45C]/30">{children}</body>
    </html>
  );
}
