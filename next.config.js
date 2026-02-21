/** @type {import('next').NextConfig} */
const nextConfig = {
  // No remotePatterns - avoids Image Optimizer DoS (GHSA-9g9p-9gw9-jx7f)
  // Patched in Next.js 15.5.10 for RSC deserialization DoS (GHSA-h25m-26qc-wcjf)
};
module.exports = nextConfig;
