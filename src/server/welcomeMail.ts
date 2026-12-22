import {prepareMatchMail} from './matchMail';
import {prepareRecruitmentCampaign} from './recruitmentCampaign';
import {mailReadyToSend,mimeBody} from './mailMessage';
import nodemailer from 'nodemailer';
import {record,records,put} from './records';
import {db} from '../db';
import {sql} from 'drizzle-orm';
import {createHash} from 'node:crypto';
export const gameMailbox='mahmoudhhajo@gmail.com';
export function mailConfigured(){return !!process.env.GMAIL_APP_PASSWORD||!!(process.env.GMAIL_CLIENT_ID&&process.env.GMAIL_CLIENT_SECRET&&process.env.GMAIL_REFRESH_TOKEN);}
export async function queueMail(id:string,to:string,subject:string,text:string,tx:any=db,replyTo?:string,html?:string){
 if(await record(id,tx))return;
 await put('mail-outbox',id,{to,subject,text,html,replyTo,attempts:0,createdAt:new Date().toISOString(),sentAt:null},tx);
}
export async function queueWelcome(account:any,tx:any){
 const url='https://arenanspelet.com?utm_source=chatgpt.com';
 const paragraphs=[
  'Hej '+(account.managerName||account.name)+'!',
  'Välkommen till Arenan och Mambennas värld! Ditt konto och lag är nu skapade och du är redo att börja din karriär som manager.',
  'Logga in på '+url,
  'Vi rekommenderar att du börjar med Nybörjarguiden och tar din tränarlicens. Det är ett bra sätt att lära känna spelets olika funktioner och få en bra start på din managerkarriär.',
  'Seriematcher spelas på tisdagar och fredagar, så passa gärna på att lära känna din trupp och förbereda din första match.',
  'Tveka inte att ställa frågor i chatten inne på Arenan. Vi har en trevlig och hjälpsam gemenskap där många erfarna managers gärna delar med sig av tips och råd.',
  'Det finns också en WhatsApp-grupp där vi diskuterar spelet, delar nyheter och snackar om matcher. Vill du bli tillagd är det bara att svara på det här mejlet eller skicka post till Zagge inne på Arenan.',
  'Stort lycka till med ditt nya lag och resan mot Kejsarserien!',
  'Vi ses i Mambenna!',
  'Zagge och spelledningen'
 ];
 const html=paragraphs.map((line,i)=>{
   const safe=line.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
   if(i===2)return '<p><strong>Logga in på <a href="'+url+'">arenanspelet.com</a>.</strong></p>';
   return '<p>'+(i===paragraphs.length-1?'<strong>'+safe+'</strong>':safe)+'</p>';
 }).join('');
 await queueMail('welcome-'+account.userId,account.email,'Välkommen till Arenan!',paragraphs.join('\n\n'),tx,undefined,html);
 await queueMail('signup-notice-'+account.userId,gameMailbox,'[Arenan] Ny manager registrerad',account.name+' har registrerat ett konto.\nMejl: '+account.email+'\nTelefon: '+(account.phone||'Ej angivet'),tx,account.email);
}
export async function queuePasswordReset(account:any,rawToken:string,tx:any){
 const origin=(process.env.PUBLIC_ORIGIN||'https://arenanspelet.com').replace(/\/$/,'');
 const link=origin+'/#/reset-password?token='+encodeURIComponent(rawToken);
 const text='Hej '+(account.managerName||account.name)+'!\n\nNågon har bett om ett nytt lösenord till ditt konto i Arenan. Öppna länken nedan inom en timme:\n'+link+'\n\nOm du inte gjorde begäran kan du bortse från mejlet. Ditt nuvarande lösenord fungerar tills en återställning genomförs.\n\nSpelledningen';
 await queueMail('password-reset-mail-'+randomResetMailId(rawToken),account.email,'Återställ ditt lösenord i Arenan',text,tx);
}
function randomResetMailId(token:string){return createHash('sha256').update(token).digest('hex')}
export async function sendQueuedMessage(m:any){
 const subject=m.subject||'Välkommen till Arenan!';
 const text=m.text||'Välkommen till Arenan, '+m.name+'!\nLogga in på '+process.env.PUBLIC_ORIGIN+' och anmäl ditt lag.\nSpelledningen';
 if(process.env.GMAIL_APP_PASSWORD){
  const transport=nodemailer.createTransport({host:'smtp.gmail.com',port:465,secure:true,auth:{user:gameMailbox,pass:process.env.GMAIL_APP_PASSWORD},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000});
  try{await transport.sendMail({from:{name:'Arenan',address:gameMailbox},to:m.to,replyTo:m.replyTo||gameMailbox,subject,text,...(m.html?{html:m.html}:{}),messageId:'<'+m.id+'@arena.local>'});}finally{transport.close();}
  return;
 }
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:process.env.GMAIL_CLIENT_ID!,client_secret:process.env.GMAIL_CLIENT_SECRET!,refresh_token:process.env.GMAIL_REFRESH_TOKEN!,grant_type:'refresh_token'}),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Google authorization failed');
 const token=await response.json() as any;
 const raw=['From: Arenan <'+gameMailbox+'>','To: '+m.to,'Reply-To: '+(m.replyTo||gameMailbox),'Subject: =?UTF-8?B?'+Buffer.from(subject).toString('base64')+'?=','Message-ID: <'+m.id+'@arena.local>','MIME-Version: 1.0',mimeBody(text,m.html)].join('\r\n');
 const sent=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+token.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(raw).toString('base64url')}),signal:AbortSignal.timeout(10000)});
 if(!sent.ok)throw Error('Gmail delivery failed');
}
export async function deliverWelcomeMail(){
 try{await prepareRecruitmentCampaign()}catch(error){console.error('Recruitment campaign initialization:',error)}
 if(!mailConfigured())return;
 try{await prepareMatchMail()}catch(error){console.error('Match mail preparation:',error)}
 const pending=(await records('mail-outbox')).filter(m=>mailReadyToSend(m)).slice(0,60);
 for(const item of pending)await db.transaction(async(tx:any)=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(719204)`);
  const m=await record(item.id,tx);if(!mailReadyToSend(m))return;
  try{await sendQueuedMessage(m);await put('mail-outbox',m.id,{...m,sentAt:new Date().toISOString()},tx);}
  catch{await put('mail-outbox',m.id,{...m,attempts:m.attempts+1,retryAt:new Date(Date.now()+3600000).toISOString()},tx);console.error('Email delivery failed; queued for retry.');}
 });
}
