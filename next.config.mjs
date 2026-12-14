/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Serve images as-is: the Vercel Image Optimization quota ran out and
    // /_next/image answered 402, leaving product photos blank.
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
};

export default nextConfig;
