const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);
const {spellById,hasDragonBlood,artifactsForFixture,consumeFixtureSpells}=require('../src/constants/spells.ts');
const {hasFixtureOnDay}=require('../src/constants/friendlies.ts');
assert.equal(spellById('aura').matches,2);
assert.equal(hasDragonBlood(['effect:dragon-blood:2000'],1000),true);
assert.equal(hasDragonBlood(['effect:dragon-blood:2000'],2001),false);
let a=['magic:aura:2:start'];assert.deepEqual(artifactsForFixture(a,{id:'earlier'}),[]);
a=consumeFixtureSpells(a,{id:'start'});assert.deepEqual(a,['magic:aura:1:series']);
for(let i=0;i<8;i++)for(const extra of [{friendly:true},{cup:true}]){assert.deepEqual(artifactsForFixture(a,{id:'other',...extra}),a);assert.deepEqual(consumeFixtureSpells(a,{id:'other',...extra}),a);}
assert.deepEqual(consumeFixtureSpells(a,{id:'next-series'}),[]);
const cup=[{homeId:'a',awayId:'b',date:'2030-03-03T18:00:00Z'}];
assert.equal(hasFixtureOnDay(cup,['a','c'],'2030-03-03T18:00:00Z'),true);
assert.equal(hasFixtureOnDay(cup,['c','b'],'2030-03-03T18:00:00Z'),true);
assert.equal(hasFixtureOnDay(cup,['c','d'],'2030-03-03T18:00:00Z'),false);
assert.equal(hasFixtureOnDay(cup,['a','b'],'2030-03-04T18:00:00Z'),false);
console.log('Aura: two league appearances, selected start, cup/friendly duration unchanged; active dragon blood detection; own-team cup-day conflicts passed.');

const {consumeSpellProtection}=require('../src/constants/spells.ts');const usage=new Map();assert.equal(consumeSpellProtection(['magic:aura:2:series'],usage,1),'Aura');assert.equal(consumeSpellProtection(['magic:aura:2:series'],usage,1),'Aura');assert.equal(consumeSpellProtection(['magic:aura:2:series'],usage,2),'Aura');assert.equal(consumeSpellProtection(['magic:aura:2:series','effect:dragon-blood:9999999999999'],new Map(),3),null);
