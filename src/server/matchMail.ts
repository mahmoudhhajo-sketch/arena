import {sql} from 'drizzle-orm';
import {db} from '../db';
import {record,put} from './records';

const launch='2026-12-22';
const extras=new Set(['91116','52827','12419']);
const stockholm=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
const link='https://arenanspelet.com';
const greeting='Vi ses i Mambenna!\nZagge och spelledningen';
const first={
 subject:'Din första match i Arenan spelas idag!',
 text:`Hej!

Idag är det dags för din första match i Arenan! Gå in på https://arenanspelet.com och se till att ditt lag är redo för premiären.

- Ta ut din startuppställning.
- Glöm inte att fylla reservbänken – Yaraaz Vigil är en våldsam sport och skador är en del av spelet!
- Se över din taktik och hur du vill ta dig an motståndaren.

Matchen startar kl. 19.00 idag och kan följas live, minut för minut, under cirka en timme och en kvart. Du behöver dock inte vara inloggad eller aktiv under själva matchen. Det räcker att du har gjort din uppställning i förväg, så kan du ta del av resultatet och matchrapporten i efterhand.

Är du osäker på hur något fungerar? Ta gärna en titt på Nybörjarguiden eller fråga i chatten. Det finns gott om hjälpsamma tränare som gärna delar med sig av sina erfarenheter.

Lycka till i premiären – må de kejserliga gudarna stå på din sida!

${greeting}`
};
const comeback={
 subject:'Ditt lag spelar idag – dags för comeback?',
 text:`Hej!

Det var ett tag sedan vi såg dig i Arenan! Idag spelar ditt lag match och det är fortfarande möjligt att påverka utgången.

Logga in på https://arenanspelet.com, se över truppen, ta ut din startuppställning och glöm inte att fylla reservbänken!

Om du har kört fast eller undrar över något är det bara att fråga i chatten. Det finns gott om hjälpsamma tränare där. Du får också gärna höra av dig till oss om du har synpunkter på spelet eller förslag på förbättringar.

Dina spelare väntar på dig. Det gör dina motståndare också.

${greeting}`
};
function render(text:string){
 text=text.replace('Matchen startar kl. 19.00 idag','<strong>$&</strong>');
 return text.split('\n\n').map(p=>p.startsWith('- ')?'<ul>'+p.split('\n').map(x=>'<li>'+x.slice(2)+'</li>').join('')+'</ul>':'<p>'+p.replace(link,'<a href="'+link+'">arenanspelet.com</a>').replace('\n','<br>')+'</p>').join('');
}

export function reminderWindow(now:Date){
 const parts=Object.fromEntries(stockholm.formatToParts(now).map(p=>[p.type,p.value]));
 const day=[parts.year,parts.month,parts.day].join('-');
 if(day<launch||Number(parts.hour)<16||Number(parts.hour)>=19)return null;
 const at=new Date(now);at.setUTCMinutes(0,0,0);at.setUTCHours(at.getUTCHours()+16-Number(parts.hour));
 return {day,at};
}

export async function prepareMatchMail(now=new Date()){
 const window=reminderWindow(now);
 if(!window)return;
 const {day,at}=window;
 const batch='match-mail-batch-'+day;
 if(await record(batch))return;
 return db.transaction(async tx=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(719207)`);
  if(await record(batch,tx))return;
  const result=await tx.execute(sql`
   WITH fixtures AS (
    SELECT payload->>'homeId' h,payload->>'awayId' a,payload->>'date' kickoff
    FROM game_records WHERE kind IN ('fixture','cup-fixture')
    AND payload->>'date' LIKE ${day+'%'} AND coalesce(payload->>'played','false')='false'
   ), activity AS (
    SELECT payload->>'userId' uid,max((payload->>'lastSeen')::bigint) seen
    FROM game_records WHERE kind IN ('session','user-activity') GROUP BY 1
   ), logins AS (
    SELECT payload->>'userId' uid,max(payload->>'date') login
    FROM game_records WHERE kind='login-event' GROUP BY 1
   )
   SELECT c.id,c.user_id uid,g.payload->>'email' mail,g.payload->>'createdAt' registered,
     f.kickoff,v.seen,l.login,
     EXISTS(SELECT 1 FROM matches m WHERE c.id IN (m.home_club_id,m.away_club_id)
       AND m.played_at >= (g.payload->>'createdAt')::timestamptz AT TIME ZONE 'UTC') played
   FROM clubs c JOIN fixtures f ON c.id IN (f.h,f.a)
   JOIN game_records g ON g.kind='account' AND g.payload->>'userId'=c.user_id
   LEFT JOIN activity v ON v.uid=c.user_id LEFT JOIN logins l ON l.uid=c.user_id
   WHERE NOT c.is_bot AND NOT EXISTS(SELECT 1 FROM game_records b WHERE b.id='moderation-account-'||c.user_id AND b.payload->>'banned'='true')
   ORDER BY f.kickoff,c.id`);
  const used=new Set<string>();
  let premieres=0,returns=0;
  for(const row of result.rows as any[]){
   const to=row.mail?.trim().toLowerCase();
   if(!to||used.has(to)||+new Date(row.kickoff)<=+now)continue;
   const registered=Date.parse(row.registered)||0;
   const last=Math.max(registered,Number(row.seen)||0,Date.parse(row.login)||0);
   const special=day===launch&&extras.has(row.id);
   const inactive=last>0&&last<=+at-14*86400000;
   const debut=day===launch&&registered>0&&!row.played;
   if(!special&&!inactive&&!debut)continue;
   const template=special||inactive?comeback:first;
   const key='match-reminder-'+day+'-'+row.uid;
   if(await record(key,tx))continue;
   await put('mail-outbox',key,{to,...template,html:render(template.text),attempts:0,createdAt:now.toISOString(),notBefore:at.toISOString(),expiresAt:row.kickoff,sentAt:null},tx);
   used.add(to);
   if(template===first)premieres++;else returns++;
  }
  await put('match-mail-batch',batch,{day,premieres,returns},tx);
  return {premieres,returns};
 });
}
