import type { NextConfig } from "next";

/**
 * Next.js Configuration for React PWA (Web App)
 * 
 * [UPDATED - Ionic Migration]
 * Using Ionic React for UI components (web-native, no React Native dependencies)
 */
const nextConfig: NextConfig = {
  // Optimize bundle size
  experimental: {
    optimizePackageImports: [
      '@ionic/react',
    ],
  },
};

export default nextConfig;
