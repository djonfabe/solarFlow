/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/dashboard/en-attente",
        destination: "/en-attente",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
