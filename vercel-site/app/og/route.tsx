import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
export const dynamic='force-static';

export async function GET() {
  const logo = await readFile('public/sync/emerald-512.png', 'base64');
  return new ImageResponse(
    <div style={{width:1200,height:630,display:'flex',flexDirection:'column',justifyContent:'space-between',padding:'64px 72px',background:'#f2f1e9',color:'#121416',fontFamily:'sans-serif'}}>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:18,letterSpacing:3,borderBottom:'1px solid #d9dddf',paddingBottom:24}}><span>DIGITAL DEVELOPMENT</span><span>CREATIVE ENGINEERING</span></div>
      <div style={{display:'flex',flexDirection:'column'}}><img src={"data:image/png;base64,"+logo} alt="" width={360} height={360} style={{position:"absolute",left:660,top:-80}}/><strong style={{fontSize:88,letterSpacing:-5,lineHeight:1.05}}>ksyncode</strong><span style={{fontSize:42,marginTop:24,color:'#414a50'}}>Beyond the Interface.</span></div>
      <span style={{fontSize:18,color:'#555e65'}}>ksyncode</span>
    </div>,
    {width:1200,height:630}
  );
}
