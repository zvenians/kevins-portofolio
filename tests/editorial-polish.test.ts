import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';

const css=readFileSync('vercel-site/public/atelier/experience.css','utf8');
const js=readFileSync('vercel-site/public/atelier/index.js','utf8');

describe('issue 28 cinematic editorial polish',()=>{
  it('adapts cover sizing to the viewport',()=>{
    expect(css).toContain('width:min(76%,1100px)');
    expect(css).toContain('.cover {width:85%}');
  });

  it('projects horizontal position from fractional scroll progress',()=>{
    expect(js).toContain('draw(self.progress*(cards.length-1))');
    expect(js).toContain('const d = i-position');
    expect(js).toContain('rotateY(');
  });

  it('ties the footer and progress to the active record',()=>{
    expect(js).toContain("stage.querySelector('progress').value = position");
    expect(js).toContain("stage.querySelector('strong').textContent = card.dataset.title");
  });

  it('preserves the fixed Data Lab row contract',()=>{
    expect(css).toContain('#data-lab .data-lab-card:nth-child(1){grid-column:span 7}');
    expect(css).toContain('#data-lab .data-lab-card:nth-child(2){grid-column:span 5}');
    expect(css).toContain('#data-lab .data-lab-card:nth-child(3){grid-column:span 5}');
    expect(css).toContain('#data-lab .data-lab-card:nth-child(4){grid-column:span 7}');
    expect(css).toContain('grid-auto-flow:row');
    expect(css).not.toContain('grid-auto-flow:dense');
  });
});
