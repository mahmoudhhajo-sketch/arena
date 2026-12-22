const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts');
const {clubs,players}=require('../src/db/schema.ts'),{put,record}=require('../src/server/records.ts');
let server;
(async()=>{
 await initializeDatabase();
 await db.insert(clubs).values({id:'contract-test',userId:'manager',name:'Contract Test',shortName:'CT',ownerName:'Tester',race:'elf',hometown:'Alymoon',division:'Kejsarserien',coach:{id:1,name:'Coach',wage:1000},lineup:{slots:{}},trainingPoints:{snabbhet:9}});
 const routes={};
 require('../src/server/sharedChat.ts').registerSharedChat({get:(url,fn)=>routes[url]=fn,post:()=>{}});
 async function online(){let data;await routes['/api/online']({},{json:x=>data=x});return data}
 assert.deepEqual(await online(),[]);
 const now=Date.now();
 for(const [id,userId,name,age] of [['1','manager','Older',100],['2','manager','New',0],['3','other','New',1],['4','offline','Offline',360000]]){
   await put('session',id,{userId,name,lastSeen:now-age,expires:now+60000});
 }
 const list=await online();
 assert.equal(list.length,2);
 const manager=list.find(u=>u.userId==='manager');
 assert.equal(manager.clubId,'contract-test');
 assert.equal(manager.clubName,'Contract Test');
 assert.equal(manager.name,'New');
 assert.equal(list.find(u=>u.userId==='other').clubId,undefined);
 console.log('PASS online links, duplicate names, offline and multiple sessions');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(server)server.close();await closeDatabase()});
