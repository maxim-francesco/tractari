import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  // URL policy: no trailing slash anywhere (/pagina/ -> 308 -> /pagina).
  trailingSlash: false,
  // The host rule in vercel.json leaves the bare root on the apex at 200, so the homepage
  // existed twice for search engines. This one covers it.
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'tractarimasinisibiu.ro' }],
        destination: 'https://www.tractarimasinisibiu.ro/',
        permanent: true,
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: false,
  }
};

export default nextConfig;
