import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // O teste de MBTI deu lugar ao de Sociônica. Endereços antigos levam ao novo.
  async redirects() {
    return [
      { source: '/teste/mbti', destination: '/teste/socionics', permanent: false },
      { source: '/revisar/mbti', destination: '/revisar/socionics?parte=tipo', permanent: false },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
