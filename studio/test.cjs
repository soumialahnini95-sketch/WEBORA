// Tests du parcours de demande avec DOM et réseau simulés.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
async function scenario(lang,live,code){
 const calls=[],els={},values={name:'Projet Test',company:'Démo',phone:'+212600000000',email:'example@example.org',sector:'Test',objective:'Vitrine',budget:'3000',deadline:'1 mois',description:'Un projet de démonstration.',city:'Rabat',pages:'1',trap:''}
 const create=()=>({value:'',dataset:{},style:{},addEventListener(){},insertAdjacentHTML(){},append(){},children:[],querySelectorAll:()=>[],querySelector:()=>({src:'image',textContent:'projet'}),classList:{toggle(){},remove(){}}})
 const $=k=>els[k]??=create(),fields=Array.from({length:6},()=>({...create(),elements:[]}))
 const cards=Array.from({length:6},create)
 $('.deck').children=cards;$('#sector').selectedIndex=0;$('#cfg').textContent=JSON.stringify({...JSON.parse(fs.readFileSync('settings.json')),live})
 const f=$('#lead');f.elements={request:{selectedIndex:0},objective:{selectedIndex:0},pages:{value:1}};f.reset=()=>{}
 const sandbox={document:{documentElement:{lang},querySelector:$,querySelectorAll:k=>k==='fieldset'?fields:k==='.deck article'?cards:[],createElement:create},FormData:class{get(k){return values[k]}getAll(){return[]}},matchMedia:()=>({matches:true}),location:{search:''},URLSearchParams,IntersectionObserver:class{observe(){}},fetch:async(url,options)=>{calls.push(JSON.parse(options.body));return {ok:code===201}}}
 vm.runInNewContext(fs.readFileSync('app.js','utf8'),sandbox)
 const next=()=>f.onsubmit({preventDefault(){}})
 assert.match($('#estimate').textContent,/999/)
 await next();$('#back').onclick();assert.equal(fields[0].hidden,false)
 f.elements.pages.value=3;f.oninput();assert.match($('#estimate').textContent,/2900/)
 f.elements.objective.selectedIndex=1;f.oninput();assert.doesNotMatch($('#estimate').textContent,/2900/)
 for(let i=0;i<5;i++)await next()
 assert.equal(fields[5].hidden,false)
 values.trap='spam';await next();assert.equal(calls.length,0);values.trap=''
 values.description='court';await next();assert.equal(calls.length,0);values.description='Description suffisamment longue'
 await next();assert.equal(calls.length,live?1:0);assert.ok($('#status').textContent)
 if(live){assert.equal(calls[0].consent,true);assert.equal(fields[5].hidden,code===201);if(code===201){await next();assert.equal(calls.length,1)}}
}
;(async()=>{for(let lang of ['fr','en','ar'])for(let k of [0,201,403])await scenario(lang,k!==0,k);console.log('9 scénarios simulés validés sur les 3 langues. Aucun accès réseau.')})()
