const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
async function test(lang,code){
 const inputs={phone:'123',first:'Test',consent:true,sector:'Test',note:'Test'},calls=[],events=[],nodes={}
 const $=k=>nodes[k]??={elements:{sector:{}},dataset:{},querySelector:()=>$('button'),reportValidity:()=>true,reset(){},setAttribute(){},addEventListener(k,v){this[k]=v}}
 const env={$,all:k=>k.includes('first-of-type')?[{dataset:{route:'creation-site-web-immobilier-maroc/index.html'}},{dataset:{route:'ar/creation-site-web-dentiste-maroc/index.html'}}]:k.startsWith('.plan,')?[$('.plan')]:[],T:t=>t.split('|')[['fr','en','ar'].indexOf(lang)],lang,consent:false,location:{search:''},document:{body:{dataset:{query:'topic=creation-site-web-dentiste-maroc'}}},URLSearchParams,c:{live:!!code},FormData:class {get(k){return inputs[k]}},track:x=>events.push(x),fetch:async(u,o)=>{calls.push(JSON.parse(o.body));return {ok:code===201}}}
 vm.runInNewContext(fs.readFileSync('quick.js','utf8'),env)
 let q=$('#brief'),lead=$('#lead')
 assert.equal(q.elements.sector.selectedIndex,2);assert.equal(lead.elements.sector.selectedIndex,1)
 assert.equal(lead.hidden,true);$('.plan').click();assert.equal(lead.hidden,false);$('#express').onclick();assert.equal(q.hidden,false)
 const send=()=>q.onsubmit({preventDefault(){}})
 await send();assert.equal(calls.length,0);inputs.phone='06 12 34 56 78';inputs.consent=false;await send();assert.equal(calls.length,0)
 inputs.consent=true;await Promise.all([send(),send()]);assert.equal(calls.length,code?1:0)
 if(code)assert.match(calls[0].description,/dentiste/)
 assert.equal(events.length,code===201?2:0)
 if(code===201){await send();assert.equal(calls.length,1)}
}
;(async()=>{for(let l of ['fr','en','ar'])for(let k of [0,201,403])await test(l,k);console.log('9 scénarios express validés sans envoi réel.')})()
