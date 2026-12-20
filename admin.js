const $=s=>document.querySelector(s)
let cfg,token,rows=[]
function download(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function request(path,method='GET',body){
 let r=await fetch(cfg.api+path,{method,headers:{apikey:cfg.key,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',Prefer:path.includes('webora_suivi')?'resolution=merge-duplicates,return=representation':'return=representation'},body:JSON.stringify(body)})
 if(!r.ok)throw Error('Accès refusé ou service indisponible')
 return r.status===204?null:r.json()
}
function render(){
 $('#records').replaceChildren()
 $('#stats').textContent=rows.length+' demandes · '+rows.filter(r=>(r.etape||r.status)==='Client signé'||r.etape==='Client confirmé').length+' clients signés'
 for(let r of rows){
 let el=document.createElement('details'),title=document.createElement('summary'),p=document.createElement('p'),select=document.createElement('select')
 title.textContent=[r.company,r.name,r.etape||r.status].join(' · ')
 p.textContent=[r.phone,r.email,r.description,r.budget,r.deadline,r.source,r.created_at].join(' / ')
 for(let v of ['Nouveau','Contacté','Maquette en préparation','Maquette envoyée','Client signé','Perdu'])select.add(new Option(v,v,false,r.status===v))
 select.onchange=async()=>{try{let saved=await request('/rest/v1/maquette_requests?id=eq.'+encodeURIComponent(r.id),'PATCH',{status:select.value});if(!saved?.length)throw Error();r.status=saved[0].status;render()}catch{select.value=r.status;$('#message').textContent='Mise à jour non confirmée.'}}
 el.append(title,p,select)
 if(cfg.extendedCRM){
 let stage=document.createElement('select'),amount=document.createElement('input'),note=document.createElement('textarea'),save=document.createElement('button')
 for(let v of ['Nouveau','À contacter','Contacté','Maquette en préparation','Maquette envoyée','Devis envoyé','En négociation','Client confirmé','Perdu'])stage.add(new Option(v,v,false,v===(r.etape||(r.status==='Client signé'?'Client confirmé':r.status))))
 amount.type='number';amount.min=0;amount.step='.01';amount.placeholder='Montant du devis (DH)';amount.value=r.montant??''
 note.maxLength=1500;note.placeholder='Note interne';note.value=r.note||''
 save.textContent='Enregistrer le suivi'
 save.onclick=async()=>{if(!amount.reportValidity())return;save.disabled=true
 try{const [record]=await request('/rest/v1/webora_suivi?on_conflict=request_id','POST',{request_id:r.id,etape:stage.value,montant:amount.value===''?null:Number(amount.value),note:note.value,modification:new Date().toISOString()})
 if(!record)throw Error();Object.assign(r,record);render()}catch{save.disabled=false;save.textContent='Échec. Réessayer'}}
 el.append('Suivi commercial indépendant du statut CRM',stage,amount,note,save)
 }
 $('#records').append(el)
 }
}
$('#login').onsubmit=async e=>{
 e.preventDefault();if(!cfg?.live)return
 try{
 let auth=await request('/auth/v1/token?grant_type=password','POST',Object.fromEntries(new FormData(e.target)));token=auth.access_token;e.target.reset()
 if(await request('/rest/v1/rpc/current_crm_role','POST',{})!=='admin')throw Error()
 rows=await request('/rest/v1/maquette_requests?select=*&order=created_at.desc&limit=1000')
 if(cfg.extendedCRM){const info=await request('/rest/v1/webora_suivi?select=*&order=modification.desc&limit=1000');rows=rows.map(r=>({...r,...info.find(x=>x.request_id===r.id)}))}
 $('#login').hidden=true;$('#panel').hidden=false;$('#message').textContent='Les 1 000 dernières demandes au maximum.';render()
 }catch{token=null;$('#message').textContent='Accès administrateur non confirmé.'}
}
$('#logout').onclick=async()=>{try{await request('/auth/v1/logout','POST')}finally{location.reload()}}
$('#export').onclick=()=>{if(!rows.length)return;let keys=Object.keys(rows[0]);download('Demandes.csv','\ufeff'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(line=>line.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'))}
async function init(){
 cfg=await (await fetch('settings.json')).json()
 if(!cfg.live){$('#login').hidden=true;$('#message').textContent='Aperçu indépendant. Connexion aux prospects désactivée.'}
 const pages=await (await fetch('pages.json')).json()
 let items={...pages,...cfg.overrides}
 for(let k of Object.keys(items))$('#page').add(new Option(k,k))
 $('#page').onchange=()=>{[$('#title').value,$('#desc').value]=items[$('#page').value]}
 $('#page').onchange()
 $('#save').onclick=()=>{cfg.overrides[$('#page').value]=items[$('#page').value]=[$('#title').value,$('#desc').value];$('#save').textContent='Modification gardée ✓'}
 const f=$('#prices');[f.elements[0].value,f.elements[1].value]=cfg.prices;$('#extras').value=JSON.stringify(cfg.extras)
 f.onsubmit=e=>{e.preventDefault();try{const extras=JSON.parse($('#extras').value);if(!extras||Array.isArray(extras)||typeof extras!=='object'||Object.values(extras).some(x=>!Number.isFinite(x)||x<0))throw Error();cfg.extras=extras;cfg.prices=[+f.elements[0].value,+f.elements[1].value,null];$('#save').click();download('settings.json',JSON.stringify(cfg,null,2))}catch{alert('Vérifiez les suppléments.')}}
}
init().catch(()=>$('#message').textContent='Ouvrir depuis un serveur HTTP local. Voir le guide.')
