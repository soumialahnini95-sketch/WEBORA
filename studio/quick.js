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
 const selected=list.findIndex(a=>(a.dataset.route||a.getAttribute('href')).split('/').includes(topic))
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
