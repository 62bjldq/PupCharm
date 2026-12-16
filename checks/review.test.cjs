const test = require('node:test')
const assert = require('node:assert/strict')
const data = require('../evidence/record.js')
const {checkClaim,summarize} = require('./review.js')
const rows = data.pairs
test('Recount published observations from both policies',()=>{
  assert.deepEqual(summarize(rows),{
    adaptive:{cases:12,pass:12,model:6,local:6,fallback:0,calls:12,reads:9,history:3},
    fixed:{cases:12,pass:12,model:6,local:6,fallback:0,calls:12,reads:11,history:5}
  })
})
test('The measured difference comes from two direct questions',()=>{
  const diffs=rows.filter(r=>r.policy==='fixed' && r.reads.length>rows.find(s=>s.scenario===r.scenario && s.policy==='adaptive').reads.length)
  assert.deepEqual(diffs.map(x=>x.scenario).sort(),['coat','night'])
})
test('Omitted and duplicate rows cannot silently change a comparison',()=>{
  assert.throws(()=>summarize(rows.slice(1)),/Unpaired/)
  assert.throws(()=>summarize(rows.concat(rows[0])),/Duplicate/)
})
test('A local hold cannot include a hidden model call in a recorded row',()=>{
  assert.throws(()=>summarize(rows.map(r=>r.route==='local'?{...r,calls:1}:r)),/Local hold/)
})
test('A verified answer needs a source',()=>{
  assert.throws(()=>summarize(rows.map(r=>r.route==='verified'?{...r,sources:0}:r)),/Missing evidence/)
})
test('Personal history and routine can point in different directions',()=>{
  const [personal,group]=data.claims
  assert.equal(checkClaim(personal).expected,'lower')
  assert.equal(checkClaim(group).expected,'higher')
  assert.ok(checkClaim(personal).accept && checkClaim(group).accept)
  assert.throws(()=>checkClaim({...personal,referenceMeasure:group.measure}),/reference/)
  assert.throws(()=>checkClaim({...personal,referenceUnit:'hours'}),/Unit/)
})
test('A rejected observation from the separate run stays outside the paired counts',()=>{
  const observed=data.claims[2]
  assert.equal(observed.value,120)
  assert.equal(observed.reference,90)
  assert.deepEqual(checkClaim(observed),{expected:'higher',choice:'lower',accept:false})
  assert.equal(checkClaim(observed,'higher').accept,true)
  assert.equal(data.pairs.length,24)
})
test('A tie and missing evidence are different',()=>{
  const group=data.claims[1]
  assert.equal(checkClaim({...group,value:group.reference},'equal').accept,true)
  for(const value of [null,NaN,Infinity,-1,'30'])assert.throws(()=>checkClaim({...group,value}),/Invalid/)
})
