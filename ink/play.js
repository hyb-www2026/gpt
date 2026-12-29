// Fixed-step combat. Simulation randomness stays independent of particles.
const $=s=>document.querySelector(s), stage=$('#stage'),cv=$('#game'),c=cv.getContext('2d')
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),hyp=Math.hypot,D=(a,b)=>hyp(a.x-b.x,a.y-b.y),dir=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),cs=Math.cos,sn=Math.sin
let mode='home',g,p,seed,held=false,joy=null,keys={},mobile=navigator.maxTouchPoints>0,fx=[],sound,muted=false,shake=0,freeze=0,screenScale=1,save={}
try{save=JSON.parse(localStorage.getItem('inkcut-v1'))||{}}catch{}
const store=()=>{try{localStorage.setItem('inkcut-v1',JSON.stringify(save))}catch{}}
muted=!!save.mute
function initAudio(){if(muted)return;try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume()}catch{}}
function tone(hz,end,dur,volume=.04,wave='sine',delay=0){
 if(!sound||muted)return
 let a=sound,o=a.createOscillator(),v=a.createGain(),t=a.currentTime+delay
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(v);v.connect(a.destination);o.start(t);o.stop(t+dur+.02)
}
function noise(dur=.09,level=.065,freq=1800){
 if(!sound||muted)return
 let b=sound.createBuffer(1,Math.ceil(sound.sampleRate*dur),sound.sampleRate),v=sound.createGain(),n=sound.createBufferSource(),f=sound.createBiquadFilter(),data=b.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**3
 n.buffer=b;f.frequency.value=freq;v.gain.value=level;n.connect(f);f.connect(v);v.connect(sound.destination);n.start()
}
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rnd()*a.length)]
function sample(pool,n){let a=[...pool],out=[];while(a.length&&out.length<n)out.push(a.splice(Math.floor(rnd()*a.length),1)[0]);return out}
const weapons=[
 ['裁纸剪','剪','按住牵住多只怪，松手聚成一团剪爆。','适合初次值夜'],
 ['回墨笔','笔','墨针穿过怪群。松手时，墨迹沿原路切回。','拉开距离，穿透整排'],
 ['骑缝章','章','身边连续震击。松手盖下重印，震碎敌弹。','冲进怪群，近身反击']]
const mods={
 pull:['收线','聚','把牵住的怪拉向一处。'],
 blast:['引信','爆','在每个落点炸开，重叠的爆炸可以叠加。'],
 spark:['跳电','电','向附近敌人传电，湿地上的电跳得更远。'],
 split:['碎纸','裂','从落点射出一圈穿透纸片。'],
 frost:['封存','冰','冻住敌人。击碎冰壳会炸伤周围的怪。'],
 burn:['复写','印','在原地留下一枚延迟砸下的印章。'],
 feed:['吞墨','吸','吸掉附近敌弹，每颗补血并放大这次收招。'],
 orbit:['装订','环','召回旋转的刀片，贴身持续切割。'],
 shadow:['抄送','影','召唤纸分身，持续向敌人发射墨针。']}
const powers={
 keen:['开刃','刃','所有伤害提高 22% 。'],
 spool:['放线','线','多牵 2 只怪，牵线距离增加。'],
 quick:['速记','快','出手加快，蓄满时间缩短。'],
 heart:['续页','心','生命上限增加 22，立刻回复 35。'],
 haste:['疾行','风','移速提高，闪避更快恢复。'],
 wick:['余烬','火','击倒的敌人有概率再炸一次。']}
const monsters={
 file:['档案袋',31,72,21,'pull'], dart:['纸飞机',32,85,19,'split'], stamp:['急件章',78,60,25,'burn'], eye:['监印眼',48,46,22,'spark'], box:['碎纸机',94,48,27,'feed'],ghost:['复印鬼',43,80,20,'shadow'],boss:['总审官',1300,50,54,'orbit']}
const gifts={
 net:['天罗地网','网','牵线时，红线碰到的怪持续流血。边走边绕，把战场围起来。'],
 echo:['双重落款','双','蓄满后再松手，半秒后在原处重放一次收招，威力六成。'],
 rush:['飞剪掠影','掠','闪避沿途斩开怪群。松手牵住至少三只，可立刻再次闪避。'],
 guard:['以守为攻','盾','蓄满后松手，身边敌弹反射给敌人。反射三颗可回血。'],
 thorn:['离心飞刃','轮','每牵住一只怪就多一片护身刃。一直按住，刀片越转越快。']
}
const rooms={
 desk:['值班室','墨水瓶被击碎后会爆炸。'],
 water:['漏雨库','积水拖慢怪物，电弧传得更远。'],
 press:['印刷间','落印也能砸伤怪。看准落点再闪开。'],
 vault:['密档库','精英增多，过关多拿一次强化。'],
 sick:['医务室','进门恢复 30 点生命。'],
 boss:['终审厅','躲开红圈，剪断总审官的公章。']}
function dayId(){let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function start(w,day=false,retry=0){
 seed=retry||(day?dayId():(Math.random()*4294967294+1)>>>0)
 p={x:640,y:360,r:17,hp:110,max:110,vx:0,vy:0,aim:0,inv:0,dash:0,cd:0,cool:0,charge:0,swing:0,step:0,w,gifts:[],chain:[['pull','blast'],['spark','split'],['frost','burn']][w].slice(),bag:[],buff:{},guard:0}
 g={day,id:seed,wave:0,time:0,score:0,kills:0,combo:0,ct:0,best:0,cycle:0,level:1,lastSteal:'',copies:[],stolen:[],bonus:0,cutCount:0,record:0}
 for(let id of p.chain)discover(id)
 nextRoom('desk')
}
function discover(id){save.seen??={};save.seen[id]=true;store()}
function checkpoint(){
 save.resume={p:{w:p.w,chain:p.chain.slice(),bag:p.bag.slice(),hp:p.hp,max:p.max,buff:{...p.buff},gifts:p.gifts.slice()},id:g.id,wave:g.wave-1,score:g.score,seed,room:g.room,day:g.day,time:g.time,kills:g.kills,best:g.best}
 store()
}
function restore(){
 const r=save.resume
 if(!r)return
 seed=r.seed;p={...r.p,chain:r.p.chain.slice(),bag:r.p.bag.slice(),buff:{...r.p.buff},gifts:r.p.gifts.slice(),aim:0,vx:0,vy:0,step:0,swing:0}
 g={day:r.day,id:r.id,wave:r.wave,time:r.time,score:r.score,kills:r.kills,best:r.best,cutCount:0}
 nextRoom(r.room)
}
function nextRoom(room){
 let wave=++g.wave
 g.cycle=Math.floor((wave-1)/5)
 Object.assign(g,{room,age:0,left:wave%5===0?0:21+wave%5*3,spawn:0.45,event:3.2,en:[],bul:[],jobs:[],props:[],pools:[],rings:[],allies:[],links:[],steals:[],combo:0,ct:0,bonus:room==='vault'?1:0,spawned:0,killStart:g.kills,won:false,notice:'',duration:0,waiting:0})
 Object.assign(p,{x:room==='boss'?390:640,y:370,charge:0,cool:0,inv:1,dash:0,cd:0,guard:0})
 checkpoint();if(room==='sick')heal(30)
 for(let i=0;i<(room==='boss'?2:4);i++)g.props.push({x:215+(i%2)*787+rnd()*80,y:170+Math.floor(i/2)*353+rnd()*60,hp:1,r:20})
 if(room==='water')g.pools=[{x:407,y:313},{x:910,y:450}]
 fx=[];shake=freeze=0
 if(room==='boss')spawn('boss',915,354)
 else for(let i=0;i<5;i++)spawn(i===1?'dart':'file',640+cs(i*TAU/5)*285,370+sn(i*TAU/5)*190)
 resume();notice(wave===1?'按住牵线，金圈蓄满就松手！':rooms[room][1],3.2)
}
function notice(t,d=2){g.notice=t;g.duration=d}
function heal(n){p.hp=Math.min(p.max,p.hp+n)}
function buff(id){return p.buff[id]||0}
function spawn(type,x,y,elite=false){
 if(g.en.length>=63)return
 if(x==null){for(let i=0;i<6;i++){let a=rnd()*TAU,q=Math.min(548/Math.abs(cs(a)),246/Math.abs(sn(a)));x=640+q*cs(a);y=360+q*sn(a);if(hyp(x-p.x,y-p.y)>270)break}}
 let [name,hp,speed,r,mod]=monsters[type],boss=type==='boss'
 hp*=boss?1.48*1.5**g.cycle:(1+.135*(g.wave-1))*(elite?2:1)
 let en={x,y,hp,max:hp,r:r*(elite?1.21:1),type,name,mod,speed:speed*Math.min(1.85,1+.048*g.wave)*(elite?1.17:1),vx:0,vy:0,flash:0,ice:0,phase:rnd()*TAU,cd:1+rnd(),wind:0,run:0,elite,boss,entry:boss?0:.45,pattern:0}
 g.en.push(en);g.spawned++;return en
}
function effect(kind,x,y,life,data={}){if(fx.length<410||kind!=='speck')fx.push({kind,x,y,t:life,life,...data})}
function bits(x,y,col,n=6,power=190){for(let i=0;i<n;i++){let a=Math.random()*TAU,s=power*(.3+Math.random());effect('speck',x,y,.21+Math.random()*.34,{vx:cs(a)*s,vy:sn(a)*s,col,size:2+Math.random()*5})}}
const ring=(x,y,r,col='#a83722')=>effect('ring',x,y,.3,{r,col})
function textFx(x,y,msg,col='#9d261b'){effect('words',x,y,.68,{msg,col})}
function line(a,b,col='#ba2b1b',wide=4,life=.135){effect('line',a.x,a.y,life,{u:b.x,v:b.y,col,wide})}
function queue(delay,fn){if(g.jobs.length<200)g.jobs.push({delay,fn})}
const living=e=>e.hp>0&&e.entry<=0
function nearest(o,limit=2000,skip=[]){let d=limit,who;for(let e of g.en){if(!living(e)||skip.includes(e))continue;let q=D(o,e);if(q<d){d=q;who=e}}return who}
function hurt(e,n,cut=false,force=0,angle=0,gen=0){
 if(!living(e))return
 let frozen=e.ice>0&&cut
 if(frozen){e.ice=0;n*=1.55;bits(e.x,e.y,'#2c969d',8);if(gen<2)queue(.065,()=>area(e,93,21,true,gen+1,'#398d99'))}
 e.hp-=n*(1+.22*buff('keen'));e.flash=.11
 let m=e.boss?.09:1;e.vx+=force*cs(angle)*m;e.vy+=force*sn(angle)*m
 if(e.hp>0)return
 g.kills++;g.ct=2;g.combo++;g.best=Math.max(g.best,g.combo)
 g.score+=Math.floor((e.boss?800:e.elite?70:10)*(1+Math.min(15,g.combo)*.09))
 bits(e.x,e.y,'#382820',7);bits(e.x,e.y,'#fcdda0',6)
 if(cut&&!g.steals.includes(e.mod)){
  g.steals.push(e.mod)
  if(![...p.chain,...p.bag].includes(e.mod)){textFx(e.x,e.y-22,'剪下 · '+mods[e.mod][0]);tone(670,1020,.14,.045)}
 }
 if(e.elite){heal(7);textFx(e.x,e.y,'+7','#256354')}
 if(gen<2&&rnd()<Math.min(.76,buff('wick')*.24))queue(.12,()=>area(e,110,35,true,gen+1))
 if(e.boss)g.won=true
}
function area(o,r,n,cut=true,gen=0,col='#a83221'){
 ring(o.x,o.y,r,col);bits(o.x,o.y,col,7)
 for(let e of g.en)if(!(e.boss&&col==='#8b2a15')&&D(o,e)<r+e.r)hurt(e,n,cut,155,dir(o,e),gen)
 for(let v of g.props)if(v.hp&&D(o,v)<r+14)shatter(v)
}
function shatter(v){if(!v.hp)return;v.hp=0;queue(.08,()=>{area(v,144,85,true,1,'#25374d');noise();tone(137,42,.2,.1);shake=Math.max(shake,4)})}
function damage(n,src){
 if(p.inv>0||g.won)return
 p.inv=.92;p.hp=Math.max(0,p.hp-n);g.combo=0;shake=8;freeze=.045;bits(p.x,p.y,'#991a11',10)
 textFx(p.x,p.y-28,'−'+n);tone(188,48,.22,.11,'triangle');noise(.15,.12,700)
 if(src){let a=dir(src,p);p.x+=cs(a)*17;p.y+=sn(a)*17}
}
function bullet(o,a,s,n,enemy=false,life=1.7,pierce=0){
 if(g.bul.length>=215)return
 g.bul.push({x:o.x,y:o.y,vx:cs(a)*s,vy:sn(a)*s,n,enemy,t:life,pierce,hit:[]})
}
function targets(){
 return g.links.filter(e=>e.hp>0)
}
function maxLinks(){return 4+2*buff('spool')+(g.kills>=50?1:0)}
function attack(){
 let reach=[402,700,220][p.w]+buff('spool')*47
 let links=targets(),e=nearest(p,reach,links.length>=maxLinks()?[]:links)||nearest(p,reach)
 if(!e){p.cool=.065;return}
 p.aim=dir(p,e);p.swing=.17
 if(!links.includes(e)&&links.length<maxLinks())links.push(e)
 g.links=links
 p.cool=[.205,.24,.41][p.w]/(1+.17*buff('quick'))
 if(p.gifts.includes('thorn'))g.rings=[{t:.38,count:links.length+1,power:1+p.charge*.42}]
 if(p.w===0){
  line(p,e,'#fff7c3',7);hurt(e,9,false,50,p.aim);bits(e.x,e.y,'#ad2c1b',3);tone(410+links.length*60,147,.07,.033,'triangle');noise(.045,.05,2400)
 }else if(p.w===1){
  bullet(p,p.aim,990,14,false,.82,3);tone(590,230,.08,.04)
 }else{
  ring(p.x,p.y,reach,'#692c25');for(let v of g.en)if(living(v)&&D(v,p)<reach){hurt(v,17,false,90,dir(p,v));if(!links.includes(v)&&links.length<maxLinks())links.push(v)}
  tone(135,48,.13,.105);noise(.1,.11,820);shake=Math.max(shake,2)
 }
}
function down(){
 if(mode!=='play'||held)return
 held=true;initAudio();p.swing=.12
 if(p.cool<=0)attack()
}
function release(){
 if(!held)return
 held=false
 if(mode!=='play')return
 let linked=targets(),q=p.charge
 g.links=[];p.charge=0
 if(!linked.length)return
 let hero={x:p.x,y:p.y},power=.55+.62*q+.08*linked.length,cut=++g.cutCount
 let group=linked.map(e=>({x:e.x,y:e.y,e})),at={x:group.reduce((a,b)=>a+b.x,0)/group.length,y:group.reduce((a,b)=>a+b.y,0)/group.length}
 let seq=p.chain.slice()
 p.swing=.24;p.cool=.19
 noise(.085,.22,5300);tone(820,160,.106,.067,'triangle')
 for(let o of group)line(hero,o,'#b92518',6,.22)
 if(p.w===1)for(let o of group)for(let e of g.en)if(living(e)&&segment(e,hero,o)<e.r+12)hurt(e,25*power,true)
 if(p.w===2){area(hero,225,34*power);if(!p.gifts.includes('guard')||q<.96)erase(hero,220)}
 if(q>=.96){p.inv=Math.max(p.inv,.24);heal(1)}
 if(q>=.96&&p.gifts.includes('guard')){
  let reflected=0
  for(let b of g.bul)if(b.enemy&&D(b,p)<375){
   let target=nearest(b),a=target?dir(b,target):Math.atan2(-b.vy,-b.vx)
   b.enemy=false;b.n=71;b.vx=cs(a)*595;b.vy=sn(a)*595;b.t=1.5;reflected++
  }
  if(reflected>=3)heal(5)
  ring(p.x,p.y,375,'#217673')
 }
 if(p.gifts.includes('rush')&&group.length>=3)p.cd=0
 let state={power,at,group,chain:seq,q,cut,hero}
 if(q>=.96&&p.gifts.includes('echo')){
  let repeat=group.map(o=>({...o,e:{hp:0}}))
  queue(.54,()=>{textFx(at.x,at.y,'复写','#196860');area(at,115,19*power);doStep({...state,power:power*.6,group:repeat},0)})
 }
 doStep(state,0)
}
function segment(o,a,b){let dx=b.x-a.x,dy=b.y-a.y,t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return hyp(o.x-a.x-dx*t,o.y-a.y-dy*t)}
function erase(o,r){let count=0;for(let b of g.bul)if(b.enemy&&b.t>0&&D(o,b)<r){b.t=0;count++;bits(b.x,b.y,'#368c84',3)}return count}
function doStep(s,i){
 let {at,group,power,chain}=s
 if(i===chain.length){
  for(let o of group)hurt(o.e,22*power,true,90,dir(at,o.e))
  if(s.q>=.95&&group.length>1)effect('slash',at.x,at.y,.33,{r:80+group.length*12})
  effect('snip',at.x,at.y,.23,{r:65+group.length*9});freeze=Math.max(freeze,s.q>.9?.067:.028);shake=Math.max(shake,s.q>.9?8:3)
  tone(135,33,.23,.16);noise(.16,.16,1300)
  if(group.length>=3)textFx(at.x,at.y-44,group.length+' 连剪')
  return
 }
 let id=chain[i],delay=.085,points=group.map(o=>o.e.hp>0?{x:o.e.x,y:o.e.y}:o)
 if(id==='pull'){
  delay=.2
  for(let o of group)if(!o.e.boss){o.e.pull={x:at.x,y:at.y,t:.19};line(o.e,at,'#b12619',4,.21)}
  for(let e of g.en)if(!e.boss&&D(at,e)<138)e.pull={x:at.x,y:at.y,t:.19}
  tone(145,530,.18,.055)
 }else if(id==='blast'){
  for(let o of points)area(o,103+9*group.length,29*power)
  tone(150,41,.22,.13);shake=Math.max(shake,5)
 }else if(id==='spark'){
  let hit=[]
  for(let o of points){
   let a=o
   for(let k=0;k<3;k++){
    let e=nearest(a,g.pools.some(v=>D(a,v)<150)?510:255,hit);if(!e)break
    hit.push(e);line(a,e,'#107783',8,.23);line(a,e,'#faffed',3,.24);ring(e.x,e.y,39,'#087981');hurt(e,46*power,true);a=e
   }
  }
  tone(818,89,.17,.052,'sawtooth')
 }else if(id==='split'){
  for(let o of points)for(let k=0;k<7;k++)bullet(o,k*TAU/7+s.cut*.45,477,17*power,false,.57,1)
 }else if(id==='frost'){
  for(let o of points){ring(o.x,o.y,117,'#318897');for(let e of g.en)if(D(o,e)<117)e.ice=e.boss?.35:2.3}
  tone(1180,890,.25,.044)
 }else if(id==='burn'){
  for(let o of points){effect('seal',o.x,o.y,.65,{r:110});queue(.61,()=>{area(o,120,63*power);tone(96,37,.16,.1);shake=Math.max(4,shake)})}
 }else if(id==='feed'){
  let n=erase(at,315);ring(at.x,at.y,315,'#1e5d52');heal(Math.min(n,6));s.power*=1.18+Math.min(1,n*.14)
 }else if(id==='orbit'){
  g.rings=[{t:3.4,count:group.length+2,power}]
 }else if(id==='shadow'){
  if(g.allies.length>=4)g.allies.shift()
  g.allies.push({...at,t:4,cd:0,power})
 }
 queue(delay,()=>doStep(s,i+1))
}
function moveAxis(){let x=joy?joy.x:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=joy?joy.y:(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),l=Math.max(1,hyp(x,y));return [x/l,y/l]}
function dash(){
 if(mode!=='play'||p.cd>0)return
 let [x,y]=moveAxis(),a=hyp(x,y)>.15?Math.atan2(y,x):p.aim
 p.dx=cs(a);p.dy=sn(a);p.dash=.155;p.inv=Math.max(.31,p.inv);p.cd=1.68/(1+.18*buff('haste'))
 tone(420,81,.14,.04);noise(.13,.11)
}
function slam(x,y,r,delay=.95){
 effect('danger',x,y,delay,{r})
 queue(delay,()=>{if(D({x,y},p)<r+5)damage(19);area({x,y},r,44,false,1,'#8b2a15');shake=Math.max(4,shake);tone(110,36,.16,.12)})
}
function enemyStep(e,dt){
 e.entry-=dt;e.flash-=dt;e.ice-=dt;e.swirl=(e.swirl||0)-dt
 if(e.entry>0)return
 let a=dir(e,p),d=D(e,p),speed=e.speed
 e.face=cs(a);e.phase+=dt*(speed*.085+1.4)
 if(e.pull?.t>0){e.pull.t-=dt;e.x+=(e.pull.x-e.x)*dt*13;e.y+=(e.pull.y-e.y)*dt*13;e.wind=0;e.run=0;return}
 if(e.ice>0)return
 if(g.pools.some(v=>D(e,v)<144))speed*=.44
 e.cd-=dt
 if(e.run>0){e.run-=dt;speed=e.boss?635:540;a=e.ang}
 else if(e.wind>0){
  speed=0;e.wind-=dt
  if(e.wind<=0){
   if(e.skill==='dash')e.run=e.boss?.54:.42
   if(e.skill==='shoot'){
    let n=e.boss?(e.hp<e.max*.5?17+Math.min(g.cycle*2,12):11+Math.min(g.cycle,6)):3
    for(let i=0;i<n;i++)bullet(e,e.ang+(e.boss?i*TAU/n:(i-1)*.24),e.boss?208:176,11,true,4.3)
    tone(248,98,.19,.038,'triangle')
   }
   if(e.skill==='summon')for(let i=0;i<2;i++)spawn('file',e.x+rnd()*57,e.y+rnd()*59)
  }
 }else{
  if(e.type==='eye')speed*=d>320?1:d<245?-1:0
  if(e.boss&&d<180)speed=0
  if(e.cd<=0){
   let skill=({dart:'dash',eye:'shoot',stamp:'slam',box:'shoot',ghost:'summon'})[e.type]
   if(e.boss&&e.hp<e.max*.48&&!e.rage){
    e.rage=true;notice('总审官撕毁卷宗！红圈落下前闪开',2.3)
    for(let i=0;i<3;i++)spawn('dart',clamp(e.x+cs(i*TAU/3)*175,90,1180),clamp(e.y+sn(i*TAU/3)*175,118,598),true)
   }
   if(e.boss)skill=['slam','shoot','dash','shoot'][e.pattern++%4]
   if(skill){
    e.wind=e.boss?.82:.63;e.skill=skill;e.ang=a;e.cd=e.boss?(e.hp<e.max*.5?1.57:2.12):3.5+rnd()
    if(e.boss&&e.rage&&skill==='dash'){
     for(let i=1;i<=3;i++)slam(e.x+cs(a)*i*109,e.y+sn(a)*i*109,82,1.08+i*.16)
    }
    if(e.boss&&g.cycle>0&&skill==='shoot')slam(p.x,p.y,102,1.15)
    if(skill==='slam'){slam(p.x,p.y,e.boss?114:80,e.wind);if(e.boss){slam(p.x+175,p.y,88,1);slam(p.x-175,p.y,88,1)}}
   }
  }
 }
 e.x+=dt*(cs(a)*speed+e.vx);e.y+=dt*(sn(a)*speed+e.vy);e.vx*=.88;e.vy*=.88
 e.x=clamp(e.x,79,1201);e.y=clamp(e.y,103,625)
 if(d<e.r+p.r-3){damage(e.boss?21:e.elite?15:10,e);if(!e.boss){e.vx-=cs(a)*265;e.vy-=sn(a)*265}}
}
function step(dt){
 if(mode!=='play')return
 if(freeze>0){freeze-=dt;return}
 g.age+=dt;g.time+=dt;g.duration-=dt;g.ct-=dt;if(g.ct<=0)g.combo=0
 p.stepBlade=(p.stepBlade||0)+p.charge*dt*5;p.inv-=dt;p.cool-=dt;p.dash-=dt;p.cd-=dt;p.swing-=dt;shake*=.85
 let [x,y]=moveAxis(),speed=263*(1+.09*buff('haste'))
 if(p.dash>0&&p.gifts.includes('rush')){
  for(let e of g.en)if(D(p,e)<72&&!(e.dashUntil>g.time)){e.dashUntil=g.time+.16;hurt(e,83,true,311,p.aim)}
  effect('snip',p.x,p.y,.15,{r:56})
 }
 if(p.dash>0){x=p.dx;y=p.dy;speed=965;bits(p.x,p.y,'#273843',2,65)}
 p.x=clamp(p.x+dt*x*speed,90,1190);p.y=clamp(p.y+dt*y*speed,113,613);p.step+=hyp(x,y)*dt*14
 p.vx=x;p.vy=y
 if(held){
  let old=p.charge
  p.charge=Math.min(1,p.charge+dt*(1+.13*buff('quick'))/1.04)
  if(p.cool<=0)attack()
  if(p.charge===1&&old<1&&targets().length){
   ring(p.x,p.y,68,'#bd751c');tone(750,1020,.105,.048);tone(1110,1030,.09,.026,'sine',.06)
  }
 }
 g.links=targets()
 if(held&&p.gifts.includes('thorn')&&g.links.length&&g.rings.length===0)g.rings=[{t:.35,count:g.links.length+1,power:1+p.charge*.42}]
 if(held&&p.gifts.includes('net')&&g.links.length&&!(g.netTime>g.time)){
  g.netTime=g.time+.24
  let nodes=[p,...g.links,p]
  for(let e of g.en)if(nodes.slice(1).some((v,i)=>segment(e,nodes[i],v)<e.r+6)){hurt(e,18,true);bits(e.x,e.y,red,2)}
 }
 const jobs=g.jobs;g.jobs=[]
 for(let j of jobs){j.delay-=dt;if(j.delay<=0)j.fn();else g.jobs.push(j)}
 for(let ally of g.allies){ally.t-=dt;ally.cd-=dt;if(ally.cd<=0){let v=nearest(ally);if(v)bullet(ally,dir(ally,v),700,22*ally.power);ally.cd=.32}}
 g.allies=g.allies.filter(v=>v.t>0)
 for(let r of g.rings){
  r.t-=dt
  for(let k=0;k<r.count;k++){let o=blade(r,k);for(let e of g.en)if(e.swirl<=0&&D(e,o)<35+e.r){e.swirl=.24;hurt(e,24*r.power,true)}}
 }
 g.rings=g.rings.filter(v=>v.t>0)
 for(let b of g.bul){
  if(b.t<=0)continue
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt
  if(b.enemy){if(D(b,p)<p.r+7){damage(b.n);b.t=0}}
  else for(let e of g.en)if(living(e)&&!b.hit.includes(e)&&D(b,e)<e.r+6){hurt(e,b.n,true);b.hit.push(e);if(b.pierce--<=0){b.t=0;break}}
  for(let v of g.props)if(v.hp&&D(v,b)<v.r){shatter(v);b.t=0}
 }
 g.bul=g.bul.filter(b=>b.t>0&&b.x>10&&b.y>10&&b.x<1270&&b.y<710)
 g.en=g.en.filter(e=>e.hp>0)
 for(let i=0;i<g.en.length;i++){
  let e=g.en[i];enemyStep(e,dt)
  for(let j=0;j<i;j++){
   let b=g.en[j],d=D(e,b),q=(e.r+b.r)*.79-d
   if(q>0&&d>.01){let x=(e.x-b.x)*q*.12/d,y=(e.y-b.y)*q*.12/d;e.x+=x;e.y+=y;b.x-=x;b.y-=y}
  }
 }
 if(p.hp<=0){endRun(false);return}
 for(let f of fx){f.t-=dt;if(f.kind==='speck'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*445}}
 fx=fx.filter(f=>f.t>0)
 g.spawn-=dt;g.event-=dt
 if(g.room==='press'&&g.event<=0){slam(p.x,p.y,98);g.event=3.25}
 if(g.spawn<=0&&!g.won){
  let boss=g.room==='boss'
  let pool=['file','file','dart','stamp',g.wave>1?'eye':'file',g.wave>2?'ghost':'dart',g.wave>3?'box':'stamp']
  let n=boss?2:1+Math.floor(Math.min(4,g.wave*.34+g.age/19))
  for(let i=0;i<n;i++)spawn(pick(pool),null,null,rnd()<(g.room==='vault'?.32:.035))
  g.spawn=boss?4.3:Math.max(.49,1.34-g.wave*.082-g.age*.013)
 }
 if(g.room!=='boss'){g.left-=dt;if(g.left<=0)g.won=true}
 if(g.won){g.waiting+=dt;if(g.waiting>.48){g.score+=g.wave*100;finishRoom()}}
}
function blade(r,k){let a=g.time*6+(p.gifts.includes('thorn')?p.stepBlade||0:0)+TAU*k/r.count;return {x:p.x+102*cs(a),y:p.y+102*sn(a),a}}
