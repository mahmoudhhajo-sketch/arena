const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts');
const {clubs,players}=require('../src/db/schema.ts'),{put,record}=require('../src/server/records.ts');
let server;
(async()=>{
 await initializeDatabase();
 await db.insert(clubs).values({id:'contract-test',userId:'manager',name:'Contract Test',shortName:'CT',ownerName:'Tester',race:'elf',hometown:'Alymoon',division:'Kejsarserien',coach:{id:1,name:'Coach',wage:1000},lineup:{slots:{}},trainingPoints:{snabbhet:9}});
 await put('scout','scout-contract-test',{clubId:'contract-test',hired:true,locationId:'old',destination:'travel',returnsAt:'2030-01-01'});
 await put('artifact-item','portal-test',{artifactId:'portal',clubId:'contract-test',listed:false});
 const app=require('express')();app.use(require('express').json());require('../src/server/artifactMarket.ts').registerArtifactMarket(app);server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const destination=require('../src/constants/geography.ts').PLACES[0].id,url='http://127.0.0.1:'+server.address().port+'/api/artifact-equip/portal-test';
 const use=body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const {WAARP,PORTAL_DESTINATIONS}=require('../src/constants/hiddenPlaces.ts');
 assert.ok(!PORTAL_DESTINATIONS.some(p=>p.id===WAARP.id));
 for(const discoveredWaarp of [false,true]){
   await put('scout','scout-contract-test',{...await record('scout-contract-test'),discoveredWaarp});
   const before=await record('scout-contract-test'),item=await record('portal-test');
   const res=await use({clubId:'contract-test',destination:WAARP.id});
   assert.equal(res.status,400);
   assert.match(await res.text(),/Waarp/);
   assert.deepEqual(await record('scout-contract-test'),before);
   assert.deepEqual(await record('portal-test'),item);
 }
 assert.equal((await use({clubId:'someone-else',destination})).status,400);assert.equal((await use({clubId:'contract-test',destination:'missing'})).status,400);
 assert.equal((await use({clubId:'contract-test',destination})).status,200);assert.equal((await record('scout-contract-test')).locationId,destination);assert.equal((await record('scout-contract-test')).destination,null);assert.equal((await record('portal-test')).clubId,null);
 assert.equal((await use({clubId:'contract-test',destination})).status,400);
 console.log('PASS portal destinations, hidden and discovered Waarp, unchanged state, normal travel');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(server)server.close();await closeDatabase()});
