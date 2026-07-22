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
    title: "中国旗舰模型即时影响追踪",
    description: "29天，中国模型与全球第一的差距由14分缩至3分，用能力、调用、生态和资本数据追踪GLM-5.2与Kimi K3的即时影响",
    openGraph: {
      title: "29天，中国模型与全球第一的差距由14分缩至3分",
      description: "中国旗舰模型即时影响追踪，用能力、调用、生态和资本数据记录GLM-5.2与Kimi K3发布后的变化",
      type: "website",
      images: [{ url: new URL("/og-v3.png", base).toString(), width: 1731, height: 909 }],
    },
    twitter: {
      card: "summary_large_image",
      title: "29天，中国模型与全球第一的差距由14分缩至3分",
      description: "中国旗舰模型即时影响追踪，用能力、调用、生态和资本数据记录GLM-5.2与Kimi K3发布后的变化",
      images: [new URL("/og-v3.png", base).toString()],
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
