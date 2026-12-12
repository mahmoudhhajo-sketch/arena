import {clubs} from '../db/schema';
import {eq} from 'drizzle-orm';
import {validDevice,pruneAccessLogs} from './deviceIdentity';
import {clientAddress} from './clientIp';
import {randomUUID,createHash} from 'node:crypto';
import {sql} from 'drizzle-orm';
import {db} from '../db';
import {put} from './records';
const seen=new Map<string,number>();let cleaned=0;
export function accessIp(req:any){return clientAddress(req).ip;}
/** Only server-resolved proxy addresses, no browser fingerprints or request contents. */
export async function recordAccess(req:any,userId:string,type:'login'|'logout'|'activity'){
 const now=Date.now(),ip=accessIp(req);if(!userId||userId==='guest')return;
 const deviceId=validDevice(req.arenaDeviceId)?req.arenaDeviceId:null;const key=userId+'|'+ip+'|'+deviceId,slot=Math.floor(now/1800000);if(type==='activity'&&seen.get(key)===slot)return;
 try{let device:any={};if(deviceId){const [club]=await db.select({id:clubs.id,name:clubs.name}).from(clubs).where(eq(clubs.userId,userId)).limit(1);device={deviceId,clubId:club?.id||null,clubName:club?.name||null,userAgent:String(req.headers?.['user-agent']||'').slice(0,512),consentAt:req.deviceConsentAt||null,consentVersion:'v1'};}await put('security-access','access-'+(type==='activity'?createHash('sha256').update(key+'|'+slot).digest('hex'):randomUUID()),{userId,type,...clientAddress(req),date:new Date(now).toISOString(),...device});if(type==='activity')seen.set(key,slot);
 if(now-cleaned>86400000){cleaned=now;await pruneAccessLogs(now);for(const[k,v]of seen)if(v<slot-1)seen.delete(k);}
 }catch{console.warn('Access audit could not be saved');}
}
export function registerAccessAudit(app:any){app.get('/api/administration/access',async(req:any,res:any)=>{
 if(!req.arenaUser?.admin)return res.status(403).json({error:'Administratörsbehörighet krävs.'});
 const userId=String(req.query.userId||''),page=Math.max(1,Math.min(100000,Math.floor(Number(req.query.page)||1)));if(!userId)return res.json({events:[],pages:1,total:0,shared:[]});
 try{const cutoff=new Date(Date.now()-90*86400000).toISOString();const result:any=await db.execute(sql`SELECT payload FROM game_records WHERE kind='security-access' AND payload->>'userId'=${userId} AND payload->>'date'>=${cutoff} ORDER BY payload->>'date' DESC LIMIT 20 OFFSET ${(page-1)*20}`);const count:any=await db.execute(sql`SELECT count(*)::int AS total FROM game_records WHERE kind='security-access' AND payload->>'userId'=${userId} AND payload->>'date'>=${cutoff}`);
 const shared:any=await db.execute(sql`SELECT DISTINCT c.name AS club, g.payload->>'ip' AS ip FROM game_records g JOIN clubs c ON c.user_id=g.payload->>'userId' WHERE g.kind='security-access' AND g.payload->>'ipSource' IN ('railway-x-real-ip-v1','direct-v1') AND g.payload->>'userId'<>${userId} AND g.payload->>'date'>=${cutoff} AND g.payload->>'ip' IN (SELECT payload->>'ip' FROM game_records WHERE kind='security-access' AND payload->>'userId'=${userId} AND payload->>'date'>=${cutoff} AND payload->>'ipSource' IN ('railway-x-real-ip-v1','direct-v1') AND payload->>'ip' IS NOT NULL) ORDER BY club,ip`);
 const total=(count.rows||count)[0]?.total||0;res.setHeader('Cache-Control','no-store');res.json({events:(result.rows||result).map((r:any)=>({...r.payload,ip:['railway-x-real-ip-v1','direct-v1'].includes(r.payload.ipSource)?r.payload.ip:null})),total,pages:Math.max(1,Math.ceil(total/20)),shared:shared.rows||shared});}catch{res.status(500).json({error:'Kontohistoriken kunde inte hämtas.'})}
 });}
