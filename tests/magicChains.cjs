const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {SPELLS,spellById}=require('../src/constants/spells.ts');
assert.equal(SPELLS.length,62);
for(const id of ['rain-dance','stormcall','stillwind']){
 assert(!SPELLS.some(s=>s.id===id));
 assert(spellById(id)); // previously prepared casts
}
assert.equal(spellById('reveal-potential').mana,20);
assert.equal(spellById('raincall').mana,16);
assert.equal(SPELLS.find(s=>s.matchEffect==='enemy-injuries').mana,40);
const tactics=require('../src/engine/tacticalMagic.ts'),blocks=tactics.chainBlocksPass;
for(const side of ['home','away'])for(let period=1;period<=6;period++){
 const front=side==='home'?0:2;
 for(const wing of [0,2])assert(blocks(true,period,side,1,1,front,wing));
 assert(!blocks(true,period,side,1,1,front,1));
 assert(!blocks(true,period,side,1,0,front,0));
}
let expected=false;
const stopped=new Set();
tactics.chainBlocksPass=(active,period,side,...coords)=>{
 assert.equal(active,expected);
 const result=blocks(active,period,side,...coords);
 if(result)stopped.add(side);
 return result;
};
const {simulateMatch}=require('../src/engine/matchEngine.ts');
const slots=['goal','0-0','0-1','0-2','1-0','1-1','1-2','2-0','2-1','2-2'];
function team(b){return {id:String(b),name:'Test'+b,race:'human',morale:100,division:'Kejsarserien',merit:1,lineup:{intrade:5,tactics:{uppspel:'Passning',spelvag:'Normal',skytte:'Normal'},slots:Object.fromEntries(slots.map((k,i)=>[k,{activePlayerIds:[b+i],reservePlayerIds:[]}]))}}}
function squad(b){return slots.map((_,i)=>({id:b+i,name:'P'+(b+i),race:'human',shirtNumber:i+1,form:9,currentInjury:0,totalInjury:0,isDeceased:false,artifacts:[],attributes:{snabbhet:8,kondition:8,markering:8,passning:8,teknik:8,speluppfattning:8,skott:8,malvakt:8,tuffhet:16,aggressivitet:0}}))}
for(const caster of [null,'100','200']){
 expected=!!caster;
 stopped.clear();
 const w={temp:15,wind:2,condition:'Klart',preparedMagic:caster?[{spellId:'chain-prison',clubId:caster}]:[]};
 for(let seed=1;seed<=5;seed++)simulateMatch(team(100),team(200),squad(100),squad(200),seed,'Gräs',w);
 assert.equal(stopped.size,caster?2:0);
 assert.equal(w.chainsBlocked,undefined);
}
console.log('PASS 15 matches, both teams, with and without chains');

const {spellFixtureError}=require('../src/constants/spells.ts');
assert.equal(spellById('metal-armor').mana,35);
assert.equal(spellById('qimmic-night').matchEffect,'night');
assert.equal(spellFixtureError('public-favor','x',{homeId:'x'}),'');
for(const f of [{homeId:'y'},{homeId:'x',neutral:true},{homeId:'x',friendly:true}]){
 assert(spellFixtureError('public-favor','x',f));
 assert.equal(spellFixtureError('qimmic-night','x',f),'');
}
console.log('PASS home-only crowd magic, metal armor and night');
