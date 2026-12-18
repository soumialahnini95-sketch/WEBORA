const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
async function run(lang,mode){
 const values={first:'Test',number:'123',agree:'on',slot:'12:00 – 15:00'},calls=[],events=[],objects={}
 const $=k=>objects[k]??={reportValidity:()=>true,reset(){},querySelector:()=>({})}
 const ctx={lang,$,all:()=>[],document:{title:'Webora'},T:s=>s.split('|')[['fr','en','ar'].indexOf(lang)],FormData:class{get(k){return values[k]}},c:{live:!!mode},track:x=>events.push(x),fetch:async(url,req)=>{calls.push(JSON.parse(req.body));return {ok:mode===201}}}
 vm.runInNewContext(fs.readFileSync('callback.js','utf8'),ctx)
 const send=()=>$('#callbackForm').onsubmit({preventDefault(){}})
 await send();assert.equal(calls.length,0)
 values.number='+212 6 12 34 56 78';values.agree='';await send();assert.equal(calls.length,0)
 values.agree='on';await Promise.all([send(),send()]);assert.equal(calls.length,mode?1:0)
 if(mode){assert.equal(calls[0].email,null);assert.equal(calls[0].phone,'+212612345678');assert.equal(calls[0].deadline,values.slot)}
 assert.equal(events.length,mode===201?1:0)
 if(mode===201){await send();assert.equal(calls.length,1)}
 if(mode===403){await send();assert.equal(calls.length,2)}
}
;(async()=>{for(const lang of ['fr','en','ar'])for(const mode of [0,201,403])await run(lang,mode);console.log('9 scénarios de rappel simulés, aucun envoi réel.')})()
