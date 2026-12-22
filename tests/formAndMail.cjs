const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts');
const {clubs,players}=require('../src/db/schema.ts'),{put,record}=require('../src/server/records.ts');
const {targetForm,postMatchForm,inactiveForm}=require('../src/engine/playerForm.ts');
const {prepareMatchMail,reminderWindow}=require('../src/server/matchMail.ts');
const {mailReadyToSend}=require('../src/server/mailMessage.ts');
const {matches}=require('../src/db/schema.ts');
const {records}=require('../src/server/records.ts');
assert.deepEqual([0,2.9,3,4,5,6,6.5,7,7.5,8,8.5,9,9.5,10].map(targetForm),[3,3,5,7,8,9,10,11,12,13,14,15,16,16]);
for(let f=0;f<=16;f++){
 const losses=Array.from({length:100},(_,i)=>f-inactiveForm(f,(i+.5)/100));
 assert.equal(losses.reduce((a,b)=>a+b),[0,0,0,0,25,25,50,50,70,70,85,85,95,95,100,100,150][f]);
}
assert.equal(postMatchForm(16,false,false,.6,6),15);
assert.equal(postMatchForm(4,false,false,.6,6),5);
assert.equal(postMatchForm(9,false,false,.6,6),9);
const now=new Date('2026-12-22T15:00:00Z');
assert.equal(reminderWindow(new Date(+now-1)),null);
assert.equal(reminderWindow(new Date('2027-06-22T14:00:00Z')).at.toISOString(),'2027-06-22T14:00:00.000Z');
assert.equal(reminderWindow(new Date('2026-12-22T18:00:00Z')),null);
(async()=>{
 await initializeDatabase();
 for(const id of ['new','old','active','91116','52827','12419','ban','friendly','noGame']){
  await db.insert(clubs).values({id,userId:id,name:id,shortName:id,ownerName:id,race:'elf',hometown:'Alymoon',division:'Kejsarserien',lineup:{slots:{}},trainingPoints:{}});
  await put('account','account-'+id,{userId:id,email:id+'@example.com',createdAt:['active','old'].includes(id)?'2026-11-01T10:00:00Z':'2026-12-20T10:00:00Z'});
  if(id!=='noGame')await put(id==='friendly'?'friendly-fixture':'fixture','fixture-'+id,{homeId:id,awayId:'bot',date:'2026-12-22T18:00:00.000Z'});
 }
 await put('moderation-account','moderation-account-ban',{userId:'ban',banned:true});
 await put('user-activity','user-activity-old',{userId:'old',lastSeen:+now-14*86400000});
 await put('session','session-active',{userId:'active',lastSeen:+now-1});
 for(const id of ['active','new'])await db.insert(matches).values({id,division:'test',homeClubId:id,awayClubId:'old',homeScore:1,awayScore:2,matchReport:{},playedAt:new Date('2026-12-18T18:00:00Z')});
 assert.deepEqual(await prepareMatchMail(now),{premieres:1,returns:4});
 await prepareMatchMail(now);
 const queue=await records('mail-outbox');
 assert.equal(queue.length,5);
 for(const m of queue){
  assert.equal(m.subject.startsWith('Din första'),m.to==='new@example.com');
  assert(mailReadyToSend(m,+now));assert(!mailReadyToSend(m,+now+10800000));assert(m.html.includes('href="https://arenanspelet.com"'));
 }
 for(const id of ['old','91116'])await put('cup-fixture','cup-'+id,{homeId:id,awayId:'bot',date:'2026-12-27T18:00:00.000Z'});
 assert.deepEqual(await prepareMatchMail(new Date('2026-12-27T15:00:00Z')),{premieres:0,returns:1});
 console.log('PASS form, mail, DST, bans, prior bot, retry, expiry, cup and one-off exceptions');
})().catch(e=>{console.error(e.cause||e);process.exitCode=1}).finally(()=>closeDatabase());
