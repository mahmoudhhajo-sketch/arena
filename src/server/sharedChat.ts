import {Express} from 'express';import {db} from '../db';import {clubs,shoutboxMessages} from '../db/schema';import {desc,gte,inArray} from 'drizzle-orm';import {records} from './records';
export function chatWeekStart(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(now).map(p=>[p.type,p.value]));
 const dayIndex=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(parts.weekday),noon=new Date(`${parts.year}-${parts.month}-${parts.day}T12:00:00Z`);noon.setUTCDate(noon.getUTCDate()-dayIndex-(dayIndex===0&&Number(parts.hour)<4?7:0));const localHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',hourCycle:'h23'}).format(noon)),start=new Date(noon);start.setUTCHours(4-(localHour-12),0,0,0);return start;
}
// Skip selected Monday resets. Resume the regular view the following Monday.
export function chatVisibleStart(now=new Date()){
 const start=chatWeekStart(now);
 return ['2026-10-19','2026-12-21'].includes(start.toISOString().slice(0,10))
   ? chatWeekStart(new Date(start.getTime()-1)) : start;
}
export function registerSharedChat(app:Express){app.get('/api/shoutbox',async(_req,res)=>{try{const start=chatVisibleStart();res.json((await db.select().from(shoutboxMessages).where(gte(shoutboxMessages.createdAt,start)).orderBy(desc(shoutboxMessages.createdAt)).limit(+start===+chatWeekStart()?250:1000)).reverse())}catch{res.status(500).json({error:'Chatten kunde inte hämtas.'})}});app.get('/api/online',async(_req,res)=>{try{const cutoff=Date.now()-5*60000,latest=new Map<string,any>();for(const s of await records('session'))if(!s.guest&&s.expires>Date.now()&&Number(s.lastSeen||0)>=cutoff&&(!latest.has(s.userId)||Number(latest.get(s.userId).lastSeen)<Number(s.lastSeen)))latest.set(s.userId,s);
 const teams=latest.size?await db.select({id:clubs.id,name:clubs.name,userId:clubs.userId}).from(clubs).where(inArray(clubs.userId,[...latest.keys()])):[];
 const byOwner=new Map(teams.map(team=>[team.userId,team]));
 res.json([...latest.values()].map(s=>({userId:s.userId,name:s.name,lastSeen:s.lastSeen,clubId:byOwner.get(s.userId)?.id,clubName:byOwner.get(s.userId)?.name})).sort((a,b)=>a.name.localeCompare(b.name,'sv')))}catch{res.status(500).json({error:'Onlinelistan kunde inte hämtas.'})}});app.post('/api/shoutbox',async(req:any,res)=>{try{const content=String(req.body.content||'').trim();if(!content||content.length>500)return res.status(400).json({error:'Skriv ett meddelande med högst 500 tecken.'});if(!req.arenaUser)return res.status(401).json({error:'Logga in för att skriva.'});const [message]=await db.insert(shoutboxMessages).values({userId:req.arenaUser.userId,authorName:req.arenaUser.name,content}).returning();res.json(message)}catch{res.status(500).json({error:'Meddelandet kunde inte sparas.'})}});}
