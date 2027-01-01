"use strict";
/* 午夜裁决 · 盖章接力。每次主动起手产生一条有限的工单，所有分支共用同一预算。 */
function makeRelay36({origin,live,nearest,los,len,show,area,visibleEnd,lineDamage,pos,hurt,print,word}){
 const books={
  press:["影印室","架复印机，连放两次武器"],
  pull:["兼并部","吸住一群，下一招从爆心打出"],
  saw:["裁员办","收刀回身，沿路横切"],
  hunt:["猎头组","把下一招快递到最远的敌人"],
  fork:["分公司","后招左右分叉，末位双发"],
  shred:["碎钞机","爆出十刃，贴脸攒射"],
  rail:["封账处","拉出拦弹电网，沿线索敌追击"],
  claim:["索赔科","偷走敌弹，改成追踪索赔单"]
 };
 const desc=id=>books[id][1], title=id=>books[id][0];
 const owned=()=>S?.relay36||[];
 function deck(n){
  const pool=Object.keys(books).filter(k=>!owned().includes(k));
  const rng=makeRng(runSeedStr+"|departments|"+n+"|"+owned().join("-"));
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  // 首次岔路保证有一条能凑成组合，另外两条保留随机性。
  if(n===2&&owned().length===1){
   const start=owned()[0],index=pool.findIndex(k=>duos[k+"_"+start]||duos[start+"_"+k]);
   if(index>=0){
    const target=duos[pool[index]+"_"+start]?1:2;
    [pool[index],pool[target]]=[pool[target],pool[index]]
   }
  }
  return pool
 }
 const duos={pull_shred:["破产清算","爆钞后十刃反卷"],hunt_saw:["空降裁员","快递落地，剪出两道侧刃"],press_fork:["连锁开店","两侧加开复印机"],rail_claim:["强制执行","电网拦住的子弹也会反射"]};
 function bonuses(ids){
  return ids.map((id,i)=>duos[ids[i-1]+"_"+id]).filter(Boolean)
 }
 const build=(ids=owned())=>ids.map(title).join(" → ");
 const insert=(ids,id,risk)=>risk?[id,...ids]:[...ids,id];
 function offer(btn,n,i,kind){
  if(drill32||n>4||(n===1&&owned().length))return;
  const risk=kind==="risk",id=deck(n)[i];if(!id)return;
  const seq=insert(owned(),id,risk);
  const slot=btn.querySelector(n===1?".lawjoke33":".aside33");
  slot.className="gift36";
  const duo=risk?duos[id+"_"+seq[1]]:duos[seq[seq.length-2]+"_"+id];
  slot.innerHTML="<b>"+(risk?"抢先 · ":"")+title(id)+"</b>"+desc(id)+(duo?'<br>★ '+duo[1]:"");
  btn.dataset.gift=id;
  if(duo){btn.dataset.duo=duo[0];slot.querySelector("b").textContent=title(id)+" · "+duo[0]}
  btn.title=build(seq)+(duo?" · "+duo.join(" "):"")+"\n"+btn.title;
  if(risk)btn.querySelector(".costline").textContent="插到首位 · 本房追加裁员红线";
  if(n>1){
   const prev=$("routesub"),before=prev.textContent;
   const preview=()=>prev.textContent=build(seq);
   const clear=()=>prev.textContent=before;
   btn.addEventListener("mouseenter",preview);btn.addEventListener("focus",preview);
   btn.addEventListener("mouseleave",clear);btn.addEventListener("blur",clear)
  }
 }
 function take(btn,n,risk=false){
  const id=btn.dataset.gift;
  if(!id||owned().includes(id)||!Object.hasOwn(books,id))return;
  S.relay36=insert(owned(),id,risk);
  S.risk36=risk?n:0
 }
 function notes(){
  if(!owned().length)return "";
  return '<div class="page36"><b>本局接力 · 起手后按顺序发动</b>'+owned().map(id=>"<div>"+title(id)+"　"+desc(id)+"</div>").join("")+bonuses(owned()).map(d=>"<b>★ "+d.join(" · ")+"</b>").join("<br>")+'</div>'
 }
 let returns,nodes,lines,delay,cd,hits,orders,report;
 function reset(){
  returns=[];nodes=[];lines=[];delay=3.1;cd=0;hits=0;orders=0;
  report={runs:0,solo:0,used:{},cuts:0,escapes:0,failed:0,grabbed:0,duos:0}
 }
 function spawn(ids,p,a,scale,job,parent){
  if(!ids.length||job.count>=9||nodes.length>=20)return;
  const [id,...rest]=ids;
  job.count++;report.used[id]=(report.used[id]||0)+1;
  const life={press:1.04,pull:.68,saw:.55,hunt:.27,fork:.24,shred:.33,rail:.79,claim:.64}[id];
  const n={...origin(p),id,a,scale,job,rest,life,t:0,bag:[],fired:0};
  if(parent&&duos[parent.id+"_"+id]){
   n.pair=parent.id+"_"+id;report.duos++;
   if(n.pair==="rail_claim")n.bag=parent.bag.slice();
   if(n.pair==="press_fork"){
    for(const sign of [-1,1])spawn(["press"],visibleEnd(n,pos(n,a+sign*1.24,128)),a,.52*scale,job)
   }
  }
  if(id==="hunt"){
   let d=0;
   for(const e of enemies)if(live(e)&&len(p,e)>d&&len(p,e)<548&&los(p,e)){d=len(p,e);n.to=origin(e)}
   n.to=n.to||visibleEnd(p,pos(p,a,145));show("dart",p,life,{q:n.to})
  }
  if(id==="fork")n.forks=[-1,1].map(s=>visibleEnd(n,pos(n,a+1.24*s,128)));
  nodes.push(n)
 }
 function proc(p,target,solo=false){
  const ids=owned();if(!ids.length||theme.id==="shop")return;
  if(solo){report.solo++}else{report.runs++;cd=.6;hits=0}
  const to=target&&los(p,target)?target:nearest(p,530);
  const a=to?Math.atan2(to.y-p.y,to.x-p.x):player.aim;
  let start=to?origin(to):visibleEnd(p,pos(p,a,146));
  if(ids[0]==="press"||ids[0]==="hunt")start=origin(p);
  spawn(solo?ids.slice(0,1):ids,start,a,solo ? .55 : 1,{count:0,full:!solo});
  if(!solo)beep(365,.13,"triangle",.047,480)
 }
 function strike(e){
  if(!owned().length)return;
  if(++hits>=4&&cd<=0){proc(player,e,true);hits=0;cd=.54;}
 }
 function finish(n){
  const {id,scale:s,a}=n;
  const next=(p,k=s)=>spawn(n.rest,p,a,k,n.job,n);
  let out=origin(n);
  if(n.pair==="hunt_saw"){
   for(const sign of [-1,1])lineDamage(n,visibleEnd(n,pos(n,n.a+sign*1.12,248)),31,30*s,"cut")
  }
  if(n.pair==="pull_shred")n.rebound=[];
  if(!n.rest.length&&!n.job.landed&&n.job.full&&n.job.count>1){
   n.job.landed=true;feedback("medium",n.x,n.y,"#ffc555",{parts:6,stop:.03,trauma:.11});
   beep(148,.19,"triangle",.09,-86);show("stamp",n,.35,{word:"裁"})
  }
  if(id==="pull"){area(n,142,42*s,n);show("stamp",n,.31,{word:"并"})}
  if(id==="saw"||id==="rail"){
   out=visibleEnd(n,player);
   lineDamage(n,out,id==="rail"?24:48,(id==="rail"?35:51)*s,id==="rail"?"laser":"cut");
   if(id==="saw")area(out,93,19*s,n);
   if(id==="rail")out=origin(nearest(out,224)||out)
  }
  if(id==="hunt"){out=n.to;area(out,92,32*s,n)}
  if(id==="shred"){
   const seen=new Set();
   for(let j=0;j<10;j++){
    const q=visibleEnd(n,pos(n,a+j*Math.PI/5,213));show("dart",n,.31,{q});if(n.rebound)n.rebound.push(q);
    for(const e of enemies.slice()){
     if(!live(e)||!los(n,e))continue;
     const rel=Math.atan2(e.y-n.y,e.x-n.x)-a-j*Math.PI/5,d=len(n,e);
     if(d*Math.cos(rel)>=0&&d<=len(n,q)+e.r&&Math.abs(d*Math.sin(rel))<e.r+10){
      hurt(e,(seen.has(e.id)?5:20)*s,n);seen.add(e.id)
     }
    }
   }
  }
  if(id==="claim"){
   for(const q of n.bag.concat([origin(n)])){
    const e=nearest(q,493);
    if(e){show("dart",q,.32,{q:origin(e)});hurt(e,23*s,q);out=origin(e)}
   }
  }
  if(id==="fork"){
   for(const q of n.forks){
    lineDamage(n,q,21,19*s,"laser");
    if(n.rest.length)next(q,s*.67);
    else print(q,origin(nearest(q,460)||pos(q,n.a,160)),.39*s)
   }
   return
  }
  if(n.rebound)returns.push({t:.32,p:origin(n),points:n.rebound,s});
  next(out)
 }
 function work(dt){
  cd-=dt;
  for(let i=returns.length-1;i>=0;i--){
   const r=returns[i];r.t-=dt;
   if(r.t<=0){returns.splice(i,1);for(const q of r.points)lineDamage(q,r.p,11,7*r.s,"dart")}
  }
  for(let i=nodes.length-1;i>=0;i--){
   const n=nodes[i];n.t+=dt;
   if(n.id==="press"&&n.fired<2&&n.t>=.12+.55*n.fired){
    n.fired++;
    const e=nearest(n,544);
    print(n,e?origin(e):pos(n,n.a,220),n.scale*.48)
   }
   if(n.id==="pull"){
    for(const e of enemies)if(live(e)&&e.type!=="boss"&&len(n,e)<217&&los(n,e)){
     e.vx+=(n.x-e.x)*dt*35;e.vy+=(n.y-e.y)*dt*35
    }
   }
   if(n.id==="claim"||n.id==="rail"){
    const q=n.id==="rail"?visibleEnd(n,player):n;
    const dx=q.x-n.x,dy=q.y-n.y;
    for(let j=eprojectiles.length-1;j>=0&&n.bag.length<6;j--){
     const b=eprojectiles[j],k=clamp(((b.x-n.x)*dx+(b.y-n.y)*dy)/(dx*dx+dy*dy||1),0,1);
     if(Math.hypot(n.x+dx*k-b.x,n.y+dy*k-b.y)<(n.id==="rail"?25:175)&&los(n,b)){
      n.bag.push(origin(b));eprojectiles.splice(j,1);report.grabbed++;show("star",b,.16)
     }
    }
   }
   if(n.t>=n.life){nodes.splice(i,1);finish(n)}
  }
 }
 // 高危合同与首领共享裁员线。只检查已经冻结在场上的红区，金色缺口可以偷一次接力。
 function tick(dt,audit){
  work(dt);
  const boss=bossRef&&bossRef.hp>0,risk=S.risk36===room&&room>0;
  if(!boss&&!risk||winTimer>0){lines=[];return}
  if(!lines.length){
   delay-=dt;if(delay>0||audit||waveTimeLeft<2.6||boss&&bossRef.phaseInvulnT>0)return;
   const second=boss&&bossRef.hp<bossRef.maxhp*.52;
   const vertical=boss&&bossRef.bossVariant==="director"?true:orders%2===0;
   const life=(difficulty==="easy"?1.94:second?1.39:1.63);
   orders++;report.cuts++;
   const axis=vertical?"x":"y",cross=vertical?"y":"x";
   const notchFor=(axis,cross)=>{
    const hi=(cross==="x"?WORLD_W:WORLD_H)-84;
    for(const off of [175,-175,128,-128,243,-243]){
     const v=player[cross]+off*(orders%2?1:-1);
     if(v<84||v>hi)continue;
     const dest={[axis]:player[axis],[cross]:v};
     if(!pointInObstacle(dest.x,dest.y,22)&&!sweepWalls(player.x,player.y,dest.x,dest.y,18))return v
    }
    return player[cross]
   };
   const notch=notchFor(axis,cross);
   lines=[{axis,cross,at:player[axis],notch,life,t:life,w:second?127:104}];
   if(second||boss&&bossRef.bossVariant==="chairman")lines.push({axis:cross,cross:axis,at:player[cross],notch:notchFor(cross,axis),life,t:life,w:83});
   beep(250,.3,"sawtooth",.055,-94);return
  }
  for(const l of lines)l.t-=dt;
  if(lines[0].t>0)return;
  const within=l=>Math.abs(player[l.axis]-l.at)<l.w;
  const failed=lines.some(l=>within(l)&&Math.abs(player[l.cross]-l.notch)>62);
  if(failed){
   report.failed++;hurtPlayer(difficulty==="easy"?18:boss?39:28,player.x,player.y,"裁员红线")
  }else if(lines.some(within)){
   report.escapes++;cd=0;proc(player,boss?bossRef:null);show("stamp",player,.38,{word:"留"})
  }
  lines=[];delay=failed&&difficulty!=="easy"?1.25:boss?2.85:5.4
 }
 function draw(c){
  c.save();
  for(const n of nodes){
   const f=n.t/n.life,angle=n.a+f*3.14;
   if(n.id==="rail"||n.id==="saw"){
    const q=visibleEnd(n,player);c.beginPath();c.moveTo(n.x,n.y);c.lineTo(q.x,q.y);
    c.strokeStyle="#1d2332";c.lineWidth=5;c.stroke();c.strokeStyle="#ffc653";c.lineWidth=2;c.stroke()
   }
   c.save();c.translate(n.x,n.y);
   if(n.id==="hunt")c.translate((n.to.x-n.x)*f,(n.to.y-n.y)*f);
   c.strokeStyle="#17242a";c.lineWidth=3;
   c.fillStyle="#ffcf60";
   if(n.id==="press"){
    c.translate(0,-12);c.fillStyle="#76eccf";c.fillRect(-18,-16,36,29);c.strokeRect(-18,-16,36,29);
    c.fillStyle="#fff6d6";c.fillRect(-11,-28,22,18);c.strokeRect(-11,-28,22,18);
    c.fillStyle="#243634";c.fillRect(-13,1,26,5)
   }else if(n.id==="pull"||n.id==="claim"){
    c.rotate(angle);c.scale(1,.72);c.fillStyle=n.id==="pull"?"#261939aa":"#17473b6b";
    c.beginPath();c.arc(0,0,(1-f)*75+30,0,Math.PI*2);c.fill();
    c.strokeStyle=n.id==="pull"?"#dcacff":"#69f9e6";
    for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.arc(0,0,(1-f)*75+30,0,1.52);c.stroke()}
   }else{
    c.rotate(angle*2);
    if(n.id==="shred"){for(let j=0;j<10;j++){c.rotate(.6283);c.fillStyle="#ffdc79";c.fillRect(-6,18+f*22,12,22);c.strokeRect(-6,18+f*22,12,22)}}
    else if(n.id==="fork"){for(const k of [-1,1]){c.beginPath();c.moveTo(0,0);c.lineTo(22*k,-22);c.lineTo(30*k,-10);c.lineTo(36*k,-43);c.lineTo(6*k,-30);c.lineTo(15*k,-27);c.closePath();c.fill();c.stroke()}}
    else
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-6);c.lineTo(7,-32);c.lineTo(16,-17);c.closePath();c.fill();c.stroke()}
   }
   c.restore();
  }
  c.restore()
 }
 function paint(c){
  for(const l of lines){
   c.save();if(l.axis==="y")c.transform(0,1,1,0,0,0);
   c.translate(l.at,0);const h=l.axis==="x"?WORLD_H:WORLD_W,f=l.t/l.life;
   for(const [a,b] of [[0,l.notch-62],[l.notch+62,h]]){
    c.fillStyle=f<.2?"#ff391d70":"#bd231735";c.fillRect(-l.w,a,l.w*2,b-a);
    c.lineWidth=3;c.strokeStyle="#ff7054";c.strokeRect(-l.w,a,l.w*2,b-a);
    c.fillStyle="#ffdb9c";c.fillRect(-l.w*f,a,2,b-a);c.fillRect(l.w*f,a,2,b-a)
   }
   c.strokeStyle="#83ffe5";c.setLineDash([9,7]);c.strokeRect(-l.w,l.notch-62,l.w*2,124);c.restore();
   word(c,l.axis==="x"?{x:l.at,y:l.notch}:{x:l.notch,y:l.at},"留任","#96ffe7")
  }
 }
 reset();
 return {offer,take,build,notes,reset,tick,draw,paint,strike,proc,warning:()=>lines.length?"穿盾 · 离开红带或抢虚线缺口 "+Math.max(0,lines[0].t).toFixed(1):"",status:()=>({...report,chain:owned().slice(),nodes:nodes.length,lines:lines.map(l=>({...l}))})}
}
