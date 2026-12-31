const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], num=i=>String(i+1).padStart(2,'0')
const legacyStyle=estilos.find(s=>s.id===new URLSearchParams(location.search).get('estilo'))
const groups=['Del canto a la orquesta','Del escenario a la calle','La banda eléctrica','Pistas de baile']
const pairs=[[0,1,'Voces a capela','¿Entran juntas o se persiguen?'],[2,3,'Melodía y bajo','¿Se encadenan dibujos o se equilibran dos frases?'],[6,7,'División desigual del pulso','¿Se turnan dos frases o camina el bajo sin parar?'],[9,11,'Caja en dos y cuatro','¿Se balancean las parejas de notas o se dobla un riff?'],[13,15,'Cuatro golpes por vuelta','¿Salta el bajo o se añade una capa de acordes?']]
// El índice de la pista coincide siempre con su fila y con el canal de render().
const names=[
 ['Voz 1','Voz 2','Voz 3'], ['Voz alta','Voz media','Voz grave'],
 ['Bajo','Melodía','Adorno'], ['Melodía','Arpegio','Bajo'],
 ['Arpegio','Melodía','Voz media'], ['Pulso','Palmas','Remate'],
 ['Bajo','Llamada','Respuesta'], ['Bajo','Plato','Acentos'],
 ['Surdo','Pulso fino','Anticipo'], ['Bajo','Caja','Piano'],
 ['Caja','Solista','Coro'], ['Guitarra','Bajo','Batería'],
 ['Guitarra','Bajo','Bombo'], ['Bombo','Bajo','Charles'],
 ['Bombo','Caja','Fraseo'], ['Bombo','Charles','Acordes']
]
// Registro o función tímbrica predominante. El mismo orden rige dibujo, texto y audio.
const orders=[
 [0,1,2],[0,1,2],[2,1,0],[0,1,2],[1,2,0],[0,1,2],
 [1,2,0],[1,2,0],[1,2,0],[2,1,0],[1,0,2],[0,2,1],
 [0,1,2],[2,1,0],[2,1,0],[1,2,0]
]
for(const s of estilos){
 const sort=values=>orders[s.i].map(i=>values[i])
 names[s.i]=sort(names[s.i])
 s.keys=sort(s.keys)
 s.tracks=sort(s.tracks)
}
function graph(s,solo=-1){
 let rows=s.tracks.map((t,r)=>{
 if(solo>=0&&solo!==r)return ''
 const points=[...t].flatMap((c,j)=>c==='.'?[]:[[6+180*j/t.length, r*28+24-(Number(c)||({k:2,s:5,x:7}[c]))*2.3]])
 const ink=solo<0?'currentColor':'var(--accent)'
 const y=r*28
 return '<g data-row="'+r+'" stroke="'+ink+'"><path d="M6 '+(y+16)+'H186" opacity=".24"/>'+
 (/[1-8]/.test(t)?'<polyline fill="none" points="'+points.join(' ')+'"/>':'')+
 points.map(([x,v])=>'<circle cx="'+x+'" cy="'+v+'" fill="'+ink+'" r="2.4"/>').join('')+
 '<line x1="6" x2="6" y1="'+y+'" y2="'+(y+28)+'" stroke="var(--accent)" stroke-width="1.5" visibility="hidden"/></g>'
 })
 let view=solo<0?'0 0 192 84':'0 '+(solo*28-3)+' 192 34'
 return '<svg viewBox="'+view+'" aria-hidden="true">'+rows.join('')+'</svg>'
}
const photo=s=>'<div class="photo" aria-hidden="true"><div style="background-position:'+s.i%4*100/3+'% '+Math.floor(s.i/4)*100/3+'%"></div></div>'
const head=s=>'<div class="split">'+photo(s)+'<header><small>'+num(s.i)+' / 16　 ·　'+s.date+'</small><h2>'+s.title+'</h2><b>'+s.keys.map(k=>k[0]).join(' · ')+'</b><p>'+s.idea+'</p></header></div>'
const details=s=>'<div class="details">'+s.keys.map(([term,text],r)=>'<button data-track="'+s.i+'" data-solo="'+r+'"><small>'+num(r)+' · '+names[s.i][r]+'</small>'+graph(s,r)+'<strong>'+term+'</strong>'+text+'<em>▷ Aislar '+num(r)+'</em></button>').join('')+'</div>'
// Instrumentación habitual, independiente de las pistas sintéticas del ejercicio.
const instrumentNames=['Voz','Coro','Órgano de tubos','Viola da gamba','Clave','Violín','Flauta','Violonchelo','Piano','Trompa','Clarinete','Guitarra española','Palmas','Cajón','Guitarra acústica','Armónica','Contrabajo','Trompeta','Saxofón','Batería','Surdo','Tamborim','Cavaquinho','Pandeiro','Guitarra eléctrica','Bajo eléctrico','Voz amplificada','Órgano eléctrico','Congas','Tocadiscos','Caja de ritmos','Sintetizador']
const instruments=[
 [0,1],[1,3,5,11],[4,5,7,2],[5,7,10,9],[8,5,7,9],[0,11,12,13],
 [0,14,15,8],[17,18,16,19],[20,21,22,23],[24,16,8,19],[26,27,17,19],[24,25,19,8],
 [26,24,25,19],[25,19,31,28],[26,29,30,31],[29,30,31,28]
]
function instrument(index){
 return '<i class="instrument-icon sheet'+Math.floor(index/16)+'" style="--ix:'+index%4*100/3+'%;--iy:'+Math.floor(index%16/4)*100/3+'%" aria-hidden="true"></i>'
}
function instrumentList(s){
 return '<div class="instrument-list"><small>Instrumentos y voces habituales</small><ul>'+instruments[s.i].map(i=>'<li>'+instrument(i)+'<div>'+instrumentNames[i]+'</div></li>').join('')+'</ul></div>'
}
function timeline(s){
 const sheet=Math.floor(s.i/4), row=(s.i%4)*100/3
 // La escena completa adquiere un tono tenue, con acentos más intensos en los motivos musicales.
 return '<div class="sound-progress" style="--row:'+row+'%;--scene:url(escena-'+sheet+'.png?v=8);--light:url(escena-'+sheet+'-luz.png?v=8)" role="progressbar" aria-label="Progreso de la escucha" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0" aria-valuetext="0 de 16 segundos"><div class="sound-scene" aria-hidden="true"></div><div class="sound-light" aria-hidden="true"><div class="sound-wash"></div><div class="sound-accent"></div></div></div>'
}
const playGlyph='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5L19 12 8 19Z" fill="currentColor"/></svg>'
const pauseGlyph='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5H11V19H8ZM14 5H17V19H14Z" fill="currentColor"/></svg>'
function transport(s,compare=false){
 return '<div class="transport"><div class="transport-row"><button type="button" class="play" data-track="'+s.i+'" aria-label="Reproducir '+(compare?s.title:'mezcla')+'">'+playGlyph+'</button>'+timeline(s)+'</div><div class="transport-foot"><output>Mezcla · 0:00 / 0:16</output>'+(!compare?'<button type="button" class="full-mix" hidden>Volver a la mezcla</button>':'')+'</div></div>'
}
const player=s=>'<div class="player"><small>Las tres pistas juntas</small><div class="mix"><div>'+names[s.i].map((n,r)=>'<div data-row="'+r+'">'+num(r)+' · '+n+'</div>').join('')+'</div>'+graph(s)+'</div>'+transport(s)+'</div>'
function destinations([,title,artist]){
 const query=encodeURIComponent((title+' '+artist).replaceAll(' · ',' ').replace('Anónimo','gregoriano').replace('Tradición latina','gregoriano'))
 return {Spotify:'https://open.spotify.com/search/'+query,YouTube:'https://www.youtube.com/results?search_query='+query}
}
function sleeve(s,i){
 if(i===2)return '<i class="art extra" aria-hidden="true" style="background-position:'+s.i%4*100/3+'% '+Math.floor(s.i/4)*100/3+'%"></i>'
 const tile=s.i*2+i
 return '<i class="art" aria-hidden="true" style="background-position:'+tile%8*100/7+'% '+Math.floor(tile/8)*100/3+'%"></i>'
}
// Cada ambiente corresponde al contexto histórico de la ficha.
const rooms={
 gregoriano:0, renacimiento:1, barroco:2, clasicismo:2, romanticismo:3,
 flamenco:3, blues:4, jazz:4, samba:4, 'rock-roll':5, soul:5, rock:6,
 reggae:6, disco:6, 'hip-hop':7, house:7
}
let service='Spotify'
try{if(localStorage.getItem('atlas.music.platform')==='YouTube')service='YouTube'}catch{}
function context(s){
 const items=s.works.map((work,i)=>{
  const [,title,artist]=work
  return '<a class="record" data-style="'+s.i+'" data-work="'+i+'" href="'+destinations(work)[service]+'" target="_blank" rel="noopener noreferrer">'+sleeve(s,i)+'<bdi>'+title+'</bdi><sub>'+artist+'</sub></a>'
 }).join('')
 return '<div class="context">'+instrumentList(s)+'<small>Repertorio · '+s.place+'</small><div class="services" role="group" aria-label="Plataforma de búsqueda">'+['Spotify','YouTube'].map(n=>'<button aria-pressed="'+(service===n)+'">'+n+'</button>').join('')+'</div><div class="wall room'+rooms[s.id]+' layout'+(s.i%4)+(s.works.length===3?' trio':'')+'">'+items+'</div></div>'
}
function setPlatform(name){
 service=name
 try{localStorage.setItem('atlas.music.platform',name)}catch{}
 all('.services button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===service)))
 all('.record').forEach(a=>{
 const w=estilos[a.dataset.style].works[a.dataset.work]
 a.href=destinations(w)[service]
 a.setAttribute('aria-label','Buscar '+w[1]+' de '+w[2]+' en '+service+' (nueva pestaña)')
 })
}
function card(s){
 return '<article id="'+s.id+'" class="'+(s.i%2?'dark':'')+'">'+head(s)+details(s)+'<div class="bottom">'+player(s)+context(s)+'</div></article>'
}
const refs=[
['University of North Georgia · Understanding Music','oer.galileo.usg.edu/arts-textbooks/1/'],
['UNESCO · Flamenco','ich.unesco.org/en/lists?RL=00363'],
['UNESCO · Reggae','ich.unesco.org/es/RL/el-reggae-de-jamaica-01398'],
['UNESCO · Samba de roda de Bahía','ich.unesco.org/es/RL/la-samba-de-roda-de-reconcavo-de-bahia-00101'],
['Smithsonian · R&B y rock and roll','music.si.edu/story/rb-trivia-rhythm-and-blues-or-rock-and-roll'],
['Library of Congress · Hip hop','blogs.loc.gov/loc/2021/01/citizen-dj-noah-webster-and-the-value-of-copyright/'],
['Choose Chicago · House','www.choosechicago.com/blog/nightlife/your-guide-to-chicago-house-music-history-venues-events-and-more/'],
['Musicmap · Géneros populares','musicmap.info/']]
const footer='<footer class="dark"><h3>Fuentes y créditos</h3><p>Selección editorial de tradiciones europeas y músicas populares de las Américas y el Caribe. Las fechas aproximan la consolidación de cada estilo. Las épocas se solapan y el espacio no mide años.</p><p>Fotografías simuladas, paredes ilustradas, iconos de instrumentos y miniaturas creadas con IA para el atlas. Los ambientes evocan cada época de forma libre. Las miniaturas son interpretaciones visuales de las obras, no portadas originales. Diagramas y ejercicios originales de Atlas visual. Los patrones didácticos originales combinan percusión sintética con instrumentos muestreados de TimGM6mb (Tim Brechbill y David Bolton, SoundFont GPL-2). Las voces son timbres corales muestreados, no grabaciones de cantantes interpretando las obras. <a href="audio/CREDITOS.txt">Créditos de audio</a>. Las obras citadas se buscan por título y autor o intérprete en Spotify y YouTube y conservan sus derechos.</p>'+refs.map(([n,u])=>'<a href="https://'+u+'">'+n+' ↗︎</a>').join('')+'<a href="#top">Volver arriba ↑</a></footer>'
function home(){
 all('nav a[href*="#"]').forEach(a=>a.href=a.hash)
 $('main').innerHTML='<section class="cover"><div><small>Vol. 02　 /　 Atlas visual</small><h1>Música</h1><p>Dieciséis estilos.<br>Tres pistas para reconocer cada uno.</p><a class="go" href="#cronologia"><span>↓</span> Explorar el atlas</a></div><img src="cover.webp" alt="Trompetista de perfil sobre fondo bermellón"></section><section id="cronologia"><h2>Cronología</h2><p>De la liturgia europea a los clubes de Chicago. Periodos, tradiciones y géneros por orden aproximado de consolidación.</p>'+groups.map((g,j)=>'<h3>'+g+'</h3><div class="grid">'+estilos.slice(j*4,j*4+4).map(s=>'<a href="#'+s.id+'">'+graph(s)+'<strong>'+s.title+'</strong>'+s.date+'</a>').join('')+'</div>').join('')+'</section><div id="fichas">'+estilos.map(card).join('')+'</div><section id="comparar"><h2>Comparar</h2>'+pairs.map(([a,b,label,q])=>'<div class="pair"><small>'+label+'</small><h3>'+q+'</h3><div>'+[estilos[a],estilos[b]].map(s=>'<div>'+graph(s)+transport(s,true)+'<p>'+s.idea+'</p><a href="#'+s.id+'">Ver ficha ↑</a></div>').join('')+'</div></div>').join('')+'</section>'+footer

}
home()
if(legacyStyle)history.replaceState(null,'',location.pathname+'#'+legacyStyle.id)
all('.services button').forEach(b=>b.onclick=()=>setPlatform(b.textContent))
setPlatform(service)
addEventListener('pageshow',()=>{try{setPlatform(localStorage.getItem('atlas.music.platform')==='YouTube'?'YouTube':'Spotify')}catch{}})
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
// Ejercicios de percepción. El mismo patrón alimenta el dibujo y el audio.
let ctx,master,source,active,started,position=0,frame,pending=null,basicSound=false
const sampledStyles=new Set(['gregoriano','renacimiento','barroco','clasicismo','romanticismo','blues','jazz','rock-roll','soul','rock','reggae','disco','house'])
const sampleCache=new Map(), sampleRequests=new Map()
function loadSamples(s){
 if(!sampledStyles.has(s.id))return Promise.resolve(null)
 if(sampleCache.has(s.id)){
  const pack=sampleCache.get(s.id)
  sampleCache.delete(s.id);sampleCache.set(s.id,pack)
  return Promise.resolve(pack)
 }
 if(sampleRequests.has(s.id))return sampleRequests.get(s.id)
 const request=fetch('audio/'+s.id+'.mp3?v=9').then(r=>{
  if(!r.ok)throw Error('No se pudo cargar el instrumento')
  return r.arrayBuffer()
 }).then(data=>ctx.decodeAudioData(data)).then(pack=>{
  if(pack.duration<47.8||!pack.numberOfChannels)throw Error('Audio incompleto')
  sampleCache.set(s.id,pack)
  while(sampleCache.size>3)sampleCache.delete(sampleCache.keys().next().value)
  return pack
 }).finally(()=>sampleRequests.delete(s.id))
 sampleRequests.set(s.id,request)
 return request
}
function render(s,solo,pack=null){
 const rate=pack?pack.sampleRate:24000,buf=ctx.createBuffer(1,16*rate,rate),out=buf.getChannelData(0)
 s.tracks.forEach((t,r)=>{
 if(solo!==undefined&&r!==+solo)return
 // Las notas MIDI se renderizaron por separado con un banco de muestras.
 // Las pistas de percusión conservan su forma original.
 if(pack&&/[1-8]/.test(t)){
  const stem=pack.getChannelData(0),offset=r*16*rate
  for(let n=0;n<out.length&&offset+n<stem.length;n++)out[n]+=stem[offset+n]
  return
 }
 const dt=4/t.length
 for(let loop=0;loop<4;loop++)[...t].forEach((c,j)=>{
 if(c==='.')return
 let start=Math.round((4*loop+j*dt)*rate),tone=Number(c),f=130.81*Math.pow(2,[0,0,2,4,5,7,9,11,12][tone]/12)
 let next=t.slice(j+1).search(/[^.]/),duration=tone?(s.i<5?dt*(next<0?t.length-j:next+1)*.92:.15):c==='k'?.32:.12
 if(!s.i&&[6,16,18].includes(j))duration*=.6
 for(let n=0;n<duration*rate;n++){
 let u=n/rate,x=u/duration,phase=2*Math.PI*f*u
 let v=tone?Math.sin(phase)+(!s.i?[.05,.26,.45][r]:.22)*Math.sin(phase*2)+(names[s.i][r]==='Acordes'||s.id==='reggae'&&r===0?.45*Math.sin(phase*1.5):0):c==='k'?1.7*Math.sin(2*Math.PI*(58*u+2*(1-Math.exp(-45*u)))):(Math.random()*2-1)*(c==='s'?1.7:.65)
 let env=Math.min(1,u*(tone?130:1800))*Math.min(1,(1-x)*15)*Math.exp(-x*(tone?s.i<2?.35:2:c==='x'?10:5))
 out[start+n]+=.22*v*env
 }
 })
 })
 let peak=0
 for(const val of out)peak=Math.max(peak,Math.abs(val))
 if(peak)for(let i=0;i<out.length;i++)out[i]*=.68/peak
 return buf
}
const audioScope=button=>button.closest('article,.pair>div>div')
const duration=16
function setProgress(scope,pos){
 pos=Math.max(0,Math.min(duration,pos))
 const meter=scope.querySelector('.sound-progress')
 if(meter){
 meter.style.setProperty('--played',pos/duration*100+'%')
 meter.setAttribute('aria-valuenow',pos.toFixed(1))
 meter.setAttribute('aria-valuetext',Math.floor(pos)+' de 16 segundos')
 }
 const out=scope.querySelector('output')
 if(out){
 const solo=active&&audioScope(active)===scope?active.dataset.solo:undefined
 const label=solo===undefined?'Mezcla':'Solo · '+names[active.dataset.track][solo]
 out.textContent=label+' · 0:'+String(Math.floor(pos)).padStart(2,'0')+' / 0:16'+(basicSound&&active&&audioScope(active)===scope?' · Sonido básico':'')
 }
}
function paint(){
 if(!active)return
 const pos=source?ctx.currentTime-started:position
 const scope=audioScope(active),solo=active.dataset.solo
 scope.querySelectorAll('line').forEach(l=>{
 l.setAttribute('visibility',solo===undefined||l.parentNode.dataset.row===solo?'visible':'hidden')
 l.setAttribute('transform','translate('+pos%4*45+' 0)')
 })
 setProgress(scope,pos)
 if(source)frame=requestAnimationFrame(paint)
}
function focusMix(button,solo){
 const scope=audioScope(button)
 scope.querySelectorAll('.mix [data-row]').forEach(row=>{
 row.classList.toggle('muted',solo!==undefined&&row.dataset.row!==solo)
 row.classList.toggle('heard',row.dataset.row===solo)
 })
 const full=scope.querySelector('.full-mix')
 if(full)full.hidden=solo===undefined
}
function transportState(scope,state){
 const play=scope.querySelector('.play')
 if(!play)return
 play.innerHTML=state==='playing'||state==='loading'?pauseGlyph:playGlyph
 play.setAttribute('aria-label',state==='playing'?'Pausar escucha':state==='loading'?'Cancelar carga':state==='paused'?'Continuar escucha':state==='ended'?'Repetir escucha':'Reproducir mezcla')
 play.dataset.state=state
}
function clearSelection(button){
 button.removeAttribute('data-current')
 const em=button.querySelector('em')
 if(em)em.textContent=button.dataset.label
}
function stop(clear=true,ended=false){
 pending=null
 cancelAnimationFrame(frame)
 if(source){
 position=Math.min(duration,ctx.currentTime-started)
 source.onended=null
 if(!ended)source.stop()
 source.disconnect()
 source=null
 }
 if(!active)return
 const scope=audioScope(active),selected=active
 if(ended){
 position=0
 active.removeAttribute('data-current')
 const em=selected.querySelector('em')
 if(em)em.textContent='▷ Repetir'
 scope.querySelectorAll('line').forEach(l=>l.setAttribute('visibility','hidden'))
 setProgress(scope,duration)
 transportState(scope,'ended')
 }else if(clear){
 clearSelection(active)
 focusMix(active)
 active=null
 basicSound=false
 position=0
 scope.querySelectorAll('line').forEach(l=>l.setAttribute('visibility','hidden'))
 setProgress(scope,0)
 transportState(scope,'idle')
 }else{
 active.removeAttribute('data-current')
 const em=selected.querySelector('em')
 if(em)em.textContent='▷ Continuar'
 transportState(scope,'paused')
 setProgress(scope,position)
 }
}
async function toggle(button,forceMix=false){
 const scope=audioScope(button)
 // El botón general controla la selección activa, incluida una pista aislada.
 const b=!forceMix&&button.classList.contains('play')&&active&&audioScope(active)===scope?active:button
 if(active===b&&(source||pending)){stop(false);return}
 if(active!==b)stop()
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination)}
 ctx.resume()
 active=b
 b.dataset.current='true'
 const {track,solo}=b.dataset, s=estilos[+track]
 focusMix(b,solo)
 // Aislar una pista de percusión no exige descargar el banco de instrumentos.
 const needsSamples=sampledStyles.has(s.id)&&(solo===undefined||/[1-8]/.test(s.tracks[+solo]))
 let pack=null
 basicSound=false
 if(needsSamples){
  if(sampleCache.has(s.id)){
   pack=sampleCache.get(s.id)
   sampleCache.delete(s.id);sampleCache.set(s.id,pack)
  }else{
   const token={}
   pending=token
   transportState(scope,'loading')
   const out=scope.querySelector('output')
   if(out)out.textContent='Cargando instrumentos…'
   try{pack=await loadSamples(s)}catch(err){console.warn('Atlas: audio muestreado no disponible',err)}
   if(pending!==token||active!==b)return
   pending=null
   basicSound=!pack
  }
 }
 source=ctx.createBufferSource()
 source.buffer=render(s,solo,pack)
 source.connect(master)
 source.onended=()=>stop(true,true)
 started=ctx.currentTime-position
 source.start(0,position)
 const em=b.querySelector('em')
 if(em)em.textContent='Ⅱ Pausa'
 transportState(scope,'playing')
 paint()
}
all('[data-track]').forEach(b=>{
 const em=b.querySelector('em')
 if(em)b.dataset.label=em.textContent
 b.onclick=()=>toggle(b)
})
all('.full-mix').forEach(b=>b.onclick=()=>toggle(audioScope(b).querySelector('.play'),true))
addEventListener('pagehide',()=>stop())
