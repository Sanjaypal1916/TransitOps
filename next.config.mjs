/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "date-fns"],
  },
  allowedDevOrigins: ["192.168.1.12"],
};

export default nextConfig;
