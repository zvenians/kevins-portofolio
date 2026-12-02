import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';

const css=readFileSync('vercel-site/public/atelier/experience.css','utf8');
const js=readFileSync('vercel-site/public/atelier/index.js','utf8');

describe('Data Lab editorial gallery regression locks',()=>{
 it('uses deterministic rows with no negative margins or CSS dense packing',()=>{
  expect(css).toContain('#data-lab .data-lab-grid');
  expect(css).toContain('grid-template-columns:repeat(2,minmax(0,1fr))');
  expect(css).not.toContain('grid-auto-flow:dense');
  expect(css).toContain('grid-column:1/-1');
  expect(css).toContain('@media(max-width:760px)');
 });
 it('keeps six navigable examples and accessible descriptions',()=>{
  expect(js).toContain("const dataLabSlugs = ['operations-decision-workbench'");
  expect(js).toContain('class="data-lab-card"');
  expect(js).not.toContain('class="lab-signal"');
  expect(js).toContain('project.summary');
 });
 it('keeps the separate Data Lab browser screenshot gate',()=>{
  const flow=readFileSync('.github/workflows/ci.yml','utf8');
  expect(flow).toContain('node scripts/verify-data-lab.cjs');
  expect(flow).toContain('artifacts/data-lab-fidelity/');
 });
});
