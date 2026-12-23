import type { Metadata } from "next";
import { weddingContent } from "@/lib/wedding-content";
import "swiper/css";
import "swiper/css/effect-cards";
import "./globals.css";
import "./invitation-fonts.css";
import "./invitation-text.css";

const invitationTitle = "Thiệp mời đám cưới";
const shareTitle = `${invitationTitle} · ${weddingContent.coupleNames}`;
const shareDescription =
  "Trân trọng kính mời quý khách đến chung vui cùng Quốc Minh và Nhật Hà.";
const shareImage = {
  url: "/images/wedding-share.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: `Ảnh cưới của ${weddingContent.coupleNames}`,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.minhhawedding.online"),
  title: invitationTitle,
  description: shareDescription,
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "/",
    siteName: `Thiệp cưới ${weddingContent.coupleNames}`,
    locale: "vi_VN",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
