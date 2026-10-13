import type { NextConfig } from "next";
const nextConfig: NextConfig={poweredByHeader:false,async headers(){return[{source:"/demo/:path*",headers:[{key:"Content-Security-Policy",value:"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; font-src 'self' data:"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"}]}]}};
export default nextConfig;
