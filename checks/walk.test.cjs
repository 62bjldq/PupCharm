const test=require('node:test')
const assert=require('node:assert/strict')
const {scenes,replay}=require('./walk.cjs')
test('The schedule is enough for a question about the plan',async()=>{
  const r=await replay(scenes[0],async(q,state)=>{
    assert.equal(state.journal,'unopened')
    return 'quote_plan'
  })
  assert.equal(r.source,'plan')
  assert.equal(r.steps.length,1)
})
test('A read can return no evidence',async()=>{
  const result=await replay(scenes[1],async(q,s)=>s.journal==='unopened'?'read_journal':'unknown')
  assert.equal(result.source,null)
  assert.equal(result.statement,'Completion is unconfirmed.')
})
test('Only the completion entry supports a reported walk',async()=>{
  let calls=0
  const result=await replay(scenes[2],async(q,s)=>{
    calls++
    if(calls===1){assert.equal(s.journal,'unopened');return 'read_journal'}
    assert.equal(s.journal.id,'log')
    return 'cite_walk'
  })
  assert.equal(result.source,'log')
  assert.equal(calls,2)
})
test('Reject the plan as proof and reject a missing citation',async()=>{
  await assert.rejects(replay(scenes[2],async()=>'quote_plan'),/evidence/)
  await assert.rejects(replay(scenes[1],async(q,s)=>s.journal==='unopened'?'read_journal':'cite_walk'),/evidence/)
})
test('The model cannot invent another tool or keep requesting more reads',async()=>{
  await assert.rejects(replay(scenes[2],async()=>'edit_plan'),/Unsupported/)
  await assert.rejects(replay(scenes[2],async()=>'read_journal'),/Unsupported/)
})
