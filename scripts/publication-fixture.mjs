import { readFileSync } from 'node:fs';

// Used only by the localhost browser suite. Production starts without this import.
const source = readFileSync(new URL('../vercel-site/lib/content.ts',import.meta.url),'utf8');
const upstream = source.match(/GAS_URL = '([^']+)'/)[1];
const seeds = JSON.parse(readFileSync(new URL('../apps-script/source/projects.json',import.meta.url),'utf8'));
const settings = JSON.parse(readFileSync(new URL('../vercel-site/generated/fallback.json',import.meta.url),'utf8')).settings;
const nativeFetch = globalThis.fetch;
globalThis.fetch = (input,options) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.href === upstream+'?format=json') {
    const projects=seeds.filter(project=>project.visibility==='public');
    return Promise.resolve(Response.json({projects,settings,resume:null,suppressed:[]}));
  }
  return nativeFetch(input,options);
};
