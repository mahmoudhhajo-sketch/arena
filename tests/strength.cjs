const es=require('esbuild'),assert=require('node:assert/strict')
const mod=es.buildSync({stdin:{contents:"export {strength} from './src/engine/strength';export {allRoundAttributes} from './src/engine/allRound';export {calculateWage} from './src/engine/playerGenerator'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false,format:'cjs'});let m={exports:{}};new Function('module','require',mod.outputFiles[0].text)(m,require)
const {strength,allRoundAttributes,calculateWage}=m.exports
const attrs=Object.fromEntries('snabbhet skott passning teknik tuffhet kondition markering malvakt speluppfattning aggressivitet'.split(' ').map(k=>[k,6]))
const p={attributes:attrs,artifacts:[],form:8},team=Array(15).fill(p)
assert.equal(strength([]).index,0);assert.equal(strength([p]).bench,0);assert.deepEqual(strength(team),strength([...team,{...p,isMercenary:true},{...p,isDeceased:true}]))
assert(strength([...team.slice(1),{...p,artifacts:['keeper-gloves']}]).index>strength(team).index)
let wages=[]
for(const race of ['elf','orc','dwarf','human','goblin','troll'])for(let i=0;i<1000;i++){const a=allRoundAttributes(attrs,race);assert(Object.values(a).every(v=>v>=5.5&&v<=7.3));assert.equal(a.aggressivitet,6);wages.push(calculateWage(a,2))}
console.log('PASS',strength(team),Math.min(...wages),Math.max(...wages),wages.reduce((s,n)=>s+n,0)/6000)
