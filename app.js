const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const clamp=x=>Math.max(0,Math.min(x,1))
const segment=(x,a,b)=>clamp((x-a)/(b-a))
const smooth=x=>x*x*(3-2*x)
const ease=(x,a,b)=>smooth(segment(x,a,b))
const mix=(a,b,x)=>a+(b-a)*x
const phone=matchMedia('(max-width:720px) and (orientation:portrait), (max-width:600px)')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const hero=$('.hero'), portrait=$('.portrait'), posters=$('.posters'), opening=$('.opening')
const spin=$('.spin'),cube=$('.cube'), ticker=$('.marquee'),audience=$('.audience')
const cases=$('.cases'),track=$('.track'),award=$('.award img'),flare=$('.flare')
const route=$('#route'),gold=$('#gold'),journey=$('.journey'),steps=all('.journey li')
const desktopRoute=route.getAttribute('d')
const menu=$('#menu'), toggle=$('.toggle')
function setMenu(open){
 menu.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',open)
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu')
}
toggle.onclick=()=>setMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)})
all('a[href^="#"]').forEach(a=>a.addEventListener('click',event=>{
 event.preventDefault()
 setMenu(false)
 navigate(a.hash)
}))
const formats=[['Reels','Shorts','TikTok'],['YouTube','Podcasts','Interviews'],['Animated type','Logo reveals','Explainers']]
all('.project').forEach((el,i)=>el.insertAdjacentHTML('beforeend','<ul>'+formats[i].map(tag=>'<li>'+tag+'</li>').join('')+'</ul>'))
const reviews=[
 ['What should I send?','Getting started','Share the footage, a short brief and a reference video. Include any logos, fonts or colours you want us to use.'],
 ['Can you edit phone footage?','Footage','Yes. Send the original files at full quality and tell us which moments matter most.'],
 ['How long will it take?','Timing','Timing depends on the amount of footage and animation. We agree on a first cut and delivery date before editing.'],
 ['How is pricing set?','Budget','The quote depends on raw footage length, final runtime, graphics and the number of versions you need.'],
 ['How do revisions work?','Feedback','Send one list of notes with time stamps. We agree on the number of review rounds in your brief.'],
 ['Which files will I get?','Delivery','We export for your chosen platforms. Specify vertical clips, widescreen masters or separate captions in your brief.']
]
let pinned=null
function showReview(active){
 all('.review').forEach(b=>{
  b.classList.toggle('open',b===active)
  b.setAttribute('aria-expanded',b===active)
  b.querySelector('.quote').setAttribute('aria-hidden',b!==active)
 })
}
reviews.forEach(([name,city,quote],i)=>{
 const el=document.createElement('button')
 el.className='review'
 el.setAttribute('aria-label',name)
 el.setAttribute('aria-describedby','quote'+i)
 el.innerHTML='<span class="stars">0'+(i+1)+'</span><span class="quote" id="quote'+i+'"><span>'+quote+'</span></span><span class="folder"><span class="location">'+city+'</span><span class="flag"><b>+</b></span></span><span class="client">'+name+'</span>'
 el.onpointerenter=e=>{if(!playing && e.pointerType==='mouse')showReview(el)}
 el.onpointerleave=e=>{if(!playing && e.pointerType==='mouse')showReview(pinned)}
 el.onclick=()=>{pinned=pinned===el?null:el;showReview(pinned)}
 $('.reviews').append(el)
})
showReview(null)

const modal=$('dialog'),form=$('form'),done=$('.done'),title=$('#dialog-title'),detail=$('.detail')
function present(label,text,booking=false){
 title.textContent=label
 detail.textContent=text
 form.hidden=!booking
 done.hidden=booking
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
all('.book').forEach(b=>b.onclick=()=>{
 const today=new Date()
 form.elements.date.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10)
 present('Start a Project','',true)
})
form.onsubmit=e=>{
 e.preventDefault()
 const v=new FormData(form)
 const date=new Date(v.get('date')+'T12:00').toLocaleDateString('en',{dateStyle:'long'})
 present('Your project brief',[v.get('name').trim(),v.get('email'),v.get('format'),'Target delivery · '+date,'',v.get('idea').trim()].join('\n'))
 $('.save').hidden=false
 $('.save').focus()
}
$('.dismiss').onclick=done.onclick=()=>modal.close()
$('.save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['Motion Studio · Project brief\n\n'+detail.textContent],{type:'text/plain'}))
 a.download='Motion-Studio-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const video=$('dialog video')
$('#watch').onclick=()=>{
 present('Showreel','')
 modal.classList.add('cinema')
 video.hidden=false
 done.hidden=true
 video.play().catch(()=>{})
}
modal.onclose=()=>{
 video.pause()
 if(video.readyState)video.currentTime=0
 video.hidden=true
 modal.classList.remove('cinema')
 $('.save').hidden=true
 form.reset()
}
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
