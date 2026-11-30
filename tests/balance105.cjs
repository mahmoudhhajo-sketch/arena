const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);


const {PLACES,nearbyPlaces}=require('../src/constants/geography.ts'),{TOWN_ROUTES}=require('../src/constants/townRoutes.ts'),{weatherFor,weatherEffects}=require('../src/engine/weather.ts'),{scoutTalent}=require('../src/engine/scoutTalent.ts'),{applyPreparedMagic}=require('../src/engine/preparedMagic.ts'),{SPELLS}=require('../src/constants/spells.ts'),{generateNewClubSquad}=require('../src/engine/newClubSquad.ts');
for(const route of TOWN_ROUTES)for(const name of route)assert.ok(PLACES.some(p=>p.name===name),'Unknown town '+name);
assert.equal(new Set(PLACES.map(p=>p.name)).size,PLACES.length);assert.equal(new Set(PLACES.map(p=>p.id)).size,PLACES.length);
const reached=new Set(),queue=[PLACES[0].id];while(queue.length){const id=queue.pop();if(reached.has(id))continue;reached.add(id);for(const n of nearbyPlaces(id)){assert.ok(nearbyPlaces(n.id).some(q=>q.id===id),'Asymmetric road');queue.push(n.id);}}assert.equal(reached.size,PLACES.length,'Disconnected towns: '+PLACES.filter(p=>!reached.has(p.id)).map(p=>p.name));
assert.ok(nearbyPlaces(PLACES.find(p=>p.name==='Västpass').id).some(p=>p.name==='Larutappe'));
for(let day=1;day<29;day++){const values=PLACES.map(p=>weatherFor(p.name,new Date('2026-11-'+String(day).padStart(2,'0')+'T12:00:00Z')));assert.ok(Math.max(...values.map(v=>v.temp))-Math.min(...values.map(v=>v.temp))<=7);assert.ok(Math.max(...values.map(v=>v.wind))-Math.min(...values.map(v=>v.wind))<=1);}
assert.ok(weatherEffects({temp:30,wind:10,condition:'Regn',precipitation:2},'Jord').runFactor<weatherEffects({temp:15,wind:2,condition:'Klart'},'Gräs').runFactor);
const attrs={snabbhet:8,kondition:8,markering:8,passning:8,teknik:8,speluppfattning:8,skott:8,malvakt:8,tuffhet:8,aggressivitet:8};for(let i=0;i<200;i++)assert.ok(Math.max(...Object.entries(scoutTalent(attrs,20,true,Math.random)).filter(([k])=>k!=='aggressivitet').map(([,v])=>v))<9.5);
assert.equal(SPELLS.find(s=>s.id==='delirium').mana,100);
for(let i=0;i<100;i++){const own={id:'a',lineup:{slots:{}}},enemy={id:'b',lineup:{slots:{goal:{activePlayerIds:[1,2]},'1-1':{activePlayerIds:[3]}}}},players=[1,2,3].map(id=>({id,name:'P'+id,currentInjury:0,artifacts:[]}));applyPreparedMagic(own,enemy,[],players,{},'Gräs',[{spellId:'delirium',clubId:'a'}],Math.random);assert.deepEqual(enemy.lineup.slots.goal.activePlayerIds,[1,2]);}
for(const race of ['human','elf','dwarf','orc']){const squad=generateNewClubSquad(race,'test','Berunia',2,[500,800,1200,1700,2500,4000]);assert.ok(squad.every(p=>Number.isInteger(p.wage)));assert.ok(Math.max(...squad.map(p=>p.wage))>=3880);}
console.log('Connected '+PLACES.length+' town graph; reciprocal roads/pass, regional weather bounds, talent limits, protected goalkeepers and new squad reference quality passed.');
