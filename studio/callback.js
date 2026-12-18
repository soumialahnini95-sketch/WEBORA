const dialog=$('#callback'),callForm=$('#callbackForm'),result=$('#callResult')
let sending=false,done=false
all('[data-call]').forEach(b=>b.onclick=()=>{
 if(!sending&&!done)result.textContent=c.live?'':T('Aperçu · Aucun appel ne sera déclenché.|Preview · No call will be made.|معاينة فقط، لن يتم الاتصال.')
 dialog.showModal()
})
$('.closeCall').onclick=()=>dialog.close()
callForm.onsubmit=async e=>{
 e.preventDefault()
 if(sending||done||!callForm.reportValidity())return
 const d=new FormData(callForm),name=d.get('first').trim(),phone=d.get('number').replace(/[ .()-]/g,'').replace(/^00/,'+'),slot=d.get('slot')
 if(d.get('website')||!d.get('agree'))return
 if(name.length<2||!(/^(0[5-7]\d{8}|\+212[5-7]\d{8}|\+(?!212)[1-9]\d{7,14})$/.test(phone))){
 result.textContent=T('Vérifiez votre prénom et votre numéro avec indicatif si nécessaire.|Check your name and phone number, including country code if needed.|تحقق من الاسم ورقم الهاتف مع رمز البلد عند الحاجة.');return
 }
 if(!c.live){result.textContent=T('Test réussi. Aucune demande envoyée depuis cet aperçu.|Test passed. No request was sent from this preview.|تم الاختبار دون إرسال الطلب.');return}
 const payload={name,phone,company:'Rappel gratuit',email:null,sector:'À préciser',objective:'Demande de rappel gratuit',budget:'À définir',deadline:slot,description:'Rappel demandé • '+slot+' (Maroc) • '+document.title.slice(0,180),source:'webora-callback-'+lang,consent:true}
 const submit=callForm.querySelector('button')
 sending=submit.disabled=true;result.textContent='…'
 try{
 const response=await fetch(c.api+'/rest/v1/maquette_requests',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(payload)})
 if(!response.ok)throw Error()
 done=true;callForm.reset();callForm.hidden=true
 result.textContent=T('Votre demande de rappel est enregistrée. Créneau souhaité · |Callback requested. Preferred time · |تم تسجيل طلب الاتصال. الوقت المفضل · ')+slot
 track('callback_requested')
 }catch{result.textContent=T('Demande non confirmée. Réessayez ou contactez-nous sur WhatsApp.|Could not confirm. Retry or use WhatsApp.|لم يتأكد التسجيل. حاول مجددا أو تواصل عبر واتساب.')}
 finally{sending=submit.disabled=false}
}
