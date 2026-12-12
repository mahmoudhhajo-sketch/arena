import {sql} from 'drizzle-orm';
import {db} from '../db';
import {put} from './records';
import {readCookie,CHOICE_COOKIE} from './deviceIdentity';
const seen=new Map<string,{choice:string,at:number}>();
export async function observePrivacyChoice(req:any,userId:string){
 if(!userId||userId==='guest')return;
 const raw=readCookie(req,CHOICE_COOKIE),choice=/^yes-v1-\d{13}$/.test(raw)?'yes':raw==='no-v1'?'no':'unset',now=Date.now(),last=seen.get(userId);
 if(last?.choice===choice&&now-last.at<60000)return;
 try{await put('privacy-choice-observation','privacy-choice-'+userId,{userId,choice,observedAt:new Date(now).toISOString()});seen.set(userId,{choice,at:now});for(const[k,v]of seen)if(now-v.at>3600000)seen.delete(k)}catch{console.warn('Privacy choice observation could not be saved')}
}
export function registerPrivacyChoiceAudit(app:any){app.get('/api/administration/device-choices',async(req:any,res:any)=>{
 if(!req.arenaUser?.admin)return res.status(403).json({error:'Administratörsbehörighet krävs.'});res.setHeader('Cache-Control','no-store');
 const q=String(req.query.search||'').trim().slice(0,100),page=Math.max(1,Math.min(100000,Math.floor(Number(req.query.page)||1))),cutoff=new Date(Date.now()-180*86400000).toISOString();
 try{const result:any=await db.execute(sql`SELECT c.id,c.name,g.payload->>'choice' AS choice,g.payload->>'observedAt' AS "observedAt",count(*) OVER()::int AS total FROM clubs c LEFT JOIN game_records g ON g.kind='privacy-choice-observation' AND g.id='privacy-choice-'||c.user_id AND g.payload->>'observedAt'>=${cutoff} WHERE c.is_bot=false AND c.user_id IS NOT NULL AND (${q}='' OR strpos(lower(c.name),lower(${q}))>0 OR c.id=${q}) ORDER BY lower(c.name),c.id LIMIT 20 OFFSET ${(page-1)*20}`);const items=result.rows||result;res.json({items,pages:Math.max(1,Math.ceil((items[0]?.total||0)/20))})}catch{res.status(500).json({error:'Kakvalen kunde inte hämtas.'})}
})}
