import {strict as assert} from 'node:assert';
import {arenaBuildCharge,arenaConfig,ARENA_TYPES,LANDSCAPES,SURFACES} from '../src/constants/arenas';
const build=(seats:number,index=0,extras:string[]=[])=>arenaConfig('Test',LANDSCAPES[0].name,SURFACES[0].name,ARENA_TYPES[index].name,seats,extras);
const old=build(20000),larger=build(30000);
assert.equal(arenaBuildCharge(null,old),old.cost);
assert.equal(arenaBuildCharge(old,larger),larger.cost-old.cost);
assert.equal(arenaBuildCharge(larger,old),0);
assert.equal(arenaBuildCharge(old,{...old,name:'New',rentalPrice:500}),0);
assert.equal(arenaBuildCharge(old,build(20000,0,['banners'])),160000);
assert.equal(arenaBuildCharge(larger,larger),0);
assert.equal(arenaBuildCharge(build(120000,5),build(140000,6)),build(120000,5).cost);
console.log(old.cost,larger.cost,arenaBuildCharge(old,larger));

assert.throws(()=>build(14999),/15 000/);
assert.equal(build(15000).capacity,15000);
const legacy={...old,capacity:10000};
assert.equal(arenaBuildCharge(legacy,build(15000)),build(15000).cost-Math.round(101000+121000+161000*(.45+.55/3)));
