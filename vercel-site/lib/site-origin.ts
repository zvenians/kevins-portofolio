export function canonicalOrigin() {
  const configured = process.env.PORTFOLIO_CANONICAL_ORIGIN;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol==='https:' && !url.username && !url.password) return url.origin;
    } catch { /* Fall back to the project's public URL. */ }
  }
  return 'https://portfolio-kevins.vercel.app';
}
