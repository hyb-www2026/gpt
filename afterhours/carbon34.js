/* 午夜裁决 v34 · 带薪复印。复写伤害只走 damageEnemy，不能给自己再充能。 */
var carbon34=(()=>{
 "use strict";
 const ink="#221c1a", mint="#70f0d1", paper="#fff2c6", gold="#ffbf57";
 const recipes=[["复写","照着主武器再印一次"],["装订","把分散的怪缝在一起"],["碎纸","纸刃绕身，吃弹后飞出"]];
 const events=[["攻击","命中三次"],["移动","拉开距离填满金环"],["防御","受击或格挡"]];
 const types={melee:"两道剑气交叉斩过敌群",ranged:"一束贯穿整排的催款激光",charge:"沿准线连炸三处",orbit:"在前方开一组回旋锯",stamp:"向目标连盖两道催办章"};
 let hit,walk,mail,anchor,credit,guard,guardCD,gate,batch,queue,trail,effects,orbs,work,stats,clock,lastHit,oldKey;
 const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),los=(a,b)=>hasLineOfSight(a.x,a.y,b.x,b.y);
 const pos=(a,ang,d)=>({x:a.x+d*Math.cos(ang),y:a.y+d*Math.sin(ang)});
 const live=e=>e&&e.hp>0&&!(e.phaseInvulnT>0)&&!(e.spawnT>.2);
 const on=()=>state==="playing"&&winTimer<=0&&!!form;
 const cfg=()=>S.carbon34||(S.carbon34=[0,1,2]);
 const origin=a=>({x:a.x,y:a.y});
 function reset(){
  hit=walk=guard=guardCD=gate=clock=0;lastHit=-100;mail=null;anchor=null;batch=false;
  queue=[];effects=[];orbs=[];trail=[];work=2.7;credit=0;oldKey="";
  stats={trigger:[0,0,0],printed:[0,0,0],blocked:0,redirected:0,orders:0,intercepts:0,misses:0,volleys:0};
 }
 reset();
 function show(kind,p,life,extra={}){
  if(effects.length===48)effects.shift();
  effects.push({kind,...origin(p),life,t:life,...extra})
 }
 function nearest(p,range,skip=[]){
  let best=null;
  for(const e of enemies){
   if(!live(e)||skip.includes(e))continue;
   const d=len(p,e);if(d<range&&los(p,e)){best=e;range=d}
  }
  return best
 }
 function hurt(e,n,from){
  if(!on()||!live(e))return;
  const a=Math.atan2(e.y-from.y,e.x-from.x);
  damageEnemy(e,n*S.dmgMul,{quiet:true,noLeech:true,kx:Math.cos(a)*58,ky:Math.sin(a)*58,angle:a});
  show("star",e,.18)
 }
 function area(p,r,n,source){
  show("circle",p,.33,{r});
  for(const e of enemies.slice())if(live(e)&&len(p,e)<=r+e.r&&los(p,e))hurt(e,n,source)
 }
 function visibleEnd(a,b){
  const h=sweepWalls(a.x,a.y,b.x,b.y,4);
  return h?pos(a,Math.atan2(b.y-a.y,b.x-a.x),Math.max(0,len(a,b)*h.t-6)):b
 }
 function lineDamage(a,b,w,n,mode){
  const q=visibleEnd(a,b),x=q.x-a.x,y=q.y-a.y,dd=x*x+y*y||1;
  show(mode,a,.32,{q,w});
  for(const e of enemies.slice()){
   const k=clamp(((e.x-a.x)*x+(e.y-a.y)*y)/dd,0,1);
   if(Math.hypot(e.x-a.x-x*k,e.y-a.y-y*k)<=w+e.r&&los(a,e))hurt(e,n,a)
  }
 }
 function later(t,fn){if(queue.length<32)queue.push({t,fn})}
 function print(p,aim,mul){
  const a=Math.atan2(aim.y-p.y,aim.x-p.x);
  switch(form.id){
   case "melee":
    for(const sign of [-1,1]){
     const x=visibleEnd(p,pos(p,a+sign*Math.PI/2,83)),y=pos(p,a-sign*.24,343);
     lineDamage(x,y,34,25*mul,"cut")
    }break;
   case "ranged":lineDamage(p,pos(p,a,855),15,49*mul,"laser");break;
   case "charge":{
    const d=clamp(len(p,aim),120,455);
    for(let j=-1;j<=1;j++){
     const v=visibleEnd(p,pos(p,a,d+73*j));
     later(.12*(j+1),()=>area(v,94,23*mul,p))
    }break
   }
   case "orbit":
    for(let j=0;j<7;j++)later(j*.083,()=>{
     const v=visibleEnd(p,pos(p,a+Math.sin(j*Math.PI/3)*.55,68+j*39));
     show("saw",v,.28);area(v,68,12*mul,p)
    });break;
   case "stamp":
    for(const t of [0,.26])later(t,()=>{
     const v=visibleEnd(p,aim);
     show("stamp",v,.45);area(v,126,29*mul,p)
    });break
  }
 }
 function cast(p,k,target,scale=1){
  stats.printed[k]++;
  const aim=live(target)&&los(p,target)?target:nearest(p,695);
  if(k===0)print(p,aim?origin(aim):pos(p,player.aim,240),scale);
  if(k===1){
   const caught=[];let start=p;
   for(let i=0;i<5;i++){
    const to=i?nearest(start,284,caught):aim;
    if(!to)break;
    caught.push(to);
    show("stitch",start,.38,{q:origin(to)});
    const first=caught[0];hurt(to,(i?15:25)*scale,start);
    if(i&&to.type!=="boss"&&los(to,first)){
     to.vx+=(first.x-to.x)*2.3;to.vy+=(first.y-to.y)*2.3
    }
    start=origin(to)
   }
   if(!caught.length)show("circle",p,.22,{r:69})
  }
  if(k===2){
   for(let i=0;i<3;i++){
    if(orbs.length>=9)launch(orbs.shift());
    orbs.push({...origin(player),angle:clock*4.8+i*2.094+orbs.length*.14,t:1.85+i*.16,scale,tagged:new Set()})
   }
  }
  beep([560,730,910][k],.08,"triangle",.035,k===1?-300:175)
 }
 function launch(o){
  const e=nearest(o,545);
  if(!e)return;
  show("dart",o,.24,{q:origin(e)});hurt(e,12*o.scale,o)
 }
 function trigger(row,target){
  stats.trigger[row]++;
  const where=origin(player),k=cfg()[row];
  if(trail.length===3)trail.shift();trail.push({p:where,k});
  credit=Math.min(6,credit+1);
  later(.01,()=>cast(where,k,target,row===1?.72:1));
  if(credit===6&&!batch){batch=true;beep(1230,.26,"triangle",.05,200)}
 }
 function strike(e){
  if(!on()||gate>0)return;
  gate=.025;lastHit=clock;
  if(++hit>=3){hit=0;trigger(0,e)}
 }
 function defend(){
  if(!on()||guardCD>0)return false;
  const caught=guard>=1;
  guardCD=caught?2.25:.7;
  if(caught){guard=0;stats.blocked++;show("circle",player,.33,{r:107});beep(950,.2,"triangle",.055,-500)}
  trigger(2,null);return caught
 }
 function release(){
  if(!on()||credit<6)return;
  credit=0;batch=false;stats.volleys++;
  const t=trail.slice(),end=origin(player);
  trail=[];
  for(let i=0;i<t.length;i++){
   const a=t[i].p,b=t[i+1]?.p||end;
   if(len(a,b)>48)lineDamage(a,b,22,32,"laser")
  }
  for(let i=0;i<t.length;i++)later(i*.105,()=>{
   show("stamp",t[i].p,.48,{word:"抄"});cast(t[i].p,t[i].k,null,1.3)
  });
  show("circle",player,.41,{r:210});beep(176,.34,"sawtooth",.056,420);
  for(let i=eprojectiles.length-1;i>=0;i--){
   const b=eprojectiles[i];if(len(b,player)<207&&los(b,player))eprojectiles.splice(i,1)
  }
  if(mail&&live(bossRef))deliver(true)
 }
 function orbit(dt){
  for(let i=orbs.length-1;i>=0;i--){
   const o=orbs[i];o.angle+=dt*5.3;o.t-=dt;
   Object.assign(o,visibleEnd(player,pos(player,o.angle,98)));
   for(let j=eprojectiles.length-1;j>=0;j--){
    const b=eprojectiles[j];
    if(len(b,o)<20+b.r&&los(b,o)){o.t=0;eprojectiles.splice(j,1);stats.redirected++;break}
   }
   if(o.t<=0){orbs.splice(i,1);launch(o);continue}
   for(const e of enemies.slice())if(live(e)&&!o.tagged.has(e.id)&&len(e,o)<e.r+17&&los(o,e)){
    o.tagged.add(e.id);hurt(e,6*o.scale,player)
   }
  }
 }
 function deliver(ok){
  const m=mail;mail=null;
  if(!m||!live(bossRef))return;
  const boss=bossRef;
  if(ok){
   stats.intercepts++;show("dart",m,.4,{q:origin(boss)});show("stamp",boss,.58,{word:"退"});
   boss.weakT=Math.max(2,boss.weakT||0);
   hurt(boss,Math.min(190,boss.maxhp*.042),m);
   energy=weaponStats().manaMax;beep(870,.28,"triangle",.06,430)
  }else{
   stats.misses++;show("stamp",boss,.5,{word:"审"});
   if(boss.bossVariant==="director"){queuePortal("meeting");queuePortal("shooter")}
   else if(boss.bossVariant==="chairman"){queuePortal("thief");queuePortal("kpi")}
   else boss.hp=Math.min(boss.maxhp,boss.hp+Math.min(110,boss.maxhp*.026));
   beep(270,.22,"sawtooth",.034,-108)
  }
 }
 function office(dt){
  if(!live(bossRef)){if(!bossRef||bossRef.hp<=0)mail=null;return}
  const e=bossRef;
  if(!mail){
   work-=dt;if(work>0||len(player,e)>780||!los(player,e))return;
   const a=Math.atan2(e.y-player.y,e.x-player.x);
   let p;
   for(const s of [1,-1,0]){
    p=pos(player,a+s*1.15,195);
    if(p.x>48&&p.y>48&&p.x<WORLD_W-48&&p.y<WORLD_H-48&&!pointInObstacle(p.x,p.y,26)&&los(player,p)&&los(p,e))break;
    p=null
   }
   if(!p)return;
   work=9;mail={...p,t:4,from:p};stats.orders++;beep(816,.21,"sine",.053,328)
  }
  const m=mail;m.t-=dt;
  const f=clamp(1-m.t/3.3,0,1);
  m.x=m.from.x+(e.x-m.from.x)*f;m.y=m.from.y+(e.y-m.from.y)*f;
  if((len(player,m)<64&&los(player,m))||projectiles.some(b=>b.life>0&&len(m,b)<b.r+36&&los(b,m)))deliver(true);
  else if(m.t<=0)deliver(false)
 }
 function move(dt){
  if(!on())return;
  if(!anchor)anchor=origin(player);
  walk=len(player,anchor);
  if(walk>=292){
   anchor=origin(player);walk=0;
   if(guardCD<=0)guard=Math.min(1,guard+.5);
   trigger(1,null)
  }
 }
 function tick(dt){
  if(!on())return;
  clock+=dt;gate-=dt;guardCD-=dt;
  effects=effects.filter(x=>(x.t-=dt)>0);
  const old=queue;queue=[];
  for(const f of old){if(!on())break;if((f.t-=dt)<=0)f.fn();else queue.push(f)}
  if(!on())return;
  orbit(dt);office(dt);
  refresh()
 }
 function refresh(){
  const key=credit+":"+cfg().join("")+":"+!!mail;
  if(key===oldKey)return;
  oldKey=key;
  const btn=$("send34");btn.textContent=credit===6?"E  全员抄送":"E  抄送 "+credit+"/6";
  btn.classList.toggle("ready",credit===6);
  $("set34").textContent="Q  "+cfg().map(i=>recipes[i][0][0]).join("·");
  $("mail34").hidden=!mail;
  if(mail)$("mail34").textContent="截住加急单  /  "+({client:"改稿回血",director:"召集会议",chairman:"招来审计"})[bossRef.bossVariant]
 }

 function draw(){
  const c=ctx;
  function edge(col,w){
   c.strokeStyle=ink;c.lineWidth=w+3;c.stroke();
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function ring(x,y,r,frac,col,w){
   c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+6.283*frac);edge(col,w)
  }
  c.save();c.lineJoin="round";c.lineCap="round";
  if(credit===6){
   c.save();c.globalAlpha=.73;
   for(let i=0;i<trail.length;i++){
    const a=trail[i].p,b=trail[i+1]?.p||player,q=visibleEnd(a,b);
    if(len(a,q)<48)continue;
    c.setLineDash([6,8]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(q.x,q.y);edge(mint,1.5);
    c.setLineDash([]);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(a.x-9,a.y-9,18,18)
   }
   c.restore()
  }
  for(const f of effects){
   const t=f.t/f.life;
   c.save();c.translate(f.x,f.y);c.globalAlpha=Math.min(1,t*2);
   if(f.q){
    const d=len(f,f.q);c.rotate(Math.atan2(f.q.y-f.y,f.q.x-f.x));
    if(f.kind==="cut"||f.kind==="laser"){
     const h=(f.kind==="cut"?44:12)*t;
     c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(d*.54,-h,d,0);c.quadraticCurveTo(d*.26,h*.52,-5,0);
     c.fillStyle=mint;c.fill();edge(paper,1.8)
    }else{
     c.beginPath();c.moveTo(0,0);c.lineTo(d,0);edge(f.kind==="dart"?gold:mint,2.6);
     c.translate(d*(1-t),0);c.rotate(-.32);c.fillStyle=paper;c.fillRect(-8,-5,16,10);
     c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(-8,-5,16,10)
    }
   }else if(f.kind==="circle")ring(0,0,f.r*(1-t*t),1,mint,1+t*3);
   else if(f.kind==="stamp"){
    c.rotate(-.2);const k=1+Math.pow(t,6);c.scale(k,k);
    c.strokeStyle=ink;c.lineWidth=8;c.strokeRect(-26,-26,52,52);
    c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(-26,-26,52,52);
    c.font="bold 40px KaiTi,serif";c.textAlign="center";c.textBaseline="middle";
    c.fillStyle=paper;c.strokeStyle=ink;c.lineWidth=5;
    c.strokeText(f.word||"批",0,2);c.fillText(f.word||"批",0,2)
   }else{
    c.rotate(t*2.3);const saw=f.kind==="saw",n=saw?11:4;
    c.beginPath();
    for(let i=0;i<n;i++){
     c.rotate(6.283/n);c.moveTo(0,9);c.lineTo(saw?12:3,saw?39:12+t*20)
    }
    edge(saw?mint:gold,3)
   }
   c.restore()
  }
  for(const o of orbs){
   c.save();c.translate(o.x,o.y);c.rotate(o.angle);
   c.beginPath();c.moveTo(-10,-13);c.lineTo(9,-17);c.lineTo(7,20);c.lineTo(-4,10);c.closePath();
   c.fillStyle=paper;c.fill();edge(mint,2);c.restore()
  }
  c.save();c.translate(player.x,player.y+5);c.scale(1,.47);
  ring(0,0,44,walk/292,gold,4);if(guard>0)ring(0,0,50,guard,mint,guard===1?4:2);
  c.restore();
  if(mail&&bossRef){
   c.save();c.translate(mail.x,mail.y);c.beginPath();c.moveTo(0,0);c.lineTo(bossRef.x-mail.x,bossRef.y-mail.y);
   c.setLineDash([5,10]);edge(gold,2);c.setLineDash([]);
   ring(0,0,34,clamp(mail.t/4,0,1),gold,3);
   c.rotate(Math.sin(clock*8)*.16);c.fillStyle=gold;c.fillRect(-23,-15,46,30);
   c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(-23,-15,46,30);
   c.beginPath();c.moveTo(-23,-15);c.lineTo(0,3);c.lineTo(23,-15);c.stroke();
   c.fillStyle=ink;c.beginPath();c.arc(0,2,5,0,6.283);c.fill();c.restore()
  }
  c.restore()
 }
 // Only divert the next normal portal when the player has run out of nearby opponents.
 function wavePortal(type){
  if(theme.id!=="boss"&&!endless&&wavePhase()!=="breathing"
     &&enemies.filter(e=>live(e)&&len(player,e)<500).length+portals.filter(e=>len(player,e)<500).length<4){
   const start=rand(0,6.283);
   for(let i=0;i<12;i++){
    const p=pos(player,start+i*2.4,rand(310,405));
    if(p.x<65||p.x>WORLD_W-65||p.y<65||p.y>WORLD_H-65||pointInObstacle(p.x,p.y,40))continue;
    if(portals.every(o=>len(o,p)>110)&&!sweepWalls(player.x,player.y,p.x,p.y,14)){
     queuePortalAt(type,p.x,p.y,false);return
    }
   }
  }
  queuePortal(type)
 }
 function setup(){
  $("wavetimer").insertAdjacentHTML("beforebegin",'<div id="press34"><button id="set34" title="Q · 更换带薪复印流程">Q 复·装·碎</button><button id="send34" title="E · 重放最近三道工序，清除身边敌弹">E 抄送 0/6</button></div>');
  document.body.insertAdjacentHTML("beforeend",'<span hidden id="mail34"></span><dialog id="desk34" aria-labelledby="name34"></dialog>');
  const box=$("desk34");
  function update(){
   for(const b of box.querySelectorAll("[data-row]"))b.setAttribute("aria-pressed",String(cfg()[+b.dataset.row]===+b.dataset.k));
   refresh()
  }
  function open(){
   if(!on()||layoutEditing||buildPanelOpen||detailOpen||rebindWaiting)return;
   resetInputState();state="paused";
   box.innerHTML='<header><small>行政部　/　工单 034</small><b id="name34">带薪复印</b></header>'+
    '<p>每行选一项，可以重复。触发时自动出招。</p>'+
    events.map(([label,note],r)=>'<section><strong>'+label+'<small>'+note+'</small></strong>'+
    recipes.map(([name],k)=>'<button data-row="'+r+'" data-k="'+k+'">'+name+'</button>').join("")+'</section>').join("")+
    '<dl>'+recipes.map(([name,desc],k)=>'<dt>'+name+'</dt><dd>'+(k?desc:types[form.id])+'</dd>').join("")+'</dl>'+
    '<footer>走远填满金环，两次充满青环挡伤。触发 6 次按 E 清弹，重放最近三招，连线切开敌群。</footer><button id="resume34">Q　继续上班</button>';
   update();box.showModal();$("resume34").focus({preventScroll:true})
  }
  function close(){
   if(!box.open)return;
   box.close();resetInputState();state="playing";saveGame("playing");document.activeElement.blur()
  }
  box.addEventListener("cancel",e=>{e.preventDefault();close()});
  box.addEventListener("click",e=>{
   const b=e.target.closest("button");if(!b)return;
   if(b.id==="resume34")return close();
   cfg()[+b.dataset.row]=+b.dataset.k;
   beep(460+90*Number(b.dataset.k),.08,"triangle",.05,100);update()
  });
  $("set34").onclick=open;$("send34").onclick=()=>{release();$("send34").blur()};
  window.addEventListener("keydown",e=>{
   const k=e.key.toLowerCase();
   if(box.open){
    e.stopImmediatePropagation();
    if(k==="q"||k==="escape"){e.preventDefault();if(!e.repeat)close()}
    return
   }
   if(!on()||e.ctrlKey||e.metaKey||e.altKey||rebindWaiting||Object.values(keyBinds).includes(k))return;
   if(k!=="q"&&k!=="e")return;
   e.stopImmediatePropagation();e.preventDefault();
   if(!e.repeat)(k==="q"?open:release)()
  },true)
 }
 return {shieldFactor:()=>clock-lastHit<=2.5?1:.06,setup,reset,move,tick,draw,strike,defend,release,wavePortal,status:()=>({...stats,hit,walk,credit,guard,mail:!!mail,modes:cfg().slice()})}
})();
