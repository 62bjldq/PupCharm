// PupCharm · A stand-alone experiment about a scheduled walk.
// All inputs are authored examples. No server, user records or product imports.
const assert = require('node:assert/strict')
const model = 'qwen2.5:7b'
const schedule = Object.freeze({id:'plan', text:'Max has a walk scheduled for 19:30.'})
const log = Object.freeze({id:'log', text:'The sitter recorded that Max finished the evening walk at 19:58.'})
const scenes = [
  {name:'planned',question:'When is the evening walk scheduled?',entry:log},
  {name:'missing',question:'Did the evening walk take place?',entry:null},
  {name:'recorded',question:'Did the evening walk take place?',entry:log}
]
// The model can select a read or a claim. Only this function contacts a model.
// A fixed loopback address and fixed model keep the experiment self-contained.
async function choose(question, visible, actions) {
  const needRoute=visible.journal==='unopened'
  const menu=needRoute?
    {read_the_completion_log:'read_journal',use_the_planned_time:'quote_plan'}:
    {missing_completion_record:'unknown',cite_recorded_completion:'cite_walk'}
  const prompt=needRoute?
    'Select the evidence a reader needs. Any question asking whether an event happened requires the completion log. Only a question asking for the scheduled time can use the planned time. Answer with the action only.':
    'Read the returned journal. Choose missing_completion_record when there is no entry. Choose cite_recorded_completion only when the entry says the walk finished.'
  const input=needRoute?{question,available:'Schedule is available. Completion log requires a read.'}:{question,returnedJournal:visible.journal}
  const schema = {type:'object',properties:{action:{type:'string',enum:Object.keys(menu)}},required:['action'],additionalProperties:false}
  const response=await fetch('http://127.0.0.1:11434/v1/chat/completions',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(45000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      model,temperature:0,stream:false,
      messages:[
        {role:'system',content:prompt},
        {role:'user',content:JSON.stringify(input)}
      ],
      response_format:{type:'json_schema',json_schema:{name:'walk_example',strict:true,schema}}
    })
  })
  if(!response.ok)throw Error('Start a local Ollama service with the named model already installed.')
  const reply=(await response.json()).choices[0]
  assert.equal(reply.finish_reason,'stop')
  const selected=JSON.parse(reply.message.content)
  assert.deepEqual(Object.keys(selected),['action'])
  assert(actions.includes(menu[selected.action]),'Unknown selection')
  return menu[selected.action]
}
// Evidence is fetched only if the model asks. An unavailable entry is never
// interpreted as evidence that the walk did not happen.
async function replay(scene,ask=choose){
  const steps=[]
  const visible={schedule,journal:'unopened'}
  const select=async allowed=>{
    const action=await ask(scene.question,{...visible},allowed)
    if(!allowed.includes(action))throw Error('Unsupported action')
    steps.push(action)
    return action
  }
  let action=await select(['quote_plan','read_journal'])
  if(action==='read_journal'){
    visible.journal=scene.entry||'empty'
    action=await select(['cite_walk','unknown'])
  }
  const outcome={scene:scene.name,steps,source:null}
  const asksWhen=/^When\b/.test(scene.question)
  if(action==='quote_plan' && asksWhen)
    return {...outcome,source:schedule.id,statement:schedule.text}
  if(action==='cite_walk' && visible.journal===log && !asksWhen)
    return {...outcome,source:log.id,statement:log.text}
  if(action==='unknown' && visible.journal==='empty' && !asksWhen)
    return {...outcome,statement:'Completion is unconfirmed.'}
  throw Error('The available evidence does not support this answer.')
}
async function run(){
  const results=[]
  for(const scene of scenes)results.push(await replay(scene))
  console.log(JSON.stringify({model,example:'Walk schedule and completion',results},null,2))
}
if(require.main===module)run().catch(e=>{console.error('No verified result.',e.message);process.exitCode=1})
module.exports={scenes,replay}
