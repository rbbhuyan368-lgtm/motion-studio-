// Hermite interpolation keeps speed continuous between measured positions.
function curve(points) {
 const slopes=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]))
 const speed=points.map((_,i)=>{
  const a=slopes[i-1],b=slopes[i]
  return a*b>0 ? 2*a*b/(a+b) : 0
 })
 return x=>{
  let i=0
  while(i<points.length-2 && x>points[i+1][0])i++
  const [x0,y0]=points[i],[x1,y1]=points[i+1]
  const p=segment(x,x0,x1)
  return mix(y0,y1,smooth(p))+(x1-x0)*p*(1-p)*(speed[i]*(1-p)-speed[i+1]*p)
 }
}
const move=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'
const styles=new WeakMap()
function paint(el,key,value){
 let cache=styles.get(el)
 if(!cache){cache={};styles.set(el,cache)}
 if(cache[key]===value)return
 cache[key]=value
 el.style[key]=value
}
function alpha(el,v){paint(el,'opacity',Math.round(clamp(v)*1000)/1000)}
function reveal(el,p,dy=60){
 const f=playing?clamp(p):Number(p>.115)
 if(!playing && !el.classList.contains('unfold'))el.classList.add('unfold')
 paint(el,'clipPath',f===1?'none':'inset('+(100-120*f)+'% -15% -22%)')
 paint(el,'translate',f===1?'none':'0 '+((1-f)*dy)+'%')
 alpha(el,Math.min(f*3,1))
}
function lines(el){
 const rows=el.innerHTML.split(/<br\s*\/?\s*>/i)
 el.innerHTML=rows.map((s,i)=>'<span class="line" style="--line:'+i+'">'+s+'</span>').join('')
 return [...el.children]
}
lines($('h1'))
const scene=$('.opening .stage'), portal=$('.portal'),symbol=$('.symbol')
const faces=all('.face'),emblem=$('.black img')
const films=all('.topic-film')
let currentFilm=null
function prepareFilm(i){
 const clip=films[i]
 if(clip && clip.preload==='none')clip.preload='metadata'
}
function playTopic(next){
 if(currentFilm===next)return
 if(currentFilm)currentFilm.pause()
 currentFilm=next
 if(next){next.muted=true;next.play().catch(()=>{if(currentFilm===next)currentFilm=null})}
}
const captions=faces.map(el=>[el.querySelector('p'),el.querySelector('h2')])
const noiseLines=lines($('.audience h2')),noiseText=all('.audience strong,.audience p')
const projects=all('.project').map(el=>({el,title:el.querySelector('div'),list:[...el.querySelectorAll('li')],posters:el.querySelector('.stack')}))
const gallery=all('.gallery img'),processSection=$('#process'),processLines=lines($('.heading h2'))
const reviewLines=lines($('#faq h2')),reviewsList=all('.review'),footer=$('footer'),footerLines=lines($('footer h2'))
const labels=steps.map(el=>[el.querySelector('span'),el.querySelector('h3'),el.querySelector('p')])
let height,width,introLength,caseLength,travel,topOfCases,routeLen,journeyTop,journeyHeight
let startX,startY,initialWidth,initialHeight,cardW,cardH,markerOffsets,markerCenter
let footerHeight,endCases,limit,reviewTop,reviewRows,footerTop,tickerTravel,processTop,projectStride
let anchor,playing=false,position=scrollY,goal=position,driver=position,frameId=0,lastStamp=0,mode='idle'
let lastIntro=-1,lastCase=-1,lastBottom=-1
const visibleVideo=new URLSearchParams(location.search).get('preview')==='1'||document.documentElement.hasAttribute('data-preview')
const canvas=$('.audience canvas'),ctx=canvas.getContext('2d',{alpha:false})
let strips=[],loading=false,lastCell=-1,cell=0
function loadSequence(){
 if(loading||reduce.matches)return
 loading=true
 const source=[...$('#reel').content.querySelectorAll('img')]
 const pending=source.map(el=>{
  const img=new Image()
  img.decoding='async'
  img.src=el.getAttribute('src')
  return img
 })
 Promise.all(pending.map(im=>im.decode())).then(()=>{
  strips=pending
  drawCrowd(cell)
  audience.classList.add('ready')
 }).catch(()=>{loading=false})
}
function drawCrowd(at){
 cell=at
 if(!strips.length||Math.abs(at-lastCell)<.002)return
 lastCell=at
 const i=Math.floor(at)
 function layer(k,a){
  ctx.globalAlpha=a
  ctx.drawImage(strips[k>>3],(k%2)*1088,((k>>1)%4)*552,1088,552,0,0,1088,552)
 }
 layer(i,1)
 if(i<31 && at>i)layer(i+1,at-i)
}
const exitHero=curve([[2.96,0],[3.16,.25],[3.48,.48],[3.67,.68],[3.84,.82],[4.08,1.04]])
const reduction=curve([[2.96,0],[3.16,.035],[3.34,.18],[3.48,.49],[3.68,.86],[3.84,.97],[4.05,1]])
const portraitDown=curve([[2.96,0],[3.16,.046],[3.33,.18],[3.48,.42],[3.67,.82],[3.85,.97],[4.05,1]])
const cardRise=curve([[3.86,1.15],[4.02,.91],[4.18,.79],[4.32,.715],[4.48,.65],[4.61,.26],[4.73,0]])
const posterShift=curve([[2.96,0],[3.17,.56],[3.49,.88],[3.91,1]])
const sweep=curve([[3.39,0],[3.58,.37],[3.82,.67],[4.17,1]])
const messageX=curve([[3.37,0],[3.92,.10],[4.27,.205],[4.85,.30],[5.42,.43],[5.82,.55],[6.28,.72],[6.8,.85],[7.56,1]])
const turn=curve([[4.73,0],[4.95,3],[5.08,44],[5.24,82],[5.43,89],[5.66,91],[5.79,96],[5.96,122],[6.12,165],[6.27,178],[6.43,182],[6.59,196],[6.74,246],[6.91,266],[7.09,270]])
const crowdPose=curve([[7.8,0],[8.21,2],[8.49,8],[8.86,15],[9.16,20],[9.51,25],[9.76,29],[10.29,31]])
const expandX=curve([[7.18,0],[7.38,.042],[7.52,.106],[7.69,.38],[7.86,1]])
const expandY=curve([[7.18,0],[7.41,.12],[7.56,.30],[7.71,.64],[7.86,1]])
function introScene(t){
 if(t===lastIntro)return
 lastIntro=t
 const leave=exitHero(t),shrink=reduction(t),drift=posterShift(t)
 const y=-leave*height
 paint(hero,'transform',move(0,y))
 if(hero.inert!==(leave>.985))hero.inert=leave>.985
 hero.style.setProperty('--shade',1-ease(leave,0,.28))
 paint(posters,'transform',move(width*.09*drift,y))
 paint(posters.firstElementChild,'animationPlayState',leave>.98?'paused':'running')
 alpha(posters,1-ease(leave,.73,.98))
 const cardY=height*.5-cardH*.5
 const photoH=cardW*.92
 const reserve=Math.max(0,height-cardY-cardH)*1.17
 const cardLift=cardRise(t)*reserve
 const centerX=width*.5+cardW*.01
 const base=cardY+cardH-photoH
 const pictureY=mix(startY,base+reserve,portraitDown(t))
 const py=mix(Math.max(pictureY,height-mix(initialHeight,photoH,shrink)),base+cardLift,ease(t,3.985,4.19))
 const sx=mix(1,cardW*.92/initialWidth,shrink)
 const sy=mix(1,photoH/initialHeight,shrink)
 // One continuous portrait shrinks into the right edge of the first film.
 const merge=ease(t,3.84,4.08)
 const scale=1-.98*merge
 const targetY=cardY+cardLift+cardH*.61
 const mergeY=mix(py,targetY,merge)
 paint(portrait,'transform',move((centerX-startX)*shrink+cardW*.32*merge,mergeY-startY)+' scale('+sx*scale+','+sy*scale+')')
 alpha(portrait,1-ease(t,3.9,4.08))
 paint(portrait,'visibility',t<4.08?'visible':'hidden')
 paint(ticker,'transform',move(-tickerTravel*messageX(t),height*.68*(1-sweep(t))))
 alpha(ticker,1-ease(t,7.03,7.55))
 const angle=turn(t)
 playTopic(t<3.84||angle>=225?null:films[Math.round(angle/90)])

 const spread=ease(t,4.76,5.11)*(1-ease(t,6.8,7.12))
 const depth=cardW*(.5+.112*spread)
 spin.style.setProperty('--depth',depth+'px')
 paint(spin,'transform',move(0,cardLift))
 paint(cube,'transform','translateZ('+(-depth)+'px) rotateY('+(-angle)+'deg) scaleY('+(1-.098*spread)+')')
 // The card grows up around the bust. Its typography comes in after the turn.
 const mask=100*(1-ease(t,3.849,4.236))
 paint(spin,'clipPath',mask>0?'inset('+mask+'% -50% -30% round 10px)':'none')
 // Hand off to one flat panel once the cube settles.
 const expanded=t>=7.18
 paint(spin,'visibility',expanded?'hidden':'visible')
 alpha(spin,ease(t,3.85,4.1))
 captions.forEach(([p,h],i)=>{
  const onset=[4.045,5.29,6.07,6.62][i]
  const show=ease(t,onset,onset+.213)
  // Cull tangent and rear planes before they bleed through rounded corners.
  const facing=Math.cos((angle-i*90)*Math.PI/180)
  const front=ease(facing,.005,.18)
  const visible=!expanded && facing>.005
  paint(faces[i],'visibility',visible?'visible':'hidden')
  alpha(faces[i],front)
  if(!visible)return
  if(i<3)alpha(films[i],front)
  reveal(p,show,68)
  reveal(h,ease(t,onset+.07,onset+.305),54)
  if(i===3){
   const vanish=1-ease(t,6.955,7.175)
   alpha(p,show*vanish)
   alpha(h,show*vanish)
  }else if(front<1){alpha(p,front*show);alpha(h,front*show)}
 })
 const sheet=expandX(t)
 const sxSheet=1+(width/cardW*1.021-1)*sheet
 const sySheet=1+(height/cardH*1.03-1)*expandY(t)
 paint(portal,'transform','scale('+sxSheet+','+sySheet+')')
 alpha(portal,expanded?1:0)
 paint(portal,'zIndex','0')
 const inCrowd=ease(t,7.78,8.065)
 alpha(emblem,t<7.10?ease(t,6.53,6.75):0)
 alpha(symbol,t>=7.10?1-inCrowd:0)
 paint(symbol,'transform',move(0,(.5*height-.14*cardH+.16*cardW-.4565*height)*(1-ease(t,7.13,7.81)))+' scale('+(1-.25*ease(t,7.18,7.83))+')')
 alpha(audience,inCrowd)
 paint(audience,'visibility',inCrowd?'visible':'hidden')
 if(t>4.2)prepareFilm(1)
 if(t>5)prepareFilm(2)
 if(t>5.6)loadSequence()
 if(inCrowd)drawCrowd(crowdPose(t))
 noiseLines.forEach((el,i)=>reveal(el,ease(t,7.91+i*.29,8.62+i*.24),65))
 noiseText.forEach((el,i)=>reveal(el,ease(t,8.23+i*.085,8.65+i*.125),76))
}

const dolly=curve([[11.46,0],[11.72,.135],[12.04,.52],[12.29,.77],[12.57,1.03],[12.92,1.535],[13.27,1.92],[13.61,2.18],[13.87,2.49],[14.25,2.97],[14.5,3.29],[14.91,3.75],[15.33,4.20],[15.78,4.78],[16.05,5]])
const prizeScale=curve([[15.81,1],[16.17,1.06],[16.56,1.113],[16.92,1.135],[17.17,1.47],[17.38,1.89],[17.58,2.88],[17.82,4.15],[18.05,5.65]])
function caseScene(t){
 if(t===lastCase)return
 lastCase=t
 const units=dolly(t)
 const split=2.45
 const offset=units<split?units*projectStride:mix(split*projectStride,travel,segment(units,split,5))
 paint(track,'transform',move(-offset,0))
 projects.forEach(({title,list,posters},i)=>{
  const show=ease(t,10.8+.039*i,11.23+.039*i)
  reveal(title,show,55)
  list.forEach((li,j)=>reveal(li,ease(t,10.88+.05*j,11.23+.05*j),65))
  paint(posters,'transform',move(0,(1-show)*height*.14))
 })
 const rise=segment(t,13.2,16.1)
 gallery.forEach((el,i)=>{
  const d=[.15,.24,.13,.115,.13,.17][i]
  paint(el,'transform',move(width*(.5-rise)*[.185,.16,.033,0,.053,.24][i],(d*(.52-rise)+[.017,.035,.005,-.008,.035,.106][i])*height))
 })
 const zoom=prizeScale(t)
 paint(award,'transform',move(width*.019*ease(t,15.88,17.8),0)+' scale('+zoom+')')
 alpha(flare,ease(t,17.42,17.99))
}
function bottomScene(scroll){
 if(scroll===lastBottom)return
 lastBottom=scroll
 const intro=segment(scroll,endCases,endCases+height*.255)
 alpha(processSection, intro)
 const shown=ease(intro,0,.33)
 processLines.forEach((el,i)=>reveal(el,ease(shown,.005+i*.1,.8+i*.2),56))
 const distance=routeAt(scroll)
 paint(gold,'strokeDashoffset',routeLen-distance)
 labels.forEach(([badge,h,p],i)=>{
  const inView=ease(scroll+height,journeyTop+markerCenter[i]+20,journeyTop+markerCenter[i]+height*.28)
  const revealDistance=Math.max(distance,markerOffsets[i]+380*inView-190)
  const amt=ease(revealDistance,markerOffsets[i]-90,markerOffsets[i]+20)
  alpha(badge,.46+.54*amt)
  paint(badge,'scale',.72+.28*amt)
  reveal(h,ease(revealDistance,markerOffsets[i]-34,markerOffsets[i]+108),56)
  reveal(p,ease(revealDistance,markerOffsets[i]+5,markerOffsets[i]+185),30)
 })
 const heading=scroll+height-reviewTop
 reviewLines.forEach((el,i)=>reveal(el,ease(heading,height*(.035+.06*i),height*(.31+.06*i)),68))
 reviewsList.forEach((el,i)=>{
  const t=scroll+height-reviewRows[i]-(phone.matches?0:i%2*height*.038)
  const v=ease(t,-height*.045,height*.19)
  alpha(el,v)
  paint(el,'transform',move(0,(1-v)*height*.105))
 })
 const footerProgress=(scroll+height-footerTop)/footerHeight
 footerLines.forEach((el,i)=>reveal(el,ease(footerProgress,.08+.08*i,.48+.07*i),54))
}
const profilePanel=$('.pallab')
const profileItems=all('.pallab > div').flatMap((column,side)=>
 [...column.querySelectorAll(':scope > :not(ul), :scope > ul > li')].map((el,row)=>({el,direction:side?1:-1,start:.10+row*.023+side*.02})))
function animateProfileText(phase){
 for(const {el,direction,start} of profileItems){
  const progress=reduce.matches?1:ease(phase,start,start+.14)
  alpha(el,progress)
  paint(el,'transform',move(direction*Math.min(width*.05,70)*(1-progress),18*(1-progress)))
 }
}
let profileStart,profileSpan,profileSettled=false
function draw(scroll){
 if(scroll>=topOfCases+height)playTopic(null)
 const originalLength=introLength-profileSpan
 const entry=profileStart-originalLength*.39/7.5
 const exit=profileStart+profileSpan+originalLength*.17/7.5
 const phase=segment(scroll,entry,exit)
 const visible=phase>0&&phase<1
 paint(profilePanel,'visibility',visible?'visible':'hidden')
 if(profilePanel.getAttribute('aria-hidden')!==String(!visible))profilePanel.setAttribute('aria-hidden',String(!visible))
 if(visible){
  prepareFilm(0)
  if(phase<.35||!profileSettled)animateProfileText(phase)
  profileSettled=phase>=.35
  const offset=1-ease(phase,0,.32)-ease(phase,.66,1)
  paint(profilePanel,'transform',reduce.matches?'none':move(0,height*offset))
 }
 // Ease into the original portrait pose, hold it for reading, then resume the timeline.
 if(scroll<topOfCases+height){
  const t=visible?3.42+.31*ease(phase,0,.32)+.25*ease(phase,.66,1):
   mix(2.96,10.46,clamp((scroll-(scroll>=exit?profileSpan:0))/originalLength))
  introScene(t)
 }
 if(scroll>=introLength-height*.12&&scroll<endCases+height){
  caseScene(scroll<topOfCases?10.46+segment(scroll,introLength,topOfCases):mix(11.46,18,segment(scroll,topOfCases,endCases)))
 }
 if(scroll>endCases-height || lastBottom===-1 || lastBottom>endCases)bottomScene(scroll)
}
let routeAt
let markerCacheKey=''
function measure(){
 height=scene.clientHeight;width=scene.clientWidth
 introLength=opening.offsetHeight-height
 profileSpan=2*height
 profileStart=(introLength-profileSpan)*(3.81-2.96)/7.5
 caseLength=cases.offsetHeight-height
 topOfCases=cases.offsetTop
 endCases=topOfCases+caseLength
 const at=el=>el.getBoundingClientRect().top+scrollY
 processTop=at(processSection)
 startX=portrait.offsetLeft
 startY=portrait.offsetTop
 initialWidth=portrait.offsetWidth
 initialHeight=portrait.offsetHeight
 cardW=spin.offsetWidth
 cardH=spin.offsetHeight
 travel=$('.award').offsetLeft
 projectStride=projects[1].el.offsetLeft
 tickerTravel=Math.max(0,ticker.offsetWidth-width*.78)
 const key=[phone.matches,journey.clientHeight,...steps.map(li=>li.offsetTop)].join(':')
 if(markerCacheKey!==key){
  markerCacheKey=key
  route.setAttribute('d',phone.matches?'M629 0V1540':desktopRoute)
  routeLen=route.getTotalLength()
  gold.style.strokeDasharray=routeLen
  journeyHeight=journey.clientHeight
  markerCenter=steps.map(li=>li.offsetTop)
  markerOffsets=markerCenter.map((y,i)=>{
   if(phone.matches)return routeLen*y/journeyHeight
   let best=Infinity,offset=0
   for(let j=0;j<routeLen;j+=6){
    const p=route.getPointAtLength(j)
    const d=Math.hypot(p.y-y/journeyHeight*1540,p.x-(phone.matches?629:[399,570,818,733][i]))
    if(d<best){best=d;offset=j}
   }
   return offset
  })
 }
 journeyTop=at(journey)
 // Follow the actual path length, including the loop between Build and Plan.
 const lead=height*.47
 routeAt=curve([[journeyTop-lead,0],...markerCenter.map((y,i)=>[journeyTop+y-lead,markerOffsets[i]]),[journeyTop+journeyHeight-lead,routeLen]])
 reviewTop=at($('#faq h2'))
 reviewRows=reviewsList.map(el=>el.offsetTop)
 footerTop=at(footer)
 footerHeight=Math.min(height,footer.offsetHeight)
 limit=Math.max(0,document.documentElement.scrollHeight-innerHeight)
 lastIntro=lastCase=lastBottom=-1
 if(mode==='idle')written=goal=driver=position=scrollY
 buildTour()
 draw(position)
}

// Wheel deltas feed a two-stage low-pass filter. Both time constants are in
// seconds, so a 120 Hz screen follows the same motion as a 60 Hz screen.
let written=scrollY,fast=.042,coast=.143
const bounded=n=>Math.max(0,Math.min(limit,n))
function schedule(){
 if(!frameId)frameId=requestAnimationFrame(tick)
}
function commit(y){
 position=bounded(y)
 window.scrollTo({top:position,behavior:'instant'})
 written=scrollY
 draw(position)
}
function stop(){
 if(playing){
  lastIntro=lastCase=lastBottom=-1
  playing=false
  showReview(pinned)
  $('footer .pill').classList.remove('demo-hover')
 }
 mode='idle'
 lastStamp=0
 position=goal=driver=written=scrollY
 draw(position)
}
function tick(now){
 frameId=0
 if(mode==='idle')return
 const dt=lastStamp?Math.min(.052,Math.max(.001,(now-lastStamp)/1000)):1/60
 lastStamp=now
 if(mode==='tour'){
  playFrame(now)
  return
 }
 if(mode==='link'){
  const p=segment(now,anchor.start,anchor.start+anchor.duration)
  commit(mix(anchor.from,anchor.to,p*p*p*(10+p*(-15+6*p))))
  if(p>=1){stop();return}
 }else{
  const a=Math.exp(-dt/fast),b=Math.exp(-dt/coast)
  const next=goal+(position-goal)*b+(driver-goal)*fast/(fast-coast)*(a-b)
  driver=goal+(driver-goal)*a
  if(Math.abs(next-goal)<.28 && Math.abs(driver-goal)<.05){commit(goal);stop();return}
  commit(next)
 }
 schedule()
}
function impulse(delta,precise=false){
 if(mode!=='wheel')stop()
 if(delta*(goal-position)<0){
  goal=position
  driver=position
 }
 fast=precise ? .021 : .042
 coast=precise ? .082 : .143
 goal=bounded(goal+delta)
 mode='wheel'
 schedule()
}
function navigate(hash){
 stop()
 const y=hash==='#about'?profileStart+profileSpan*.5:hash==='#process'?processTop:hash==='#faq'?reviewTop:$(hash).offsetTop
 if(reduce.matches){commit(y);return}
 mode='link'
 anchor={from:position,to:bounded(y),start:performance.now(),duration:Math.min(1820,590+Math.sqrt(Math.abs(position-y)/height)*313)}
 schedule()
}
addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||modal.open||e.defaultPrevented||!e.cancelable||reduce.matches)return
 const dx=e.deltaX,dy=e.deltaY
 const horizontal=Math.abs(dx)>Math.abs(dy)
 if(horizontal && !(position>=topOfCases-2 && position<endCases))return
 const units=e.deltaMode===1?19:e.deltaMode===2?height*.88:1
 const delta=(horizontal?dx:dy)*units
 if(!delta)return
 e.preventDefault()
 impulse(delta,units===1 && Math.abs(delta)<48)
},{passive:false})
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||modal.open||reduce.matches)return
 if(playing)stop()
 if(e.target.closest('input,textarea,select,[contenteditable]') || (e.key===' '&&e.target.closest('button')))return
 const amount={ArrowDown:70,ArrowUp:-70,PageDown:height*.88,PageUp:-height*.88,' ':height*(e.shiftKey?-.88:.88)}[e.key]
 if(amount){e.preventDefault();impulse(amount)}
 if(e.key==='Home'||e.key==='End'){
  e.preventDefault()
  stop()
  mode='link'
  anchor={from:position,to:e.key==='Home'?0:limit,start:performance.now(),duration:1180}
  schedule()
 }
})
// Keep browser-native finger scrolling and respond to browser history,
// accessibility navigation and external changes of scroll position.
addEventListener('scroll',()=>{
 const y=scrollY
 if(Math.abs(y-written)<.6 && Math.abs(y-position)<.6)return
 if(mode!=='idle'){stop();return}
 written=position=driver=goal=y
 draw(y)
},{passive:true})
addEventListener('touchstart',stop,{passive:true})
addEventListener('pointerdown',()=>{if(mode!=='idle')stop()},{passive:true})
reduce.addEventListener('change',stop)
let tour,tourStart,hovered=-1
function buildTour(){
 const y0=journeyTop,marker=i=>y0+markerCenter[i],firstReview=reviewRows[0]
 const atReviews=firstReview-height*.09
 const rowLast=reviewRows[reviewsList.length-1]
 const firstCase=introLength+height
 // Re-create the recording's scroll cadence using live section positions.
 tour=curve([[0,0],[2.96,0],[3.15,introLength*.0253],[4.7,introLength*.232],[7.86,introLength*.65333],
 [10.46,introLength],[11.46,firstCase],[16.1,firstCase+.70948*caseLength],[18,endCases],
 [18.27,endCases+height*.055],[18.54,endCases+height*.117],
 [18.92,marker(0)-height*.49],[19.26,marker(0)-height*.44],[19.54,marker(0)-height*.14],
 [19.84,marker(1)-height*.4],[20.25,marker(2)-height*.42],[20.54,marker(2)-height*.27],
 [20.94,marker(3)-height*.31],[21.43,marker(3)-height*.24],[21.8,reviewTop-height*.25],
 [22.22,firstReview-height*.17],[22.54,atReviews],[23.63,atReviews],
 [24.15,phone.matches?reviewRows[2]-height*.17:atReviews],
 [25.22,phone.matches?reviewRows[3]-height*.20:atReviews],
 [25.93,phone.matches?rowLast-height*.56:atReviews],
 [26.39,footerTop-height*.60],[26.72,limit-height*.064],[27.25,limit],[30.5,limit]])
}
function playFrame(now){
 const t=Math.max(0,now-tourStart)/1000
 commit(tour(t))
 const item=t<21.68?-1:t<23.06?0:t<23.9?1:t<24.56?2:t<25.65?3:t<26.26?2:t<26.59?4:-1
 if(item!==hovered){hovered=item;showReview(reviewsList[item])}
 $('footer .pill').classList.toggle('demo-hover',t>29.05)
 if(t>=30.5){stop();return}
 schedule()
}
let measureId=0
function resized(){
 if(measureId)return
 measureId=requestAnimationFrame(()=>{measureId=0;measure()})
}
addEventListener('resize',()=>{
 if(scene.clientWidth!==width||scene.clientHeight!==height)resized()
})
addEventListener('pageshow',event=>{if(event.persisted)resized()})
document.fonts.ready.then(resized)
measure()
if(visibleVideo&&!reduce.matches){
 history.scrollRestoration='manual'
 playing=true
 mode='tour'
 tourStart=performance.now()+500
 commit(0)
 schedule()
}

// Stop compositing the intro as soon as it has faded or a visitor starts scrolling.
const introLayer=$('.intro')
function finishIntro(){
 introLayer.hidden=true
 introLayer.style.display='none'
 removeEventListener('scroll',skipIntro)
}
function skipIntro(){
 if(scrollY>8&&!playing){
  document.querySelectorAll('.hero *, .belt').forEach(el=>{
   for(const a of el.getAnimations())if(a.effect.getTiming().iterations!==Infinity)a.finish()
  })
  finishIntro()
 }
}
introLayer.addEventListener('animationend',e=>{if(e.animationName==='leave-intro')finishIntro()})
if(!reduce.matches)addEventListener('scroll',skipIntro,{passive:true})
