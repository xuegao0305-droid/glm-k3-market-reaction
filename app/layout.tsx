import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3001";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);

  return {
    metadataBase: base,
    title: "GLM-5.2与Kimi K3市场反应",
    description: "用完整股价路径、OpenRouter调用量和参数变化比较GLM-5.2与Kimi K3发布后的市场反应",
    openGraph: {
      title: "GLM-5.2与Kimi K3市场反应",
      description: "GLM利好集中在智谱，K3后两家纯模型股同步下跌",
      type: "website",
      images: [{ url: new URL("/og.png", base).toString(), width: 1734, height: 907 }],
    },
    twitter: {
      card: "summary_large_image",
      title: "GLM-5.2与Kimi K3市场反应",
      description: "GLM利好集中在智谱，K3后两家纯模型股同步下跌",
      images: [new URL("/og.png", base).toString()],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
