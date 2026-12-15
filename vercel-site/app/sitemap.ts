import {canonicalOrigin} from '../lib/site-origin';
import {languages,routes} from '../lib/catalogue';
export default function sitemap(){
 return languages.flatMap(l=>routes.map(key=>({url:canonicalOrigin()+(l==='en'?'':'/'+l)+(key==='home'?'/':'/'+key)})));
}
