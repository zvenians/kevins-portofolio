import {languages,routes} from '../../../lib/catalogue';
import {render} from '../../../lib/edition';
import {publicPage} from '../../../lib/public-response';
export const dynamic='force-static';
export const dynamicParams=false;
export const generateStaticParams=()=>languages.flatMap(lang=>routes.map(key=>({segments:[lang,...key.split('/')]})));
export async function GET(_:Request,{params}:{params:Promise<{segments:string[]}>}){
 const [lang,...parts]=(await params).segments;
 const path=parts.join('/');
 if(!languages.includes(lang)||!routes.includes(path))return new Response(null,{status:404});
 const response=publicPage(render(lang,path));
 response.headers.set('Cache-Control','public, max-age=0, must-revalidate, s-maxage=60');
 return response;
}
