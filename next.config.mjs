/** @type {import('next').NextConfig} */
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  workboxOptions: {
    disableDevLogs: true,
  },
  reloadOnOnline: true,
});

const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_DISCORD_WEBHOOK_URL: process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL,
  },
  experimental: {
    serverComponentsExternalPackages: [],
  },
};

export default withPWA(nextConfig);
