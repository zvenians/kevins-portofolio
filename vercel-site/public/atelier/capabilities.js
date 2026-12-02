import {toolkitMarkup,mountToolkit} from './toolkit.js';
export function capabilities(root,projects,language,esc){
  root.innerHTML=`<div class="domain-introduction"><p>Explore the engineering behind the interfaces.</p></div>${toolkitMarkup()}`;
  return mountToolkit(root.querySelector('.engineering-toolkit'),projects,esc,language);
}
