/* Niko (Dongqing) Li · PupCharm. A reader for the published experiment. */
(function (root) {
  'use strict'
  const ensure = (condition, why) => { if (!condition) throw Error(why) }
  function direction(value, reference) {
    ensure([value,reference].every(n=>Number.isFinite(n) && n>=0), 'Invalid comparison')
    return value===reference?'equal':value>reference?'higher':'lower'
  }
  function checkClaim(item, choice=item.choice) {
    ensure(['higher','lower','equal'].includes(choice),'Unknown relation')
    ensure(item.measure===item.referenceMeasure,'The reference belongs to another measure')
    ensure(item.unit===item.referenceUnit,'Unit mismatch')
    const expected=direction(item.value,item.reference)
    return {expected,choice,accept:choice===expected}
  }
  function summarize(rows) {
    const seen=new Set()
    const cases={fixed:new Set(),adaptive:new Set()}
    const result={}
    for (const r of rows) {
      ensure(['adaptive','fixed'].includes(r.policy),'Unknown policy')
      ensure(typeof r.scenario==='string' && r.scenario.length>0,'Missing scenario')
      const k=r.scenario+'|'+r.policy
      ensure(!seen.has(k),'Duplicate pair')
      seen.add(k)
      cases[r.policy].add(r.scenario)
      ensure(Number.isInteger(r.calls) && r.calls>=0,'Invalid call count')
      ensure(Array.isArray(r.reads) && r.reads.every(x=>['journal','care','survey','history'].includes(x)),'Unknown read')
      ensure(['verified','local','fallback'].includes(r.route),'Unknown result')
      ensure(typeof r.pass==='boolean','Missing result')
      if(r.route==='local') ensure(!r.calls && !r.reads.length,'Local hold with model activity')
      if(r.route==='verified') ensure(r.calls>0 && r.reads.length>0 && r.sources>0,'Missing evidence for a verified result')
      const x=result[r.policy]??={cases:0,pass:0,model:0,local:0,fallback:0,calls:0,reads:0,history:0}
      x.cases++
      x.pass+=Number(r.pass)
      x[r.route==='verified'?'model':r.route]++
      x.calls+=r.calls
      x.reads+=r.reads.length
      x.history+=r.reads.filter(read=>read==='history').length
    }
    ensure(cases.fixed.size>0 && cases.fixed.size===cases.adaptive.size &&
      [...cases.fixed].every(x=>cases.adaptive.has(x)),'Unpaired scenarios')
    return result
  }
  const api={checkClaim,summarize}
  if(typeof module==='object' && module.exports) module.exports=api
  else root.Review=api
})(globalThis)
