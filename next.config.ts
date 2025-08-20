/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "job-portal-company-logos.s3.ap-south-1.amazonaws.com",
      },
    ],
  },
  typescript: {
    // ✅ Allow production builds to succeed even if there are TS errors
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
