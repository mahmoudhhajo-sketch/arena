const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);


const {parseLexiconText,lexiconText}=require('../src/constants/lexiconEditing.ts'),{lexiconEntry}=require('../src/constants/lexicon.ts'),{PLACES}=require('../src/constants/geography.ts'),{WAARP,scoutNeighbors,discoversWaarp}=require('../src/constants/hiddenPlaces.ts');
assert.equal(PLACES.some(p=>p.id==='waarp'),false);assert.equal(scoutNeighbors('waarp',true).length,1);assert.equal(scoutNeighbors('waarp',true)[0].name,'Gluom');for(const p of PLACES)assert.equal(scoutNeighbors(p.id,false).some(x=>x.id==='waarp'),false);assert.equal(PLACES.filter(p=>scoutNeighbors(p.id,true).some(x=>x.id==='waarp')).length,1);assert.equal(discoversWaarp('Gluom',false,()=>.01),true);assert.equal(discoversWaarp('Gluom',false,()=>.9),false);assert.equal(discoversWaarp('Gluom',true,()=>0),false);assert.equal(discoversWaarp('Berunia',false,()=>0),false);
const body='Läs [om Berunia](term:Berunia) och [spelet](https://arenanspelet.com).';const parsed=parseLexiconText(body);assert.equal(parsed[0][1].term,'Berunia');assert.equal(parsed[0][3].href,'https://arenanspelet.com');assert.equal(parseLexiconText('[bad](javascript:alert)')[0][0].href,undefined);assert.deepEqual(parseLexiconText(lexiconText(lexiconEntry('Waarp'))),lexiconEntry('Waarp').paragraphs);
const {db,initializeDatabase,closeDatabase}=require('../src/db/index.ts'),{put,record,records}=require('../src/server/records.ts'),{registerAdministration}=require('../src/server/administration.ts');
(async()=>{await initializeDatabase();await put('admin-role','admin-role-admin',{userId:'admin',enabled:true});const routes={};registerAdministration({use(){},get(p,f){routes[p]=f},post(p,f){routes[p]=f}});let result,status=200;const response={status(n){status=n;return this},json(v){result=v}};
const req={arenaUser:{userId:'admin',name:'Test',admin:true},body:{action:'lexicon-save',target:'Waarp',body,notice:'Test',reason:'Testa redigering',requestId:'lexicon-test-107-save'}};await routes['/api/administration/action'](req,response);assert.equal(status,200,JSON.stringify(result));assert.equal((await record('lexicon-Waarp')).body,body);assert.equal((await records('content-version')).length,1);
await routes['/api/administration/action']({...req,arenaUser:{userId:'intruder',name:'Intruder',admin:true},body:{...req.body,requestId:'lexicon-test-107-deny'}},response);assert.equal(status,400);assert.equal((await record('lexicon-Waarp')).body,body);
status=200;await routes['/api/administration/action']({...req,body:{...req.body,action:'lexicon-reset',requestId:'lexicon-test-107-reset'}},response);assert.equal(status,200);assert.equal((await record('lexicon-Waarp')).active,false);assert.equal((await records('content-version')).length,2);const invoke=async(action,target,text,requestId,user='admin')=>{status=200;await routes['/api/administration/action']({...req,arenaUser:{userId:user,name:user,admin:true},body:{...req.body,action,target,body:text,requestId}},response);return status};
assert.equal(await invoke('lexicon-create','Åskkrönikan','En [väg](term:Waarp).','lexicon-108-create'),200);
assert.equal((await record('lexicon-Åskkrönikan')).custom,true);
assert.equal(await invoke('lexicon-create','åskkrönikan','Dublett','lexicon-108-duplicate'),400);
assert.equal(await invoke('lexicon-create','Berunia','Dublett','lexicon-108-builtin'),400);
assert.equal(await invoke('lexicon-save','Åskkrönikan','Ny text','lexicon-108-edit'),200);
assert.equal((await record('lexicon-Åskkrönikan')).body,'Ny text');
assert.equal(await invoke('lexicon-create','Olovlig','Text','lexicon-108-intruder','intruder'),400);
assert.ok(!(await record('lexicon-Olovlig')));
assert.equal(await invoke('lexicon-reset','Åskkrönikan','','lexicon-108-remove'),200);
assert.equal((await record('lexicon-Åskkrönikan')).active,false);
console.log('Waarp hidden, one bidirectional neighbor, chance-only discovery; safe links roundtrip, admin save/reset/history and unauthorized rejection passed.');})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>closeDatabase());
