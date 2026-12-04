import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The paid plan was removed on 5 December 2026; old links to /pricing land on the open source page.
  async redirects() {
    return [{ source: "/pricing", destination: "/open-source", permanent: true }];
  },
};

export default nextConfig;
