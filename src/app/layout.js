import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from 'next-themes';
import InstallPWA from "@/components/InstallPWA";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  manifest: "/manifest.json",
  title: "Vision",
  description: "Modified By PateLxd",
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider attribute="class">
          {children}
          {/* <InstallPWA /> */}
        </ThemeProvider>
      </body>
    </html>
  );
}
