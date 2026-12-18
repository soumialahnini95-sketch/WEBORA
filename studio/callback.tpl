<button class="callChip" data-call aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-5 1Q6 17 3 7 2 3 5 3Z"/></svg>{Rappel gratuit|Free callback|اتصال مجاني}</button>
<dialog id="callback" aria-labelledby="callTitle"><button type="button" class="closeCall" aria-label="{Fermer|Close|إغلاق}">×</button>
<small>WEBORA AGENCY</small><h2 id="callTitle">{On vous rappelle ?|Shall we call you?|هل نتصل بك؟}</h2>
<p>{Laissez votre numéro et choisissez le moment qui vous convient. Le rappel est gratuit et sans engagement.|Leave your phone number and choose a convenient time. Free of charge, with no obligation.|اترك رقمك واختر الوقت المناسب. الاتصال مجاني وبدون التزام.}</p>
<form id="callbackForm">
<label>{Prénom|First name|الاسم}<input name="first" required autocomplete="given-name" minlength="2" maxlength="100"></label>
<label>{Téléphone|Phone|الهاتف}<input name="number" type="tel" dir="ltr" required autocomplete="tel" placeholder="06 12 34 56 78" maxlength="24"></label>
<label>{Créneau souhaité · heure du Maroc|Preferred time · Morocco time|الوقت المفضل بتوقيت المغرب}<select name="slot"><option>{Dès que possible|As soon as possible|في أقرب وقت}</option><option>09:00 – 12:00</option><option>12:00 – 15:00</option><option>15:00 – 18:00</option><option>18:00 – 20:00</option></select></label>
<input hidden name="website" autocomplete="off"><label class="agree"><input type="checkbox" required name="agree"> {J’accepte que Webora utilise ce numéro pour me rappeler au sujet de mon projet.|I agree to Webora calling me about my project.|أوافق على أن تتصل بي ويبورا بخصوص مشروعي.}</label>
<button class="btn" type="submit">{Me faire rappeler gratuitement|Request a free callback|اطلب اتصالا مجانيا}</button></form>
<p role="status" id="callResult"></p></dialog>
