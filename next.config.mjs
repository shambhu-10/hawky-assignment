/** @type {import('next').NextConfig} */
// Static export so the build in /out can be served from any host.
// To serve under a sub-path (e.g. shambhu.dev/breltz) build with NEXT_PUBLIC_BASE_PATH=/breltz
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};
