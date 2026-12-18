from html import escape

def gallery(group,data,examples,paths,projects,img,link,tr,lang):
    items=[]
    label=tr('Découvrir le service|Explore service|اكتشف الخدمة' if group==0 else 'Lire l’article|Read article|اقرأ المقال')
    for k,(g,title,desc) in data.items():
        if g!=group:continue
        ids,_=examples[k]
        i=paths.index(ids[0])
        names=' · '.join(projects[paths.index(x)] for x in ids)
        visual=f'<img loading="lazy" width="640" height="400" src="{img(i)}" alt=""><small>{names}</small>'
        items.append('<article class="feature">'+link(k,visual+'<h3>'+escape(title)+'</h3><p>'+escape(desc)+'</p><b>'+label+' ↗</b>')+'</article>')
    more=tr('Tous les services|All services|جميع الخدمات' if group==0 else 'Tous les articles|All articles|كل المقالات')
    call=tr('Me faire rappeler gratuitement|Request a free callback|اطلب اتصالا مجانيا')
    return ('<div class="featureGrid">'+''.join(items[:3])+'</div><details class="moreFeatures"><summary>'+more+' ('+str(len(items))+')</summary><div class="featureGrid">'+''.join(items[3:])+'</div></details><button class="btn featureCall" data-call aria-haspopup="dialog">'+call+' ↗</button>')

def related(key,examples,paths,projects,img,link,tr):
    ids,copy=examples[key]
    title=tr('À appliquer à votre projet|Try this on your project|طبّق على مشروعك')
    call=tr('Me faire rappeler gratuitement|Request a free callback|اطلب اتصالا مجانيا')
    block='<aside class="example"><h2>'+title+'</h2><p>'+escape(copy)+'</p>'
    for slug in ids:
        i=paths.index(slug)
        block+=link('projet-'+slug,'<img src="'+img(i)+'" loading="lazy" alt="">'+tr('Voir le projet|View project|شاهد المشروع')+' · '+projects[i]+' ↗','caseLink')
    return block+'<button class="btn featureCall" data-call aria-haspopup="dialog">'+call+' ↗</button></aside>'
