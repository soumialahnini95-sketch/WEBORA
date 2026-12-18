const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
for(const motion of [true,false]){
 const nodes={},make=()=>({classList:{toggle(){}},style:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this[k]=v}})
 const $=s=>nodes[s]??=make()
 const photos=[make(),make(),make()],links=photos.map((_,i)=>({hidden:i!==0}))
 const all=s=>s==='.film img'?photos:s==='.credits a'?links:[]
 let timer
 const ctx={$,all,T:x=>x.split('|')[0],motion,document:{querySelectorAll:all,body:make(),addEventListener(){}},scrollY:0,IntersectionObserver:class{observe(){}},addEventListener(){},clearTimeout(){timer=null},setTimeout(fn){timer=fn;return 1}}
 vm.runInNewContext('if(document.querySelectorAll(\'.film img\').length){'+fs.readFileSync('app.js','utf8').split("if(document.querySelectorAll('.film img').length){")[1],ctx)
 assert.equal(!!timer,motion)
 $('#next').onclick();assert.equal(links[1].hidden,false)
 $('#prev').onclick();$('#prev').onclick();assert.equal(links[2].hidden,false)
 $('#play').onclick();assert.equal(!!timer,!motion)
 $('.cover').touchstart({touches:[{clientX:215,clientY:20}]});$('.cover').touchend({changedTouches:[{clientX:25,clientY:22}]})
 assert.equal(links[0].hidden,false)
 assert.equal($('.counter').textContent,'01')
}
console.log('Diaporama simulé avec et sans réduction des animations • navigation, boucle, pause et balayage validés.')

