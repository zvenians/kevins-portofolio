import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import projects from '../vercel-site/curated/featured-projects.json';

it('provides separate desktop and mobile evidence for every exhibition record', () => {
  const exhibition = projects.filter(p => p.featureOrder < 14);
  expect(exhibition).toHaveLength(14);
  const paths = new Set<string>();
  for (const project of exhibition) {
    const gallery = project.gallery ?? [];
    expect(gallery[0]?.path).toBe(project.shot);
    expect(gallery.some(image => image.viewport[0] >= 1280)).toBe(true);
    expect(gallery.some(image => image.viewport[0] <= 430)).toBe(true);
    for (const image of gallery) {
      expect(image.path).toMatch(/^\/project-shots\/[a-z0-9-]+\.webp$/);
      expect(paths.has(image.path)).toBe(false);
      paths.add(image.path);
      expect(image.path.startsWith('/project-shots/' + project.slug + '-')).toBe(true);
      expect(image.role && image.feature && image.date && image.route).toBeTruthy();
      const buffer = readFileSync(image.path.replace('/project-shots/', 'vercel-site/controlled-shots/'));
      expect(buffer.toString('ascii', 8, 12)).toBe('WEBP');
    }
  }
});
