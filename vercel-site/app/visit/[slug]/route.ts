import {projects} from '../../../lib/catalogue';
export async function GET(_:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const p=projects.find(x=>x.slug===slug);
 return p?new Response(null,{status:302,headers:{location:p.liveUrl,'cache-control':'no-store'}}):new Response(null,{status:404});
}
