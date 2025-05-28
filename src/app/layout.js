import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from 'next-themes';
import InstallPWA from "@/components/InstallPWA";
import "./globals.css";
import { headers } from 'next/headers';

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

async function getIP() {
  try {
    const headersList = await headers();
    const forwarded = headersList.get('x-forwarded-for');
    let ip = forwarded ? forwarded.split(',')[0] : headersList.get('x-real-ip');

    // Clean up IPv6-mapped IPv4 address
    if (ip && ip.startsWith('::ffff:')) {
      ip = ip.replace('::ffff:', '');
    }

    console.log('Visitor IP:', ip);
    return ip;
  } catch (error) {
    console.error('Error fetching IP:', error);
    return null;
  }
}

export default async function RootLayout({ children }) {
  const ip = await getIP();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider attribute="class">
          {children}
          <InstallPWA />
          {ip && (
            <div style={{ display: 'none' }} data-ip={ip} />
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
