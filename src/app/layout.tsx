import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI参赛助手 Web平台",
  description: "单文件 contest_main.md 驱动的生产级 AI 参赛工作台。"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
