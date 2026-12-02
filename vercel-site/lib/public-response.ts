import { randomBytes } from 'node:crypto';

export function publicPage(html: string, status = 200, scriptNonce?: string) {
  const policy = [
    "default-src 'self'",
    "script-src 'self'" + (scriptNonce ? " 'nonce-" + scriptNonce + "'" : ''),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "frame-src 'self' blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self' mailto:",
    "frame-ancestors 'self'"
  ].join('; ');
  return new Response(html, {status,headers:{
    'content-type':'text/html; charset=utf-8',
    'cache-control':'private, no-store',
    'content-security-policy':policy
  }});
}

export const newScriptNonce = () => randomBytes(18).toString('base64');
