const assert=require('node:assert/strict');const H=require('./packs.js');const p=require('./examples/random.hbp.json');assert.equal(H.validate(p),p);assert.throws(()=>H.validate({...p,id:'bad id'}));assert.throws(()=>H.validate({...p,blocks:[...p.blocks,...p.blocks]}));const B={Blocks:{},defineBlocksWithJsonArray(ds){for(const d of ds)this.Blocks[d.type]=d}};const G={forBlock:{},definitions_:{},valueToCode:(_,n)=>n==='ARG0'?'0':'100'};const specs=[];const [b]=H.register(p,B,G,{NONE:99,ATOMIC:0},specs,{randint:{name:'Случайное число'}});assert.equal(B.Blocks[b.type].message0,'Случайное число a %1 b %2');assert.deepEqual(G.forBlock[b.type]({},G),['random.randint(0, 100)',0]);assert.equal(G.definitions_.hbp_import_random,'import random');assert.throws(()=>H.register(p,B,G,{},[]));console.log('HBP core tests passed');
require('./qa/hbp-order.cjs');

for(const language of ['python','javascript']){
 const pack=H.template(language),block=pack.blocks[0];
 assert.equal(H.validate(pack),pack);
 const original=structuredClone(block.exampleWorkspace);
 block.exampleWorkspace.blocks.blocks=[];
 assert.throws(()=>H.validate(pack),/one connected stack/);
 block.exampleWorkspace=original;
 block.exampleWorkspace.blocks.blocks[0].inputs.X.block.type='math_number';
 assert.throws(()=>H.validate(pack),/must contain/);
}

require('./qa/authoring-example.cjs');
