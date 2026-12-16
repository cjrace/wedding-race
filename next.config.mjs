/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Dependabot handles upgrades, so keep these reminders out of AGENTS.md.
    agentUpgrade: false,
    optimizePackageImports: [
      "@mantine/core",
      "@mantine/hooks",
      "@tabler/icons-react",
    ],
  },
  output: "standalone",
  outputFileTracingIncludes: {
    "*": ["./node_modules/@img/sharp-*/lib/*"],
  },
};

export default nextConfig;
