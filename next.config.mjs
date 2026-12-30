const nextConfig = {
  transpilePackages: ["three"],
  allowedDevOrigins: ["192.168.1.18"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
