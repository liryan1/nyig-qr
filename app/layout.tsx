import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const font = Poppins({
  subsets: ["latin"], weight: ["200", "400", "500", "600", "800"],
})

export const metadata: Metadata = {
  title: "QR Code Generator",
  description: "NYIG QR Code Generator",
  authors: [{ name: "Ryan Li", url: "https://github.com/liryan1" }],
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
    shortcut: ["/icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${font.className} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
