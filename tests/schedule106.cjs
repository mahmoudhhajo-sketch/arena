const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
process.env.LOCAL_DB_DIR=':memory:';process.env.DATABASE_URL='';process.env.SQL_HOST='';process.env.RAILWAY_ENVIRONMENT='';
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,p);


const {balancedSeasonSchedule}=require('../src/engine/schedule.ts');
for(let seed=1;seed<=500;seed++){let state=seed;const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296),ids=Array.from({length:10},(_,i)=>'c'+i),opening=ids.slice(0,5).map((id,i)=>[id,ids[i+5]]);const rounds=balancedSeasonSchedule(ids,random,opening);assert.deepEqual(rounds[0],opening);assert.equal(rounds.length,18);const pairs=new Map();for(let r=0;r<18;r++){assert.equal(new Set(rounds[r].flat()).size,10);for(const[a,b]of rounds[r]){const key=[a,b].sort().join(':');const prev=pairs.get(key);if(prev){assert.ok(r-prev.r>=8);assert.deepEqual([a,b],[prev.b,prev.a]);}else pairs.set(key,{a,b,r});}}assert.equal(pairs.size,45);for(let r=0;r<18;r+=2)for(const id of ids){assert.equal(rounds.slice(r,r+2).flat().filter(p=>p[0]===id).length,1);assert.equal(rounds.slice(r,r+2).flat().filter(p=>p[1]===id).length,1);}}
console.log('500 seasons: opening preserved, 18 rounds, 90 unique directed games, return gap >=8 rounds, exactly one home and away per week.');
