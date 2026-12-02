'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture,create,raw}=require('./dashboard-harness.cjs');

function report(accuracies){
 const source=fixture(),example=source.data[0];
 source.data=accuracies.map((accuracy,index)=>({
  ...example,music_id:900000001+index,accuracy,level:10+index/100,play_count:20-index,note_count:index+1
 }));
 return source;
}
async function openComparison(current,previous){
 const name='demo <span>.csv';
 const ui=create(current,{initialComparison:{name,version:'1.4.0',verified:true,rows:previous.data}});
 try{
  await ui.ready();
  ui.d.querySelector('[data-range="0,100"]').click();
  const popup=ui.open();
  assert.ok(popup?.document.querySelector('.comparison-table'),'comparison statistics table');
  return {ui,popup};
 }catch(error){ui.close();throw error;}
}
function assertMetric(popup,id,value){
 if(value===null){assert.equal(raw(popup,id),'',id);return;}
 assert.notEqual(raw(popup,id),'',id);
 assert.ok(Math.abs(Number(raw(popup,id))-value)<1e-9,id);
}
test('each comparison metric measures its own report and reports signed percentage-point change',async()=>{
 const current=report([80,90,90,100]),previous=report([85,85,95,100,100]);
 const {ui,popup}=await openComparison(current,previous);
 try{
  const doc=popup.document,sources=[...doc.querySelectorAll('.comparison-source')].map(el=>el.textContent);
  assert.match(sources[0],/demo-current\.csv · 4 charts/);
  assert.match(sources[1],/demo <span>\.csv · 5 charts/);
  assert.equal(doc.querySelector('.comparison-source span'),null);
  const values={statMean:[90,93],statMedian:[90,95],statDistinctMedian:[90,95],statPerfectRate:[25,40],
   statSD:[Math.sqrt(50),Math.sqrt(46)],statP10:[83,85],statP90:[97,100]};
  for(const [id,[a,b]] of Object.entries(values)){
   assertMetric(popup,id,a);assertMetric(popup,id+'Reference',b);assertMetric(popup,id+'Change',a-b);
   const delta=doc.getElementById(id+'Change');
   assert.ok(delta.classList.contains(a>b?'rise':'fall'));
   assert.equal(delta.textContent,(a>b?'↑ +':'↓ −')+Math.abs(a-b).toFixed(4)+'%');
   assert.equal(doc.getElementById(id).textContent,a.toFixed(4)+'%');
   assert.equal(doc.getElementById(id+'Reference').textContent,b.toFixed(4)+'%');
  }
  for(const [button,key] of [['weightNotes','note_count'],['weightPlays','play_count'],['weightLevel','level']]){
   doc.getElementById(button).click();
   const average=rows=>rows.reduce((sum,r)=>sum+r.accuracy*r[key],0)/rows.reduce((sum,r)=>sum+r[key],0);
   const a=average(current.data),b=average(previous.data);
   assertMetric(popup,'statWeightedMean',a);assertMetric(popup,'statWeightedMeanReference',b);
   assertMetric(popup,'statWeightedMeanChange',a-b);
  }
  assert.deepEqual(ui.errors,[]);
 }finally{ui.close();}
});
test('empty cohorts and missing legacy weights leave only unavailable values blank',async()=>{
 const base=report([100]),legacy=report([99]);legacy.data[0].note_count=null;
 for(const [current,previous,currentValue,previousValue] of [
  [base,report([]),100,null],[report([]),base,null,100],[report([]),report([]),null,null],[base,legacy,100,null]
 ]){
  const {ui,popup}=await openComparison(current,previous);
  try{
   assertMetric(popup,'statWeightedMean',currentValue);
   assertMetric(popup,'statWeightedMeanReference',previousValue);
   const delta=popup.document.getElementById('statWeightedMeanChange');
   assert.equal(delta.textContent,'—');assert.equal(delta.className,'value delta');
   assert.equal(delta.parentElement.getAttribute('aria-label'),'Unavailable');
   if(previous===legacy){
    popup.document.getElementById('weightPlays').click();assertMetric(popup,'statWeightedMeanChange',1);
   }
  }finally{ui.close();}
 }
});
test('unchanged inputs have neutral deltas even in reverse order; small real changes keep their sign',async()=>{
 const source=report([99.25,99.999999,97.4,100]);
 const reversed={...source,data:[...source.data].reverse()};
 const {ui,popup}=await openComparison(source,reversed);
 try{
  for(const delta of popup.document.querySelectorAll('.delta')){
   assert.equal(delta.textContent,'0.0000%');assert.equal(delta.className,'value delta');
   assert.equal(delta.parentElement.getAttribute('aria-label'),'No change');
  }
 }finally{ui.close();}
 const tiny=await openComparison(report([99.999999]),report([100]));
 try{
  const delta=tiny.popup.document.getElementById('statMeanChange');
  assert.ok(delta.classList.contains('fall'));assert.match(delta.textContent,/^↓ −.+%$/);
  assert.notEqual(delta.textContent,'↓ −0.0000%');
 }finally{tiny.ui.close();}
});
test('comparison headings and percentage-point units follow the snapshot language',async()=>{
 const reference={name:'baseline.csv',rows:report([95]).data};
 const ui=create(report([96]),{initialComparison:reference});
 try{
  await ui.ready();
  for(const [locale,headings,rise,unit] of [
   ['zh-CN',['指标','当前数据','对照报告','变化'],'上升 1.0000 个百分点','百分点'],
   ['ja',['指標','現在のデータ','比較対象','差分'],'1.0000 ポイント上昇','ポイント'],
   ['en',['Metric','Current','Comparison','Change'],'Increase of 1.0000 percentage points','percentage point']
  ]){
   ui.change('languageSelect',locale,'change');
   const popup=ui.open(),doc=popup.document;
   assert.deepEqual([...doc.querySelectorAll('thead th')].map(th=>th.textContent),headings);
   const change=doc.getElementById('statMeanChange');
   assert.equal(change.textContent,'↑ +1.0000%');
   assert.equal(change.parentElement.getAttribute('aria-label'),rise);
   assert.ok(doc.querySelector('.scope').textContent.includes(unit));
   popup.close();
  }
 }finally{ui.close();}
});

test('comparison uses absolute changes in percent with signed arrows, even when the baseline is zero',async()=>{
 const cases=[
  {current:99.0580,baseline:99,change:'↑ +0.0580%',color:'rgb(112, 223, 172)'},
  {current:98.9978,baseline:99,change:'↓ −0.0022%',color:'rgb(255, 146, 154)'},
  {current:0.0580,baseline:0,change:'↑ +0.0580%',color:'rgb(112, 223, 172)'}
 ];
 for(const {current,baseline,change,color} of cases){
  const {ui,popup}=await openComparison(report([current]),report([baseline]));
  try{
   const delta=popup.document.getElementById('statMeanChange');
   assert.equal(delta.textContent,change);
   assert.equal(popup.getComputedStyle(delta).color,color);
   assert.equal(popup.document.getElementById('statWeightedMeanChange').textContent,change);
  }finally{ui.close();}
 }
});

test('single-report population deviation keeps its percentage-point unit',async()=>{
 const ui=create(report([90,100]));
 try{
  await ui.ready();const doc=ui.open().document;
  assert.equal(doc.getElementById('statSD').textContent,'5.0000 pp');
  assert.equal(doc.getElementById('statSDChange'),null);
 }finally{ui.close();}
});
