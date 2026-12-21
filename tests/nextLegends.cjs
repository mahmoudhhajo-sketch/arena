const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,p);
const {officialLegendName:pick}=require('../src/constants/legendNames.ts');
for(const [event,title] of Object.entries({Hinderbana:'Raskben',Passet:'Örnöga',Skyttet:'Prickskytt',Vakten:'Fyrarm',Brytet:'Stenmur',Tvekamp:'Skallspräckare'})){
 assert.equal(pick(event,2,2000),title);
 assert.equal(pick(event,4,4000,['Aermir Vindfot','Celthir Stormslunga']),title);
 assert.notEqual(pick(event,5,5000,['Namn '+title]),title);
}
assert.equal(pick('Skytte',1,1002),'Stormslunga');
console.log('PASS six titles, deferred awards, no repeats, season one preserved');
assert.equal(pick('Skytte',2,2002),'Prickskytt');
