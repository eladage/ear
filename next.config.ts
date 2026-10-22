import type { NextConfig } from 'next';
import { BASE_PATH } from './src/lib/base-path';

const nextConfig: NextConfig = {
  // The service (scripts/service) builds into .next-a / .next-b and switches between them
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Served under /ear, as a zone of the hub (~/dev/hub)
  basePath: BASE_PATH,
  allowedDevOrigins: ['100.73.249.1'],
  // Opened on its own (not through the hub), the bare port goes to the app instead of a 404
  async redirects() {
    return [{ source: '/', destination: BASE_PATH, basePath: false, permanent: false }];
  },
};

export default nextConfig;
