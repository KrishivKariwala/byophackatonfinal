/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Safe defaults for every response. (No Content-Security-Policy yet: the page needs inline start-up scripts and the Razorpay
  // checkout script, so a strict policy needs nonces first. Tracked in docs/SECURITY_REVIEW.md.)
  async headers() {
    // the street's photographs and the restaurants' pictures: kept by the browser (a day, then shown at once while a fresh copy is checked in the background) instead of being
    // asked about again, one by one, on every visit (the default for files in /public is "check every time")
    const KEEP = (seconds, stale) => [{ key: "Cache-Control", value: `public, max-age=${seconds}, stale-while-revalidate=${stale}` }];
    return [
      { source: "/street/:path*", headers: KEEP(86400, 2592000) },
      { source: "/kitchen/:path*", headers: KEEP(3600, 604800) },
      { source: "/restaurants/:path*", headers: KEEP(3600, 604800) },
      {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // the QR scanner needs the camera and the ETA button needs the location, both only on this site
        { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    },
    ];
  },
};
export default nextConfig;
