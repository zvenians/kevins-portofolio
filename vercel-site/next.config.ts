import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/project-shots/\\[filename\\]': ['./controlled-shots/**/*'] },
  async redirects() {
    return [{ source:'/resume/Kevin-Oloan-Simatupang-CV.pdf', destination:'/api/file?type=resume&download=1', permanent:false }];
  },
  async headers() {
    return [
      {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'SAMEORIGIN'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=(), payment=()'}]},
      {source:'/edisi/:page(resto|travel|care).html',headers:[{key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"}]},
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }
    ];
  }
};
export default nextConfig;
