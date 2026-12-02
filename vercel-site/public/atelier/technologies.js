export const domains = [
  ['Languages','Build the logic.',['JavaScript','TypeScript','Python','Go','PHP','HTML','CSS']],
  ['Frontend','Interfaces with clear state.',['React','Next.js','Vue','Tailwind CSS']],
  ['Backend','Connect validated workflows.',['Google Apps Script','Laravel','Node.js','Express','API']],
  ['Databases','Keep records connected.',['PostgreSQL','Firebase','MySQL','Google Sheets']],
  ['Cloud','Publish and maintain.',['Vercel','GitHub Pages','Firebase Hosting']],
  ['Data & automation','Make decisions inspectable.',['Excel','CSV Export','XLSX Export','SPSS']],
  ['Design & motion','Explain through interaction.',['GSAP','Lenis','CSS 3D','CSS Transitions','Three.js','SVG','Figma']],
  ['Development','Build, review, deliver.',['Git','GitHub','Vite','Documentation']]
];

export const logos = {
  JavaScript:'javascript',TypeScript:'typescript',Python:'python',Go:'go',PHP:'php',HTML:'html5',CSS:'css3',
  React:'react','Next.js':'nextjs',Vue:'vuejs','Tailwind CSS':'tailwindcss',Laravel:'laravel','Node.js':'nodejs',Express:'express',
  Firebase:'firebase',PostgreSQL:'postgresql',MySQL:'mysql',Git:'git',Figma:'figma'
};

const fold = text => text.toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases = {golang:'Go',js:'JavaScript',ts:'TypeScript',html5:'HTML',css3:'CSS',vuejs:'Vue',reactjs:'React',
  tailwind:'Tailwind CSS',gas:'Google Apps Script',appsscript:'Google Apps Script',postgres:'PostgreSQL',
  greensock:'GSAP',scrolltrigger:'GSAP',three:'Three.js',xlsx:'XLSX Export',csv:'CSV Export'};
const known = new Map(domains.flatMap(([, , names])=>names.map(name=>[fold(name),name])));
export const normalizeTechnology = value => Object.hasOwn(aliases,fold(value)) ? aliases[fold(value)] : known.get(fold(value)) || value;
export const technologyMatches = (name, query) => fold(name).includes(fold(query))
  || Object.entries(aliases).some(([alias,target])=>target===name && alias.includes(fold(query)));
