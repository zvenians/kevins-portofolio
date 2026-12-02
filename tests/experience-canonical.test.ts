import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('public portfolio visual source of truth', () => {
  const entry = file('vercel-site/lib/index-page.ts');
  const visual = file('vercel-site/public/atelier/experience.css');
  const responsive = file('vercel-site/public/atelier/mobile-ui.css');
  const interaction = file('vercel-site/public/atelier/index.js');

  it('loads a single edition stylesheet after the functional foundations', () => {
    expect(entry).toContain('/atelier/index.css');
    expect(entry).toContain('/atelier/mobile-ui.css');
    expect(entry).toContain('/atelier/experience.css');
    expect(entry).not.toContain('/atelier/v43.css');
    expect(entry).not.toContain('/atelier/v44.css');
    expect((entry.match(/atelier\/experience\.css/g) ?? []).length).toBe(1);
  });

  it('does not keep obsolete fan animations or the second-generation dock', () => {
    expect(responsive).not.toContain('Design lock v2');
    expect(responsive).not.toContain('folio-reference');
    expect(responsive).not.toContain('fixed fan deck');
    expect(visual).not.toContain('@keyframes folio-reference');
    expect(visual).not.toContain('.ring-orange{border-color:#e56c37}');
    for (const path of ['vercel-site/public/atelier/v43.css',
                        'vercel-site/public/atelier/v44.css',
                        'rules.md']) {
      expect(existsSync(resolve(process.cwd(), path))).toBe(false);
    }
  });

  it('centers the active cover and preserves image proportions',()=>{
    expect(visual).toContain('.covers {display:grid;place-items:center');
    expect(visual).toContain('object-fit:contain');
    expect(interaction).not.toContain('mountDock()');
  });

  it('keeps folio progress independent of the theatre timer',()=>{
    const folio=interaction.slice(interaction.indexOf('function mountProjectFolio()'),interaction.indexOf('function mountEditorialReveals()'));
    expect(folio).not.toContain('setTimeout');
    expect(interaction).toContain('show(demoIndex + 1)');
    expect(interaction).toContain('const schedule = () => stop()');
    expect(interaction).not.toContain('function mountSkills() {\n  const root');
  });

  it('provides a single smooth scroll clock with reduced-motion support',()=>{
    const motion=file('vercel-site/public/atelier/choreography.js');
    expect(motion).toContain('autoRaf:false');
    expect(motion).toContain('gsap.ticker.remove(tick)');
    expect(motion).toContain('prefers-reduced-motion');
  });

  it('keeps first-visit preferences and one current design brief', () => {
    const direction = file('design.md');
    expect(direction).toContain('White Editorial — Cinematic Engineering Portfolio');
    expect(direction).toContain('experience.css');
    expect(visual).toContain('#panel.prefs');
    expect(existsSync(resolve(process.cwd(), 'docs/quality-lock/SHOWCASE_VIDEO_LOCK.md'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'docs/quality-lock/RELEASE.md'))).toBe(true);
  });
});
