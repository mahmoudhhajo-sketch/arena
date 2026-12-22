const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts');
const {clubs,players}=require('../src/db/schema.ts'),{put,record}=require('../src/server/records.ts');
let server;
(async()=>{
 await initializeDatabase();
 await db.insert(clubs).values({id:'contract-test',userId:'manager',name:'Contract Test',shortName:'CT',ownerName:'Tester',race:'elf',hometown:'Alymoon',division:'Kejsarserien',coach:{id:1,name:'Coach',wage:1000},lineup:{slots:{}},trainingPoints:{snabbhet:9}});
 const {homeOptions,drawClubHome}=require('../src/engine/clubHome.ts');
 const {redistributeRecentClubs}=require('../src/server/redistributeRecentClubs.ts');
 const all=new Set();
 for(const race of ['human','elf','orc','dwarf']){
  const opts=homeOptions(race,[]);
  assert.equal(opts.find(x=>x.place.name==='Berunia').weight,2.5);
  let cumulative=0,total=opts.reduce((n,x)=>n+x.weight,0);
  for(const {place,weight} of opts){
   assert(place.race===race||place.name==='Berunia');
   assert.equal(drawClubHome(race,[],undefined,()=>(cumulative+weight/2)/total).name,place.name);
   assert.notEqual(place.name,'Waarp');all.add(place.name);
   cumulative+=weight;
  }
 }
 assert.equal(all.size,76);
 await put('account','account-manager',{userId:'manager',createdAt:'2026-12-21T00:00:00Z'});
 for(const isMercenary of [true,false])await db.insert(players).values({clubId:'contract-test',name:'Test',race:'elf',shirtNumber:isMercenary?2:1,hometown:'Vemjelsen',nominalPosition:'Anfall',wage:1234,isMercenary,attributes:{}});
 await redistributeRecentClubs();
 const log=await record('club-home-20261222');
 assert.equal(log.moves.length,1);assert.equal(log.moves[0].squad[0].hometown,'Vemjelsen');
 const team=(await db.select().from(clubs))[0];
 assert.notEqual(team.hometown,'Alymoon');
 for(const p of await db.select().from(players))assert.equal(p.hometown,p.isMercenary?'Vemjelsen':team.hometown);
 await redistributeRecentClubs();
 assert.deepEqual(await record('club-home-20261222'),log);
 console.log('PASS 76 towns, new home, backup, roster, mercenaries, repeat startup');
})().catch(e=>{console.error(e.cause||e);process.exitCode=1}).finally(()=>closeDatabase());
