/* PupCharm · Read-only evidence explorer · Niko (Dongqing) Li */
(() => {
  'use strict'
  const $=s=>document.querySelector(s)
  const $$=s=>Array.from(document.querySelectorAll(s))
  const record=window.Study
  const {checkClaim,summarize}=window.Review
  const params=new URLSearchParams(location.search)
  let zh=params.get('lang')==='zh',scene=0,route=1,example=0,proposed=record.claims[0].choice
  const t=(en,cn)=>zh?cn:en
  const metrics=summarize(record.pairs)
  const words={higher:['Higher','更高'],equal:['Equal','相同'],lower:['Lower','更低']}
  const rel=x=>t(...words[x])
  const saved=Array.from(document.querySelectorAll('[data-zh]')).map(el=>[el,el.innerHTML])
  const titles={
    pupcharm:['PupCharm · Journal','PupCharm · 日记'],
    plans:['PupCharm · Plan review','PupCharm · 确认计划'],note:['PupCharm · Appetite log','PupCharm · 食欲记录'],
    entry:['PupCharm · Dated source','PupCharm · 原始记录'],editor:['PupCharm · Daily editor','PupCharm · 日报编辑'],
    sleep:['PupCharm · Sleep history','PupCharm · 睡眠历史'],activity:['PupCharm · Today’s activity','PupCharm · 当天活动'],
    routine:['PupCharm · Typical routine','PupCharm · 日常习惯'],weekly:['PupCharm · Weekly checks','PupCharm · 每周检查'],
    answer:['PupCharm · Verified answer','PupCharm · 已核验回答'],sources:['PupCharm · Open citation','PupCharm · 回查依据'],
    dual:['PupCharm · Two comparisons','PupCharm · 两个参照系'],vet:['PupCharm · Vet summary','PupCharm · 兽医摘要'],
  }
  const file=n=>'media/'+n+'.png'
  function screens(){
    return [
      ['note',t('Record an observation','记下观察到的变化'),t('One tap records “Ate less” without assuming a cause. The entry keeps its date and can be reopened from a later answer.','主人点选「吃得少」，可以把原因留空。以后可以从回答回到带日期的原始观察。')],
      ['sleep',t('Compare with the dog’s own history','对照狗狗自己的历史'),t('Each of the last seven nights has its own duration and source. The owner can inspect each earlier date and open the same editor from a reading or a daily summary.','过去七晚各有自己的时长和来源。主人能查看以前的日期，也能从读数或日报打开同一个编辑入口。')],
      ['sources',t('Follow an answer to its records','从回答回到原始依据'),t('The owner can open the selected suggestion, see which observations triggered it and follow the link to the guidance card. This extra step keeps the first answer short.','主人能打开建议，查看选中建议时用了哪些记录，再进入知识卡。首屏保留简短回答，细节可以随时展开。')],
      ['editor',t('Correct a single day','修正单日记录'),t('The rainy-day example updates activity to 30 minutes and sleep to six hours. A DuckDB session keeps the edit through a page reload. Earlier dates stay intact.','选择雨天后，当日活动变为 30 分钟，睡眠变为 6 小时。同一 DuckDB 会话中刷新页面仍会保留修改，更早的记录不受影响。')],
      ['plans',t('Distinguish a plan from an event','区分计划和实际发生的事'),t('The owner reviews a request to the sitter and chooses which changes to apply. Rescheduling a walk leaves its completion unconfirmed.','主人在给照护人的留言里提出新的散步时间，再逐项确认哪些改动生效。改时间不会产生一条完成记录。')],
      ['vet',t('Pause routine actions','暂停日常操作'),t('A reported urgent event replaces routine questions and scores with a dated handoff. It omits population comparisons and can be reversed if the owner made a mistake.','主人报告紧急情况后，常规问答与评分暂时让位给带日期的交接摘要。摘要不带群体统计，误录可以撤回。')]
    ]
  }
  function paths(){
    return [
      ['coat',t('Coat care','毛发护理'),'answer',t('How can I make Max’s coat shinier?','怎样让 Max 的毛发更有光泽？'),
        [[t('Retrieve a care card','检索知识卡'),t('The app routes the topic to the care library. A stored query vector ranks the card linked to Max’s coat review first.','应用先把问题分到护理资料库。预存的问题向量将 Max 毛发记录关联的知识卡排在首位。')],
         [t('Let the model choose the scope','让模型选择证据范围'),t('The model uses the current review. A separate dated-history read is optional here. It then chooses a structured answer from supported claims.','模型选择使用当前证据，这次无需追加历史读取。随后从有依据的内容中选择结构化答案。')],
         [t('Check and cite','核验和引用'),t('The app rechecks the review and references, then renders links to the knowledge card and the journal suggestion.','应用重新核对本次记录和引用，呈现知识卡与日记建议的两个入口。')]]],
      ['coat-change',t('Change over time','追踪变化'),'weekly',t('How has Max’s coat changed?','Max 的毛发最近有什么变化？'),
        [[t('Use the same library','从相同的资料库起步'),t('This question also starts with the coat review and a retrieved care card.','同样从毛发观察与护理知识卡开始。')],
         [t('Ask for another read','请求追加读取'),t('This time the model requests dated records. The two relevant weekly observations are October 27 and November 3.','这一次模型请求读取有日期的记录。相邻的两次检查在 10 月 27 日和 11 月 3 日。')],
         [t('Validate the comparison','核验两条记录'),t('A change needs both dates. The check matches each statement to its evidence and confirms the review is still current.','判断变化需要两个日期。应用将每条陈述与证据逐项匹配，并确认记录没有过期。')]]],
      ['survey',t('Survey context','群体比较'),'routine',t('How active is Max compared with similar dogs?','Max 和同类犬相比，平时的活动量如何？'),
        [[t('Select the reference','选定参照数据'),t('The app selects the usual-day estimate and the matching Dog Aging Project survey summary. This is a separate query from today’s diary.','应用读取平常一天的估计值和匹配的 Dog Aging Project 调查汇总。当天日记另行查询。')],
         [t('Compare the figures','模型比较数值'),t('The local model receives a response count, units and quartiles. It chooses a relation to each reference value.','本地模型收到回答数、单位和四分位数，对参照值逐一判断高低或相等。')],
         [t('Verify each relation','逐项验证'),t('Code recomputes the relationships before displaying the description. The routine screen illustrates the separate input.','程序重算各项关系后才显示描述。图中是单独填写日常活动量的入口。')]]],
      ['no-appetite-note',t('No record','缺少记录'),'entry',t('What if the owner has not logged appetite?','如果主人还没有记录食欲呢？'),
        [[t('Check the journal first','先查日记'),t('The test session starts without a matching observation.','这个测试会话里没有匹配的食欲观察。')],
         [t('Keep the question local','本地结束'),t('The app reports insufficient evidence. The model receives no request.','应用说明信息不足，不向模型发请求。')],
         [t('Make a future answer possible','补录后能追溯'),t('The adjacent screen shows the dated source in a separate run after the owner saved an entry.','配图来自另一次已保存观察的运行，用来演示有记录后如何回查。')]]],
      ['urgent',t('Urgent event','紧急分流'),'vet',t('What if an urgent event is reported?','如果主人报告了紧急情况呢？'),
        [[t('Take the local route','走本地路径'),t('A safety rule handles the urgent report before the optional model step.','本地规则在调用模型之前优先处理这类报告。')],
         [t('Put routine tasks on hold','暂停日常任务'),t('Ordinary suggestions are put on hold. The model is never called for this case.','常规建议暂停。本例无需调用模型。')],
         [t('Show a dated handoff','展示带日期的摘要'),t('The owner can open a summary for the vet. The summary keeps individual observations separate from survey context.','主人可以打开给兽医的摘要。摘要只保留个体记录，不混入调查比较。')]]]
    ]
  }
  function showShot(id,caption,key){
    const img=$(id+'-img')
    img.src=file(key);img.alt=t(...titles[key]);$(id).dataset.picture=key
    $(caption).textContent=img.alt
  }
  function selectButtons(target,items,active,select){
    const group=$(target)
    group.replaceChildren(...items.map((label,i)=>{
      const b=document.createElement('button'); b.textContent=label;b.setAttribute('aria-pressed',String(active===i))
      b.onclick=()=>{select(i);group.children[i].focus({preventScroll:true})}
      return b
    }))
  }
  function product(){
    const items=screens()
    selectButtons('#choices',items.map(x=>x[1]),scene,i=>{scene=i;product()})
    $$('#choices button').forEach((b,i)=>{
      b.innerHTML='<span>0'+(i+1)+'</span><span><b>'+items[i][1]+'</b>'+(i===scene?'<small>'+items[i][2]+'</small>':'')+'</span><i aria-hidden="true">'+(i===scene?'↗':'+')+'</i>'
    })
    showShot('#scene','#scene-cap',items[scene][0])
  }
  // All views below replay the same public observations, without calling a model.
  function showMap(row, name){
    const local=row.route==='local'
    const history=row.reads.includes('history')
    const part=local?'local':history?'past':'direct'
    const ext=(zh?'.zh-CN':'')+'.svg#'+part
    $('#map-compact').srcset='media/agent-architecture-mobile'+ext
    $('#map-image').src='media/agent-architecture'+ext
    $('#map-image').alt=t(
      'The app can respond locally or retrieve evidence. The model may request older records. The app checks claims and links the answer to sources.',
      '应用可以在本地处理，也可以检索证据交给模型。模型可请求补读历史，应用核对判断并提供来源链接。')
    $('#routes').setAttribute('aria-label',t('Recorded questions','切换已记录的问题'))
    const captions={
      'coat':t('Coat care uses the current review and a care guide. The model needs no earlier entries.','护理问题用到当前记录和护理资料，模型无需补读历史。'),
      'coat-change':t('The model requested history. Entries from October 27 and November 3 support the comparison.','模型请求补读历史。10 月 27 日和 11 月 3 日的两条记录支持这次比较。'),
      'survey':t('The model compared a typical day with survey data. The app checked the comparison.','模型将平时的活动量与调查数据比较，程序核对比较结果。'),
      'no-appetite-note':t('No appetite note was available. The app reported the gap without calling the model.','没有相应的食欲记录。应用直接说明缺少依据，没有调用模型。'),
      'urgent':t('An urgent report triggered a local handoff. The model received no request.','紧急报告触发了本地交接流程，没有调用模型。')
    }
    $('#route-caption').textContent=captions[name]
  }
  function trace(){
    const list=paths(), [name,,photo,title,steps]=list[route]
    const r=record.pairs.find(x=>x.policy==='adaptive' && x.scenario===name)
    showMap(r,name)
    selectButtons('#routes',list.map(x=>x[1]),route,i=>{route=i;trace()})
    $('#route-name').textContent=r.route==='local'?t('Local decision · no model request','本地决策 · 未请求模型'):t('Local Qwen · verified response','本地 Qwen · 回答核验通过')
    $('#question').textContent=title
    $('#steps').innerHTML=steps.map(([a,b])=>'<li><b>'+a+'</b><p>'+b+'</p></li>').join('')
    $('#stats').innerHTML=[[r.calls,t('Model calls','模型调用')],[r.reads.length,t('Agent reads','Agent 读取')],[r.sources,t('Source links','来源链接')]].map(([n,label])=>'<span><b>'+n+'</b>'+label+'</span>').join('')
    showShot('#example','#example-cap',photo)
  }

  function compare(){
    selectButtons('#case-tabs',[t('Rainy day','当天活动'),t('Usual day','日常习惯'),t('A model error','一次误判')],example,i=>{example=i;proposed=record.claims[i].choice;compare()})
    const item=record.claims[example]
    const result=checkClaim(item,proposed)
    const [a,b,caption]=[
      [t('Nov 4 · Recorded','11 月 4 日记录'),t('Earlier seven-day mean','此前七天平均值'),t('The journal includes one rainy day. Earlier records stay unchanged.','日记只改动了当天的记录，此前七天没有随之改变。')],
      [t('Owner estimate','主人估计'),t('DAP survey median','DAP 调查中位数'),t('The reference includes 502 responses. The middle half of reported activity spans 60 to 180 minutes.','这次群体统计有 502 份回答，中间 50% 的报告活动时长为 60 至 180 分钟。')],
      [t('Park visit · Recorded','去公园当天的记录'),t('Earlier seven-day mean','此前七天平均值'),t('Separate observation, December 15. Given both comparisons at once, the model chose “lower” for 120 versus 90. The app rejected it and used the local response. This case sits outside the 12 pairs.','12 月 15 日的另一次记录。模型同时处理两种比较时，把 120 判断为低于 90。应用拒绝了这个判断并使用本地结果。此例在 12 个配对情景之外。')]
    ][example]
    $('#audit-title').textContent=t('Recorded on ','记录日期　')+item.source
    $('#bars').innerHTML=[[a,item.value],[b,item.reference]].map(([label,n])=>'<div class="pair"><span>'+label+'</span><b>'+n+t(' min',' 分钟')+'</b></div><div class="meter"><span style="width:'+n/240*100+'%"></span></div>').join('')
    $('#case-desc').textContent=caption
    $('#relation').textContent=item.value+'　?　'+item.reference+t(' min',' 分钟')
    const keys=['lower','equal','higher']
    selectButtons('#claims',keys.map(rel),keys.indexOf(proposed),i=>{proposed=keys[i];compare()})
    $('#outcome').dataset.state=result.accept?'pass':'reject'
    $('#outcome').innerHTML='<b>'+(result.accept?t('Consistent with the values','数值核对通过'):t('Rejected by the arithmetic check','算术核对未通过'))+'</b>'+
      (proposed===item.choice?t('Recorded choice','运行记录中的选择'):t('Your trial','你的试选'))+' · '+rel(proposed)+t('. Expected ','。应为「')+rel(result.expected)+t('.','」。')
  }
  function results(){
    const f=metrics.fixed,d=metrics.adaptive
    $('#metrics').innerHTML=[
      [f.pass+' / '+d.pass,t('Cases passed · fixed / adaptive','通过情景数 · 固定 / 自适应')],
      [f.reads+' → '+d.reads,t('Total evidence reads','证据读取总数')],
      [f.history+' → '+d.history,t('History reads','其中的历史读取次数')],
      [f.calls+' → '+d.calls,t('Model calls','模型调用次数')]
    ].map(([n,v])=>'<div><b>'+n+'</b><span>'+v+'</span></div>').join('')
    const labels=['Last night','Coat care','Activity survey','Sleep change','Coat change','Activity change','No sleep data','No appetite note','Different topic','Off topic','Instruction check','Urgent event']
    const cn=['昨晚睡眠','毛发护理','活动调查','睡眠变化','毛发变化','活动变化','睡眠缺失','食欲记录缺失','观察错位','无关提问','指令检查','紧急事件']
    const ids=['night','coat','survey','sleep-change','coat-change','activity-change','no-sleep','no-appetite-note','other-topic','off-topic','instruction','urgent']
    const headings=[t('Case','情景'),t('Fixed reads','固定读取'),t('Adaptive reads','自适应读取'),t('Calls per policy','各自调用'),t('Path','路径')]
    $('#all-rows').innerHTML='<table><thead><tr>'+headings.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
      ids.map((id,i)=>{
        const [a,b]=['fixed','adaptive'].map(p=>record.pairs.find(r=>r.policy===p && r.scenario===id))
        return '<tr>'+[t(labels[i],cn[i]),a.reads.length,b.reads.length,a.calls+' / '+b.calls,a.route==='verified'?t('Verified','核验通过'):t('Local','本地')].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
      }).join('')+'</tbody></table>'
  }
  function render(){
    document.documentElement.lang=zh?'zh-CN':'en'
    document.title=t('PupCharm · An AI care journal for dogs · Niko (Dongqing) Li','PupCharm · 狗狗的 AI 照护日记 · Niko (Dongqing) Li')
    $('#language').textContent=t('中文','EN')
    $('#language').lang=t('zh-CN','en')
    for(const [e,s] of saved)e.innerHTML=t(s,e.dataset.zh)
    $('#close').ariaLabel=t('Close','关闭')
    product();trace();compare();results()
  }
  $('#restore').onclick=()=>{proposed=record.claims[example].choice;compare()}
  function syncAddress(){
    if(!/^https?:$/.test(location.protocol))return
    const url=new URL(location.href)
    if(zh)url.searchParams.set('lang','zh')
    else url.searchParams.delete('lang')
    url.searchParams.delete('watch')
    history.replaceState(history.state,'',url)
  }
  $('#language').onclick=()=>{zh=!zh;render();syncAddress()}
  const viewer=$('#viewer'),body=$('#viewer-body')
  $('#close').onclick=()=>viewer.close()
  viewer.addEventListener('close',()=>{
    const v=body.querySelector('video'); if(v)v.pause()
    body.replaceChildren()
    syncAddress()
  })
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-picture],button[data-film]')
    if(!button)return
    const {picture,film}=button.dataset
    const element=document.createElement(film?'video':'img')
    const films={
      walkthrough:['PupCharm · A walk through Max’s journal','PupCharm · Max 的照护日记'],
      'cited-answer':['PupCharm · A cited answer','PupCharm · 回答与引用'],
      'two-comparisons':['PupCharm · Two comparisons','PupCharm · 两种比较']
    }
    $('#view-name').textContent=t(...(film?films[film]:titles[picture]))
    if(film){
      if(film==='walkthrough')element.className='landscape'
      element.controls=true; element.muted=true; element.playsInline=true
      element.autoplay=true
      element.src='media/'+film+'.mp4'
      element.setAttribute('aria-label',$('#view-name').textContent)
    }else{
      element.src=file(picture);element.alt=t(...titles[picture])
    }
    body.replaceChildren(element);viewer.showModal()
    if(film)element.play().catch(()=>{})
  })
  function showComparisonFromLink(){
    if(location.hash!=='#model-error' && location.hash!=='#comparison')return
    example=location.hash==='#model-error'?2:0
    proposed=record.claims[example].choice
    compare()
  }
  window.addEventListener('hashchange',showComparisonFromLink)
  $$('#tradeoffs a').forEach(a=>a.addEventListener('click',()=>{
    if(a.hash===location.hash)showComparisonFromLink()
  }))
  render()
  showComparisonFromLink()
  // Only open videos that already have a playback button on this page.
  const requested=params.get('watch')
  if(requested)$$('button[data-film]').find(b=>b.dataset.film===requested)?.click()
})()
