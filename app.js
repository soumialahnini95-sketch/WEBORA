const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],c=JSON.parse($('#cfg').textContent),lang=document.documentElement.lang,T=s=>s.split('|')[['fr','en','ar'].indexOf(lang)],motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
$('.menu').onclick=e=>e.target.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded',false)}
let consent=false
try{consent=localStorage.weboraAnalytics==='yes'}catch{}
function track(event){if(c.live&&consent)(window.dataLayer=window.dataLayer||[]).push({event})}
$('#privacy').onclick=()=>{let yes=confirm(T('Autoriser la mesure avec Google Tag Manager ? Annuler pour refuser.|Allow Google Tag Manager analytics? Cancel to decline.|السماح بقياس الزيارات؟ إلغاء للرفض'));localStorage.weboraAnalytics=yes?'yes':'no';location.reload()}
if(c.live&&consent){
 window.dataLayer=[{'gtm.start':Date.now(),event:'gtm.js'}]
 const s=document.createElement('script');s.src='https://www.googletagmanager.com/gtm.js?id='+c.gtm;document.head.append(s)
}
all('a').forEach(a=>a.addEventListener('click',()=>{if(a.href.includes('wa.me'))track('whatsapp');if(a.href.startsWith('tel:'))track('phone');if(a.hash==='#contact')track('mockup_start')}))
if($('#device'))$('#device').onclick=()=>$('figure').classList.toggle('mobile')
if($('#lead')){
const scene=$('.scene'),projects=all('.deck article')
let index=0
function show(d){
 index=(index+d+projects.length)%projects.length;let item=projects[index]
 $('#project').textContent=String(index+1).padStart(2,'0')+'　/　'+item.querySelector('h3').textContent
 all('.display').forEach(x=>{const photo=item.querySelector('img');x.srcset=photo.srcset||'';x.src=photo.src;x.alt=item.querySelector('h3').textContent;if(motion)x.animate([{opacity:.25},{opacity:1}],{duration:440})})
}
$('#prev').onclick=()=>show(-1);$('#next').onclick=()=>show(1)
if(motion){
 scene.onpointermove=e=>{const b=scene.getBoundingClientRect();scene.style.setProperty('--y',((e.clientX-b.left)/b.width-.5)*15+'deg');scene.style.setProperty('--x',(.5-(e.clientY-b.top)/b.height)*13+'deg')}
 addEventListener('scroll',()=>{if(scrollY<900)scene.style.setProperty('--x',Math.min(15,scrollY/30)+'deg')},{passive:true})

}
all('[data-filter]').forEach(b=>b.onclick=()=>{all('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));projects.forEach(x=>x.hidden=!!b.dataset.filter&&x.dataset.cat!==b.dataset.filter);$('.deck').scrollLeft=0})
const compare=$('.compare input')
compare.oninput=()=>$('.old').style.clipPath='inset(0 '+(100-compare.value)+'% 0 0)'
$('#sector').onchange=()=>{all('.compare b').forEach(x=>x.textContent=$('#sector').value);$('.old strong').textContent=T('Bienvenue sur notre site|Welcome to our site|مرحبا بكم');$('.new strong').textContent=T('Votre prochaine visite,Réservez votre sourire,Choisissez votre créneau,À votre table,Une chambre pour vous,Au cœur du riad,Prenez la route,Votre prochaine escale|Your next viewing,Book your smile,Pick a time,At your table,A room for you,Inside the riad,Hit the road,Your next stay|زيارتكم القادمة,ابتسامتك,اختر الموعد,مائدتك,غرفتك,في الرياض,رحلتك,إقامتك').split(',')[$('#sector').selectedIndex]||$('#sector').value;$('.new span').textContent=T('Découvrir les disponibilités|Check availability|تحقق من التوفر')+' ↗';$('.new').style.filter='none'}
$('#sector').onchange()
let obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){track('view_'+e.target.id);obs.unobserve(e.target)}}));['prices','work'].forEach(x=>obs.observe($('#'+x)))
const f=$('#lead'),fields=all('fieldset'),btn=$('#forward'),status=$('#status'),params=new URLSearchParams(location.search||document.body?.dataset?.query||'')
let step=0,busy=false
all('.plan').forEach((a,i)=>a.onclick=()=>{if(busy)return;step=0;f.elements.pages.value=i===1?2:1;f.elements.objective.selectedIndex=i===2?3:0;f.elements.request.selectedIndex=1;render()})
$('#askAudit').onclick=()=>{f.elements.request.selectedIndex=2;f.elements.web.value=$('#speed input').value}
T('Paiement,Réservation,WhatsApp,Formulaire,Espace client,Tableau de bord,Langues,SEO,Catalogue,3D|Payment,Booking,WhatsApp,Form,Account,Dashboard,Languages,SEO,Catalogue,3D|الدفع,الحجز,واتساب,نموذج,حساب,لوحة,لغات,SEO,كتالوج,3D').split(',').forEach((x,i)=>$('.features').insertAdjacentHTML('beforeend','<label><input type="checkbox" name="extra" value="'+i+'"> '+x+'</label>'))
function estimate(){
 let base=f.elements.objective.selectedIndex===0?c.prices[Number(f.elements.pages.value)>1?1:0]:null
 let extra=new FormData(f).getAll('extra'),more=false
 if(extra.some(i=>['0','1','4','5'].includes(i)&&!(i in c.extras)))base=null
 const plan=Number(f.elements.pages.value)>1?'Business':'Starter'
 const options=extra.map(i=>{
  let label=all('.features label')[i].textContent.trim()
  return label+' · '+(i in c.extras&&base?'+'+c.extras[i]+' DH':base&&['2','3','7'].includes(i)?T('inclus|included|مشمول'):T('sur devis|by quote|حسب الطلب'))
 })
 const defined=base?plan+' · '+base+' DH':T('Prix à confirmer après étude des fonctionnalités|Price confirmed after scope review|الثمن بعد مراجعة المتطلبات')
 $('#breakdown').textContent=[defined,...options,T('Domaine, hébergement et maintenance à confirmer séparément.|Confirm domain, hosting and support separately.|تأكيد النطاق والاستضافة والصيانة بشكل منفصل.')].join('  /  ')
 extra.forEach(x=>{if(x in c.extras&&base)base+=Number(c.extras[x]);else if(!['2','3','7'].includes(x))more=true})
 $('#estimate').textContent=base?T('À partir de |From |ابتداء من ')+base+' DH'+(more?T(' + options sur devis| + options by quote| + خيارات حسب الطلب'):''):T('Tarif sur devis personnalisé|Custom quote|السعر حسب الطلب')
}
function render(){
 fields.forEach((x,i)=>x.hidden=i!==step);$('progress').value=step+1;$('#back').hidden=!step;btn.textContent=step===5?(c.live?T('Envoyer|Send|إرسال'):T('Tester sans envoyer|Test without sending|تجربة دون إرسال')):T('Continuer|Continue|متابعة')+' →';estimate()
}
$('#back').onclick=()=>{if(step&&!busy){step--;render()}}
f.oninput=estimate;render();f.noValidate=true
f.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 for(const x of fields[step].elements)if(!x.reportValidity())return
 if(step<5){if(!step)track('simulator');step++;render();return}
 let d=new FormData(f),data={}
 for(let k of ['name','company','phone','email','sector','objective','budget','deadline'])data[k]=d.get(k).trim()
 if(d.get('trap')||Object.values(data).some(x=>!x)||d.get('description').trim().length<15||data.phone.replace(/\D/g,'').length<9){status.textContent=T('Vérifiez les champs.|Check all fields.|راجع البيانات.');return}
 const utm=consent?Object.fromEntries([...params].filter(([k])=>k.startsWith('utm_'))):{}
 data.description=[d.get('request'),d.get('description'),d.get('city'),d.get('web'),d.get('logo'),params.get('topic'),d.get('pages')+' p.',...all('.features input:checked').map(x=>x.parentElement.textContent),JSON.stringify(utm)].filter(Boolean).join(' / ').slice(0,1500)
 data.source='webora-studio';data.consent=true
 if(!c.live){status.textContent=T('Aperçu validé. Aucune donnée envoyée.|Preview validated. No data sent.|تم التحقق دون إرسال.');return}
 busy=btn.disabled=true;status.textContent='…'
 try{let r=await fetch(c.api+'/rest/v1/maquette_requests',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(data)})
 if(!r.ok)throw Error()
 track('generate_lead');track(['mockup_sent','quote_sent','audit_sent'][f.elements.request.selectedIndex]);status.textContent=T('Demande enregistrée.|Request saved.|تم تسجيل الطلب.');fields[5].hidden=btn.hidden=$('#back').hidden=true;f.reset()
 }catch{status.textContent=T('Enregistrement non confirmé. Réessayez ou contactez-nous.|Save unconfirmed. Retry or contact us.|لم يتأكد التسجيل. حاول مجددا.');busy=btn.disabled=false}
}
$('#speed').onsubmit=async e=>{
 e.preventDefault();const url=new URL($('#speed input').value);if(!['https:','http:'].includes(url.protocol))return
 track('audit');let fallback='https://pagespeed.web.dev/analysis?url='+encodeURIComponent(url.href)
 if(!c.psi){window.open(fallback,'_blank','noopener');return}
 const o=$('output');o.textContent='…'
 try{let r=await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&category=accessibility&category=seo&category=best-practices&url='+encodeURIComponent(url.href)+'&key='+encodeURIComponent(c.psi));let a=(await r.json()).lighthouseResult.categories;o.replaceChildren();for(let k of Object.values(a)){if(k.score==null)continue;let meter=document.createElement('progress');meter.value=k.score;o.append(k.title+' '+Math.round(k.score*100)+'/100',meter)}}catch{o.innerHTML='<a href="'+fallback+'">PageSpeed ↗</a>'}
}
}
if($('#sector')){
 const sector=$('#sector'),prev=sector.onchange
 sector.onchange=()=>{prev();const i=sector.selectedIndex;const card=[0,1,1,3,3,3,2,3,1,3,0,4,2,2,0,3][i];$('.new').style.backgroundImage='linear-gradient(95deg,#102e27ee,#10292166),url("'+$('.deck').children[card].querySelector('img').src+'")'}
 sector.onchange()
 const topic=new URLSearchParams(location.search||document.body?.dataset?.query||'').get('topic')

 const deck=$('.deck')
 const filters=$('.filters'),rtl=getComputedStyle(deck).direction==='rtl'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=reduced.matches,visible=false,firstView=true,hover=false,touch=false,timer
 const controls=[]
 function control(label,icon,action){
   const b=document.createElement('button')
   b.type='button';b.textContent=icon;b.setAttribute('aria-label',label)
   b.onclick=action;filters.append(b);controls.push(b);return b
 }
 function advance(dir){
   const max=deck.scrollWidth-deck.clientWidth
   const pos=Math.abs(deck.scrollLeft)
   const cards=all(".deck article").filter(p=>!p.hidden)
   if(max<2||cards.length<2)return
   const start=cards[0].getBoundingClientRect().left
   const stops=cards.map(p=>Math.min(max,Math.abs(p.getBoundingClientRect().left-start)))
   const next=dir>0?(stops.find(x=>x>pos+3)??0):(stops.reverse().find(x=>x<pos-3)??max)
   deck.scrollTo({left:rtl?-next:next,behavior:reduced.matches?'instant':'smooth'})
 }
 function schedule(){
   clearTimeout(timer)
   if(!visible||paused||hover||touch||document.hidden||deck.contains(document.activeElement)||deck.classList.contains('allProjects')||deck.scrollWidth<=deck.clientWidth+2)return
   timer=setTimeout(()=>{if(!document.querySelector('dialog[open]')){firstView=false;advance(1)}schedule()},firstView?850:2500)
 }
 control(T('Projet précédent|Previous project|المشروع السابق'),rtl?'→':'←',()=>{advance(-1);schedule()})
 const play=control('','',()=>{paused=!paused;refresh()})
 control(T('Projet suivant|Next project|المشروع التالي'),rtl?'←':'→',()=>{advance(1);schedule()})
 function refresh(){
   play.textContent=paused?T('Lecture|Play|تشغيل'):T('Pause|Pause|إيقاف مؤقت')
   play.setAttribute('aria-label',play.textContent+' · '+T('Défilement automatique|Autoplay|التمرير التلقائي'))
   controls.forEach(b=>b.hidden=deck.classList.contains('allProjects')||deck.scrollWidth<=deck.clientWidth+2)
   schedule()
 }
 deck.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!hover){hover=true;schedule()}})
 deck.addEventListener('pointerleave',()=>{hover=false;schedule()})
 deck.addEventListener('pointerdown',()=>{touch=true;schedule()})
 for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,()=>{if(touch){touch=false;schedule()}})
 deck.addEventListener('wheel',schedule,{passive:true})
 deck.addEventListener('focusin',schedule)
 deck.addEventListener('focusout',()=>queueMicrotask(schedule))
 document.addEventListener('visibilitychange',schedule)
 window.addEventListener('resize',refresh)
 filters.addEventListener('click',refresh)
 $('#expandProjects').addEventListener('click',()=>queueMicrotask(refresh))
 reduced.addEventListener('change',()=>{paused=reduced.matches;refresh()})
 refresh()
 new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.35;if(!visible)firstView=true;schedule()},{threshold:[0,.35]}).observe(deck)
}
if($('#lead')){
 const toggle=$('#expandProjects'),list=$('.deck')
 toggle.onclick=()=>{
 const expanded=list.classList.toggle('allProjects')
 toggle.setAttribute('aria-expanded',expanded)
 toggle.textContent=expanded?T('Revenir au carrousel|Back to carousel|العودة للعرض المتحرك'):T('Voir les 6 projets|See all 6 projects|عرض المشاريع الـ6')
 all('.filters button:not([data-filter])').forEach(b=>b.hidden=expanded)
 if(expanded)$('[data-filter=""]').click()
 $('#work').scrollIntoView()
 }
}

;(() => {
  function followLegacyLink() {
    const target = {'#offres':'prices','#realisations':'work','#processus':'atelier','#top':'main'}[location.hash]
    if (target) document.getElementById(target)?.scrollIntoView()
  }
  window.addEventListener('hashchange',followLegacyLink)
  window.addEventListener('load',followLegacyLink)
})()
