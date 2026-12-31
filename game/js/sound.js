'use strict';
// Synthesized on the audio clock. Effects and percussion share a limited mix.
let ac,bus,hiss,beat=0,nextBeat=0;
function unlock(){
 if(!window.AudioContext)return;
 if(!ac){
  ac=new AudioContext();bus=ac.createDynamicsCompressor();bus.connect(ac.destination);
  hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  const samples=hiss.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume()
}
function soundNode(src,leaf,d,v,delay){
 const t=ac.currentTime+delay,g=ac.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,v*.66),t+.006);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);leaf.connect(g);g.connect(bus);src.start(t);src.stop(t+d+.008)
}
function tone(a,b,d,w='sine',v=.06,s=0){
 if(!ac||muted)return;let t=ac.currentTime+s,o=ac.createOscillator();o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);soundNode(o,o,d,v,s)
}
function noiseSfx(d,v,k,a,b,s=0){
 if(!ac||muted)return;let t=ac.currentTime+s,o=ac.createBufferSource(),f=ac.createBiquadFilter();o.buffer=hiss;f.type=k;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d);o.connect(f);soundNode(o,f,d,v,s)
}
function sfx(id){
 if(id==='court'){
  for(const [j,hz] of [110,116.54,73.42].entries()){
   for(const n of [1,1.008,1.5])tone(hz*n*.97,hz*n,j===2?1.6:.58,'sawtooth',.047,j*.185);
   tone(hz*4,hz*4,1.65,'sine',.055,j*.185)
  }
 }
 if(id==='ink'){for(let i=0;i<3;i++)tone(190+i*43,105,.19,'square',.048,.106*i)}
 if(id==='chain'){for(let i=0;i<5;i++)noiseSfx(.18,.185,'bandpass',600+520*i,188,.12*i)}
 if(id==='blade'){tone(315,1180,.41,'triangle',.16);noiseSfx(.54,.15,'highpass',580,5300)}
 if(id==='tax'){tone(178,710,.69,'triangle',.125);tone(710,178,.56,'triangle',.065,.31)}
 if(id==='bell'||id==='warn'){let a=id==='warn'?422:1050;for(let i of [1,2.03,3.91])tone(i*a,i*a*.99,1.1,'sine',.11/i);tone(a*.75,a*.75,.6,'triangle',.07,.1)}
 if(id==='crack'||id==='hurt'||id==='hit'){
  const big=id!=='hit';tone(big?145:242,big?33:69,big?.32:.14,'sine',big?.34:.12);
  noiseSfx(big?.21:.1,.15,'bandpass',big?1200:3300,220);
  if(id==='hurt')tone(260,60,.33,'sawtooth',.05)
 }
 if(id==='dash')noiseSfx(.23,.18,'bandpass',480,3600);
 if(id==='page')noiseSfx(.21,.13,'highpass',1600,400);
 if(id==='coin'){tone(622,622,.16);tone(932,932,.3,'sine',.055,.06)}
}
function musicChange(){beat=0;nextBeat=ac?ac.currentTime+.05:0}
// Four original scores. The principal's march becomes a cut-time shareholder waltz.
const scores={
 school:[116,[0,5,8,7],[12,19,15,,17,12,,10,12,,7,8,10,,,7]],
 exam:[134,[0,-1,5,3],[0,,12,13,,7,3,,0,7,,13,12,7,6,3]],
 board:[118,[0,1,-5,-2],[12,7,,3,13,12,,7,6,,3,0]],
 quiet:[79,[0,8,3,5],[19,,,12,,15,,,,10,,7,,,10,]]
};
function music(){
 if(!ac||muted||document.hidden||state==='pause'||state==='bind'||state==='atlas')return;
 let fight=state==='playing',key=fight?(boss?room:'school'):'quiet',[tempo,roots,line]=scores[key];
 const level=fight&&boss?boss.phase:1,heavy=key==='board'||key==='exam';
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime;
 while(nextBeat<ac.currentTime+.075){
  let d=nextBeat-ac.currentTime,j=beat%line.length,bar=Math.floor(beat/line.length),base=roots[bar%4],note=line[j];
  function play(n,dur,v,w='triangle',s=0){let hz=73.416*2**(n/12);tone(hz,hz*.998,dur,w,v,d+s)}
  if(!(fight&&boss?.shift>0)){
   if(j%4===0){play(base+(heavy?0:12),.66,.127);play(base+19,.43,.038);
    if(fight)tone(133,35,.23,'sine',heavy?.22:.11,d);
    if(heavy){play(base+12,.46,.046,'sawtooth');play(base+24,.59,.031,'square',.012)}
   }
   if(note!=null){play(note+12+(heavy?0:12)+(bar%4===3?-5:0),.46,.06);play(note+31,.21,.018,'sine',.009)}
   if(fight&&j%4===2)noiseSfx(.145,.08,'bandpass',2400,720,d);
   if(heavy&&j%2===1)play(base+7,.2,.078);
   if(level>=2){noiseSfx(.092,.055,'highpass',5100,6900,d);if(j%4===3)tone(100,43,.22,'sine',.175,d)}
   if(level===3)play(base+[24,27,31,34][j%4],.19,.047,'square',.025)
  }
  nextBeat+=30/(tempo+12*(level-1));beat++
 }
}
