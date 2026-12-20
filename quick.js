if($('#brief')){
 const quick=$('#brief'),lead=$('#lead'),feedback=$('#quickStatus'),submit=quick.querySelector('button'),params=new URLSearchParams(location.search||document.body.dataset.query||'')
 let busy=false,done=false
 function mode(detail){
  lead.hidden=!detail;quick.hidden=detail||done;feedback.hidden=detail
  $('#express').setAttribute('aria-pressed',!detail);$('#detailed').setAttribute('aria-pressed',detail)
 }
 $('#express').onclick=()=>mode(false);$('#detailed').onclick=()=>mode(true)
 all('.plan,#askAudit').forEach(b=>b.addEventListener('click',()=>mode(true)))
 all('a[href$="#contact"]:not(.plan):not(#askAudit)').forEach(b=>b.addEventListener('click',()=>mode(false)))
 const topic=params.get('topic')||''
 const list=all('#about details:first-of-type a')
 const projectTopics={'projet-craftsbois-by-filali':16,'projet-caribi-group':0,'projet-cabinet-dentaire-laasry':1,'projet-zayna':7,'projet-mohamiconnect':11,'projet-crmprospecta':16}
 const selected=projectTopics[topic]??list.findIndex(a=>(a.dataset.route||a.getAttribute('href')).split('/').includes(topic))
 if(topic&&selected>=0){quick.elements.sector.selectedIndex=selected+1;lead.elements.sector.selectedIndex=selected}
 quick.elements.sector.onchange=()=>{if(quick.elements.sector.selectedIndex>0)lead.elements.sector.selectedIndex=quick.elements.sector.selectedIndex-1}
 lead.elements.sector.onchange=()=>quick.elements.sector.selectedIndex=lead.elements.sector.selectedIndex+1
 if(!c.live)submit.textContent=T('Tester sans envoyer|Test without sending|تجربة دون إرسال')
 mode(false)
 quick.onsubmit=async e=>{
  e.preventDefault();if(done||busy||!quick.reportValidity())return
  const d=new FormData(quick),name=d.get('first').trim(),phone=d.get('phone').replace(/[ .()-]/g,'').replace(/^00/,'+')
  if(d.get('trap')||!d.get('consent'))return
  if(name.length<2||!(/^(0[5-7]\d{8}|\+212[5-7]\d{8}|\+(?!212)[1-9]\d{7,14})$/.test(phone))){feedback.textContent=T('Vérifiez le prénom et le numéro de téléphone.|Check your name and phone number.|تحقق من الاسم والهاتف.');return}
  const attribution=consent?Object.fromEntries([...params].filter(([k])=>k.startsWith('utm_'))):{}
  const data={name,phone,email:null,company:'À préciser',sector:d.get('sector'),objective:'Maquette gratuite',budget:'À définir',deadline:'À convenir',description:['Demande de maquette gratuite',topic,d.get('note'),JSON.stringify(attribution)].filter(Boolean).join(' / ').slice(0,1500),source:'webora-express-'+lang,consent:true}
  if(!c.live){feedback.textContent=T('Formulaire valide. Aucun envoi dans cet aperçu.|Valid form. No request sent in preview.|تم التحقق دون إرسال.');return}
  busy=submit.disabled=true;feedback.textContent='…'
  try{
   const response=await fetch(c.api+'/rest/v1/maquette_requests',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(data)})
   if(!response.ok)throw Error()
   done=true;quick.hidden=true;quick.reset();feedback.textContent=T('Votre demande de maquette est enregistrée.|Your mockup request has been saved.|تم تسجيل طلب التصميم.');track('generate_lead');track('mockup_sent')
  }catch{feedback.textContent=T('Enregistrement non confirmé. Réessayez ou utilisez WhatsApp.|Not confirmed. Retry or use WhatsApp.|تعذر التأكيد. حاول مجددا أو استعمل واتساب.')}
  finally{busy=submit.disabled=false}
 }
}

function recommend(goal,extent,feature){
 if(goal===1||goal===2||feature===1)return 2
 return extent===1||feature===2?1:0
}
if(all('#advisor').length){
 const goal=$('#goal'),extent=$('#extent'),feature=$('#feature'),apply=$('#applyPlan')
 const suggest=()=>{
  const choice=recommend(goal.selectedIndex,extent.selectedIndex,feature.selectedIndex)
  const reason=choice===2?T('Les paiements, réservations en direct et comptes clients nécessitent un chiffrage personnalisé.|Payments, live bookings and customer accounts require a custom quote.|الدفع والحجز والحسابات تتطلب تسعيرا مخصصا.'):choice===1?T('Pour détailler plusieurs services ou approfondir le SEO.|For several service pages or advanced SEO.|لصفحات متعددة أو تحسين متقدم للبحث.'):T('Une page suffit pour présenter une offre et recevoir des contacts.|One page for your offer and contact form.|صفحة لعرض الخدمة واستقبال الطلبات.')
  $('#advice').textContent=['Starter','Business','Premium'][choice]+' · '+(choice<2?T('dès |from |ابتداء من ')+c.prices[choice]+' DH':T('sur devis|custom quote|حسب الطلب'))+' — '+reason
  all('.plans article').forEach((p,i)=>p.classList.toggle('pick',choice===i))
  return choice
 }
 ;[goal,extent,feature].forEach(x=>x.onchange=suggest)
 suggest()
 apply.onclick=e=>{
  e.preventDefault()
  const i=suggest(),form=$('#lead')
  all('.plan')[i].click()
  form.elements.objective.selectedIndex=goal.selectedIndex===1?1:goal.selectedIndex===2?4:feature.selectedIndex===1?3:0
  form.elements.pages.value=(extent.selectedIndex===1||i===1)?2:1
  all('.features input').forEach((x,k)=>{x.checked=k===0&&goal.selectedIndex===1||k===1&&feature.selectedIndex===1||k===4&&goal.selectedIndex===2||k===7&&feature.selectedIndex===2})
  form.dispatchEvent(new Event('input',{bubbles:true}))
  $('#contact').scrollIntoView()
 }
 const steps=all('.stages button')
 steps.forEach((b,i)=>b.onclick=()=>{
  steps.forEach((x,j)=>x.setAttribute('aria-pressed',j===i))
  $('.drawing').dataset.phase=i
  $('.drawing .done').hidden=i!==3
 })
 const deck=$('.deck')
 all('.deck article img').forEach(x=>{x.onclick=()=>x.parentElement.querySelector('a').click()})
}
all('.getGuide').forEach(button=>button.onclick=()=>{
 const content=T('WEBORA • Checklist avant publication|WEBORA • Prelaunch checklist|ويبورا • قائمة قبل الإطلاق')+'\n\n'+[
 'Définir une action à accomplir par le visiteur.|Choose one visitor action.|حدد هدف الزائر.',
 'Confirmer le prix, les livrables et les renouvellements.|Confirm prices, deliverables and renewals.|أكد الثمن والمخرجات والتجديدات.',
 'Valider les droits des images et les textes.|Check image rights and copy.|تحقق من حقوق الصور والنصوص.',
 'Vérifier le nom du propriétaire du domaine et les accès.|Verify domain ownership and access.|تحقق من ملكية النطاق والصلاحيات.',
 'Tester téléphone, clavier, tablette et lecture en arabe.|Test phone, keyboard, tablet and RTL.|اختبر الهاتف واللوحة والاتجاه العربي.',
 'Ouvrir les liens WhatsApp, téléphone et itinéraire.|Test WhatsApp, call and map links.|جرب الاتصال والروابط والخريطة.',
 'Envoyer une demande de test et confirmer sa réception dans le CRM.|Test submission and CRM receipt.|جرب وصول الطلب إلى النظام.',
 'Simuler une erreur et vérifier le message de reprise.|Check recovery after a failed submission.|اختبر رسالة الخطأ وإعادة المحاولة.',
 'Vérifier le consentement et la politique de confidentialité.|Check consent and privacy information.|تحقق من الموافقة وسياسة الخصوصية.',
 'Contrôler HTTPS, les redirections et la page 404.|Check HTTPS, redirects and 404.|تحقق من الأمان والتحويلات.',
 'Contrôler les titres, les langues, le sitemap et les pages indexables.|Check titles, languages, sitemap and indexing.|تحقق من العناوين واللغات والفهرسة.',
 'Tester les sauvegardes et désigner le contact de maintenance.|Test backups and assign a support contact.|اختبر النسخ الاحتياطية وحدد مسؤول الصيانة.'
 ].map((s,i)=>'[ ] '+(i+1)+' — '+T(s)).join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}));a.download='Webora-Checklist-'+lang+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
})
