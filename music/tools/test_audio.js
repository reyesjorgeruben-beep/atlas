/* Run from music: node tools/test_audio.js. Requires FFmpeg for the asset check. */
const fs=require('fs'), assert=require('assert'),{execFileSync}=require('child_process')
const location={search:'',hash:''},main={},document={querySelector:q=>main,querySelectorAll:q=>[]},addEventListener=()=>{},requestAnimationFrame=()=>1,cancelAnimationFrame=()=>{}
eval(fs.readFileSync('datos.js','utf8')+'\n'+fs.readFileSync('atlas.js','utf8')+`
;(async()=>{
assert.equal(main.innerHTML.match(/class="record"/g).length,48)
assert.equal(main.innerHTML.match(/class="sound-progress"/g).length,26)
const pack=(samples,rate=24000)=>({sampleRate:rate,numberOfChannels:1,duration:samples.length/rate,getChannelData:()=>samples})
let startedAt
ctx={currentTime:0,resume(){return Promise.resolve()},createBuffer(ch,n,r){return pack(new Float32Array(n),r)},createBufferSource(){return {connect(){},disconnect(){},start(t,p){startedAt=p},stop(){}}}}
master={}
for(const id of sampledStyles){
 const data=execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i','audio/'+id+'.mp3','-f','f32le','-ac','1','-ar','24000','pipe:1'],{maxBuffer:6e6})
 const samples=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4)
 assert.equal(samples.length,3*16*24000,id)
 const s=estilos.find(s=>s.id===id)
 for(let row=0;row<3;row++){
  const interval=samples.subarray(row*16*24000,(row+1)*16*24000)
  let peak=0;for(const sample of interval)peak=Math.max(peak,Math.abs(sample))
  assert(/[1-8]/.test(s.tracks[row])?peak>.1:peak<.01,id+' '+row+' peak '+peak)
 }
 const mix=render(s,undefined,pack(samples)).getChannelData(0)
 let peak=0;for(const n of mix){assert(Number.isFinite(n));peak=Math.max(peak,Math.abs(n))}
 assert(peak>.67&&peak<.69,id+' mix')
}
function element(dataset={}){
 const classes=new Set()
 return {dataset,style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this.dataset.current},classList:{contains:x=>classes.has(x),toggle:(x,y)=>y?classes.add(x):classes.delete(x)},querySelector:()=>null}
}
const meter=element(),output=element(),full=element(),play=element({track:'7'}),solo=element({track:'7',solo:'1',label:'Aislar'}),drums=element({track:'7',solo:'0',label:'Aislar'}),row=element({row:'0'})
play.classList.toggle('play',true)
const scope={querySelector:q=>({'.play':play,'.sound-progress':meter,output,'.full-mix':full})[q],querySelectorAll:q=>q==='.mix [data-row]'?[row]:[]}
play.closest=solo.closest=drums.closest=()=>scope
let resolve
loadSamples=()=>new Promise(r=>resolve=r)
const dummyPack=pack(new Float32Array(48*24000))
let loading=toggle(solo)
assert.equal(play.dataset.state,'loading')
await toggle(play)
assert.equal(play.dataset.state,'paused')
resolve(dummyPack)
await loading
assert(!source)
loading=toggle(solo)
resolve(dummyPack);await loading
assert.equal(play.dataset.state,'playing');assert(row.classList.contains('muted'));assert(!full.hidden)
sampleCache.set('jazz',dummyPack)
ctx.currentTime=5;paint();assert.equal(meter.style['--played'],'31.25%')
await toggle(play);assert.equal(position,5);assert.equal(play.dataset.state,'paused')
await toggle(play);assert.equal(startedAt,5);assert.equal(active,solo)
ctx.currentTime=16;source.onended();assert.equal(play.dataset.state,'ended');assert.equal(meter.style['--played'],'100%')
await toggle(play);assert.equal(active,solo);assert.equal(startedAt,0)
await toggle(play,true);assert.equal(active,play);assert(full.hidden);assert(!row.classList.contains('muted'))
sampleCache.clear()
loadSamples=()=>{throw Error('Percussion must not request samples')}
await toggle(drums);assert.equal(active,drums);assert.equal(play.dataset.state,'playing')
stop();assert.equal(play.dataset.state,'idle');assert.equal(meter.style['--played'],'0%')
console.log('13 paquetes: 48 segundos decodificados, pistas verificadas, mezcla, cancelación, pausa, reanudación, repetición y solo de percusión: OK')
})().catch(err=>{console.error(err);process.exitCode=1})
`)
