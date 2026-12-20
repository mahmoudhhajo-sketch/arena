const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts');
const {worldState}=require('../src/db/schema.ts');
const {put,records}=require('../src/server/records.ts');
const {registerAdministration}=require('../src/server/administration.ts');
(async()=>{
 await initializeDatabase();
 await db.insert(worldState).values({season:2});
 await put('admin-role','admin-role-admin',{userId:'admin',enabled:true});
 const routes={};
 registerAdministration({get:()=>{},post:(p,f)=>routes[p]=f,use:()=>{}});
 let counter=0;
 async function publish(sender){
  let status=200;
  await routes['/api/administration/action']({arenaUser:{userId:'admin',admin:true,name:'Test'},body:{action:'news-publish',target:'official-news',reason:'Test av nyheter',requestId:'test-official-news-'+(++counter),title:'Titel',body:'Nyheter i Arenan',sender}},{status(s){status=s;return this},json(x){if(status!==200)console.log(x)}});
  return status;
 }
 for(const sender of [undefined,'Spelledningen','Kejsare Boddgardheim'])assert.equal(await publish(sender),200);
 assert.ok(await publish('Okänd')>=400);
 assert.deepEqual((await records('official-news')).map(n=>n.sender).sort(),['Kejsare Boddgardheim','Spelledningen','Spelledningen']);
 console.log('PASS news senders');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>closeDatabase());
