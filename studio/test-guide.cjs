const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('quick.js','utf8')
let tests=0
for(const lang of [0,1,2]){
 const elements={},create=()=>({selectedIndex:0,classList:{toggle(){}},addEventListener(){},setAttribute(){},scrollIntoView(){}})
 const $=s=>elements[s]??=create()
 const flags=Array.from({length:10},create),steps=Array.from({length:4},create),plans=Array.from({length:3},(_,i)=>({click:()=>picked=i}))
 let picked
 $('#lead').elements={objective:create(),pages:create()};$('#lead').dispatchEvent=()=>{};$('.drawing').dataset={}
 const all=s=>({'#advisor':[{}],'.features input':flags,'.plan':plans,'.stages button':steps}[s]||[])
 vm.runInNewContext(source.slice(source.indexOf('function recommend')),{$,all,T:s=>s.split('|')[lang],Event,c:{prices:[999,2900]}})
 for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let d=0;d<3;d++){
 $('#goal').selectedIndex=a;$('#extent').selectedIndex=b;$('#feature').selectedIndex=d;$('#applyPlan').onclick({preventDefault(){}})
 const expected=a||d===1?2:b||d===2?1:0
 assert.equal(picked,expected)
 assert.ok($('#advice').textContent.startsWith(['Starter','Business','Premium'][expected]))
 assert.equal(flags[1].checked,d===1);assert.equal(flags[0].checked,a===1)
 tests++
 }
 steps.forEach((step,i)=>{step.onclick();assert.equal($('.drawing').dataset.phase,i)})
}
console.log(tests,'choix de forfait et 12 transitions validés sur DOM simulé')
