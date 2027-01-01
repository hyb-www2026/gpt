/* 午夜裁决 v36 · 恶意收购。复写伤害只走 damageEnemy，不能给自己再充能。 */
var carbon34=(()=>{
 "use strict";
 const ink="#221c1a", mint="#70f0d1", paper="#fff2c6", gold="#ffbf57";
 const types={melee:"两道剑气交叉斩过敌群",ranged:"一束贯穿整排的催款激光",charge:"沿准线连炸三处",orbit:"在前方开一组回旋锯",stamp:"向目标连盖两道催办章"};
 let hit,walk,mail,anchor,credit,guard,gate,batch,queue,trail,effects,orbs,work,stats,clock,lastHit,oldKey;
 const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),los=(a,b)=>hasLineOfSight(a.x,a.y,b.x,b.y);
 const pos=(a,ang,d)=>({x:a.x+d*Math.cos(ang),y:a.y+d*Math.sin(ang)});
 const live=e=>e&&e.hp>0&&!(e.phaseInvulnT>0)&&!(e.spawnT>.2);
 const on=()=>state==="playing"&&winTimer<=0&&!!form;
 const origin=a=>({x:a.x,y:a.y});
 const relay=makeRelay36({origin,live,nearest,los,len,show,area,visibleEnd,lineDamage,pos,hurt,print,word});
 function reset(){
  relay.reset();
  hit=walk=guard=gate=clock=0;lastHit=-100;mail=null;anchor=null;batch=false;
  queue=[];effects=[];orbs=[];trail=[];work=2.7;credit=0;oldKey="";
  stats={trigger:[0,0,0],printed:[0,0,0],blocked:0,redirected:0,orders:0,intercepts:0,misses:0,volleys:0};reset35();
 }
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
 function lineDamage(a,b,w,n,mode,collect){
  const q=visibleEnd(a,b),x=q.x-a.x,y=q.y-a.y,dd=x*x+y*y||1;
  show(mode,a,.32,{q,w});
  for(const e of enemies.slice()){
   const k=clamp(((e.x-a.x)*x+(e.y-a.y)*y)/dd,0,1);
   if(Math.hypot(e.x-a.x-x*k,e.y-a.y-y*k)<=w+e.r&&los(a,e)){if(collect)collect.add(e.id);hurt(e,n,a)}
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
 function cast(p,k,target,scale=1,job=null){
  stats.printed[k]++;
  const aim=live(target)&&los(p,target)?target:nearest(p,695);
  if(k===0)print(p,aim?origin(aim):pos(p,player.aim,240),scale);
  if(k===1){
   const caught=[];let start=p;
   for(let i=0;i<5;i++){
    const to=i?nearest(start,284,caught):aim;
    if(!to)break;
    caught.push(to);if(job)job.pins.push(origin(to));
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
    orbs.push({job,center:job?.kind===2?job.p:null,...origin(player),angle:clock*4.8+i*2.094+orbs.length*.14,t:1.85+i*.16,scale,tagged:new Set()})
   }
  }
  beep([560,730,910][k],.08,"triangle",.035,k===1?-300:175)
 }
 function launch(o){
  const e=nearest(o,545);
  if(!e)return;
  show("dart",o,.24,{q:origin(e)});hurt(e,12*o.scale,o)
 }
 const rows=[
  [["签退","命中三次，松开攻击打出存好的招。"],["拉线","离开起点一段距离，短停切开沿途敌人。"],["夺章","靠近金标再按一下攻击，夺盾并弹开敌弹。"]],
  [["复写","复写主武器"],["装订","缝住最多五个目标，向首个目标聚拢。"],["碎纸","纸刃护身，碰到敌弹时回击。"]],
  [["撤回","挪到敌人背后，让回程线再切一刀。"],["转交","冲向另一群怪，转发给最远的目标。"],["留档","原地留下引力印，把追兵引回爆心。"]]
 ];
 const heads=["起手","主招","收招"];
 const pairs=[
  ["印记向你飞回。横移，让回程线穿过另一排怪。","复印件从远处再打一次，适合隔群点杀。","把复印件埋在落点，追兵靠近时再印一次。"],
  ["把装订线扯回身边，最多三条线一起收紧。","最远的目标接班，从那里再串起一群。","在首尾各钉一枚引力印，诱敌踩线。"],
  ["把纸刃一起收回，贴身接住会再扫一圈。","纸刃齐飞，优先追打远处的后排。","纸刃围住落点，停留拦弹后爆开。"]
 ];
 let grabWindow,winding,recent,sample,audit,until,nextTicket,ticket,held,anchorT,finishers,comboCD,signature,caption;
 const cfg=()=>S.carbon35||(S.carbon35=[0,0,0]);
 function reset35(){
  recent=[];sample=0;audit=null;until=4.25;nextTicket=0;ticket=null;held=false;anchorT=0;
  finishers=[];comboCD=0;signature=null;caption="";
  grabWindow=0;winding=0;stats.returned=stats.slingHits=stats.sling=0;stats.styles=[0,0,0];stats.finish=[0,0,0];
  stats.check={warn:0,hit:0,safe:0,void:0}
 }
 function signatureChanged(){
  const row=cfg()[0];
  if(signature===row)return;
  signature=row;grabWindow=0;hit=walk=anchorT=0;held=false;anchor=origin(player);ticket=null;nextTicket=0
 }
 function clean(p,r){
  for(let i=eprojectiles.length-1;i>=0;i--){
   const b=eprojectiles[i];if(len(b,p)<r&&los(p,b))eprojectiles.splice(i,1)
  }
 }
 function trigger(row,target,p){
  const [,k,end]=cfg(),where=origin(p);
  stats.trigger[row]++;stats.styles[row]++;comboCD=.64;
  const to=live(target)&&los(where,target)?target:nearest(where,590);
  const mark=to?origin(to):origin(where);
  relay.proc(where,to);
  if(trail.length===3)trail.shift();trail.push({p:where,k});
  credit=Math.min(6,credit+1);
  if(!batch&&credit===6){batch=true;beep(1180,.2,"triangle",.053,230)}
  const job={k,kind:end,p:mark,src:where,pins:[],skip:to?.id,t:[.91,.58,1.48][end]};
  later(.01,()=>cast(where,k,to,1,job));finishers.push(job);
  if(row===2){guard=1;clean(player,147);show("circle",player,.28,{r:147})}
  if(row===1)lineDamage(where,player,34,31,"laser");
  if(mail&&len(player,mail)<310&&los(player,mail)&&live(bossRef))deliver(true)
 }
 function strike(e){
  if(!on()||gate>0)return;
  relay.strike(e);lastHit=clock;
  if(cfg()[0]!==0||comboCD>0||hit>=3)return;
  gate=.025;
  if(++hit===3)beep(880,.11,"triangle",.05,285)
 }
 function defend(){
  if(!on()||guard<1)return false;
  guard=0;stats.blocked++;show("circle",player,.33,{r:107});beep(950,.2,"triangle",.055,-500);
  return true
 }
 function closeCase(dt){
  for(let i=finishers.length-1;i>=0;i--){
   const f=finishers[i],p=f.p;f.t-=dt;
   if(f.kind===2){
    for(const e of enemies)if(live(e)&&e.type!=="boss"&&len(p,e)<175&&los(p,e)){
     e.vx+=(p.x-e.x)*dt*22;e.vy+=(p.y-e.y)*dt*22
    }
   }
   if(f.t>0)continue;
   finishers.splice(i,1);stats.finish[f.kind]++;
   if(f.kind===0){
    if(f.k===2){
     for(const o of orbs)if(o.job===f){lineDamage(o,player,18,19,"laser");o.t=0}
     area(player,120,28,p)
    }else if(f.k===1&&f.pins.length){
     for(const v of f.pins.slice(0,3))lineDamage(v,player,22,29,"laser")
    }else{lineDamage(p,player,36,48,"cut");area(player,64,14,p)}
   }else if(f.kind===1){
    let pick,reach=0;
    for(const e of enemies)if(live(e)&&e.id!==f.skip){
     const d=len(player,e);if(d<575&&d>reach&&los(player,e)){reach=d;pick=e}
    }
    pick=pick||nearest(player,600);
    if(pick){
     const dest=origin(pick);
     if(f.k===2){for(const o of orbs)if(o.job===f){lineDamage(o,dest,17,20,"dart");o.t=0}}
     else{
      show("dart",player,.25,{q:dest});
      if(f.k===1)cast(dest,1,pick,.85);
      else print(dest,origin(player),.78)
     }
    }
    else show("circle",player,.25,{r:56})
   }else{
    show("stamp",p,.4,{word:"存"});
    if(f.k===1&&f.pins.length>1){
     const end=f.pins[f.pins.length-1];area(end,109,34,p);lineDamage(end,p,28,23,"laser")
    }
    if(f.k===0)print(p,origin(player),.7);
    area(p,143,f.k===2?64:35,p)
   }
  }
 }
 function collectBladeHits(n){
  if(!n)return;
  stats.slingHits+=n;lastHit=clock;
  energy=Math.min(weaponStats().manaMax,energy+4*n);
  shield=Math.min(shieldMax(),shield+Math.min(n*2,6));
  if(cfg()[0]===0&&comboCD<=0)hit=Math.min(3,hit+n)
 }
 function move(dt){
  if(!on()||theme.id==="shop")return;
  signatureChanged();comboCD-=dt;
  const row=cfg()[0],down=attacking();
  // 工牌蓄满收绳后松手，向外弹出扇叶，再沿原路拉回。精力见底时也能靠松手脱围。
  if(down&&form.id==="orbit")winding+=dt;
  if(held&&!down&&form.id==="orbit"&&winding>=.47){
   const swept=new Set();
   const dest=nearest(player,480),source=origin(player);
   const a=dest?Math.atan2(dest.y-player.y,dest.x-player.x):player.aim;
   for(const delta of [-.51,0,.51]){
    const end=visibleEnd(source,pos(source,a+delta,294));
    lineDamage(source,end,26,21,"cut",swept);
    later(.27,()=>{
     const before=swept.size;
     lineDamage(end,player,23,18,"laser",swept);
     collectBladeHits(swept.size-before)
    })
   }
   collectBladeHits(swept.size);clean(player,130);stats.sling++;
  }
  if(row===0){
   if(held&&!down&&hit>=3){
    hit=0;trigger(0,player.aimTarget,player)
   }
  }else if(row===1){
   walk=len(anchor,player);
   if(walk>=225&&!player.moving)anchorT+=dt;else anchorT=0;
   if(anchorT>=.095&&comboCD<=0){
    const a=anchor;anchor=origin(player);walk=anchorT=0;trigger(1,null,a)
   }
  }else{
   nextTicket-=dt;
   grabWindow=down&&!held ? .22:Math.max(0,grabWindow-dt);
   if(!live(ticket)||len(player,ticket)>600||!los(player,ticket))ticket=null;
   if(!ticket&&nextTicket<=0){
    ticket=nearest(player,484);
    if(ticket)nextTicket=.1
   }
   if(ticket&&len(player,ticket)<=ticket.r+74&&comboCD<=0&&grabWindow>0){
    grabWindow=0;trigger(2,ticket,player);ticket=null;nextTicket=1.6
   }
  }
  if(!down)winding=0;held=down
 }
 // Only the positions already printed on the floor can deal damage. No input-pattern checks.
 function review(dt){
  if(theme.id==="shop"||winTimer>0)return;
  if(audit){
   audit.t-=dt;
   if(audit.t>0)return;
   const stamp=audit.points.find(p=>len(p,player)<audit.r&&los(p,player));
   if(stamp){
    stats.check.hit++;show("stamp",player,.5,{word:"扣"});
    hurtPlayer(difficulty==="easy"?16:theme.id==="boss"?Math.min(32,Math.ceil(player.maxhp*.30)):room>=3?30:26,stamp.x,stamp.y,"考勤复查")
   }else{
    stats.check.safe++;
    // 客户签收自己寄出的弹幕。最多回寄八发，飞线和判定都要求无遮挡。
    if(live(bossRef)){
     const client=bossRef;
     let count=0;
     for(let j=eprojectiles.length-1;j>=0&&count<8;j--){
      const b=eprojectiles[j];
      if(!audit.points.some(a=>len(b,a)<audit.r&&los(a,b))||!los(b,client))continue;
      eprojectiles.splice(j,1);stats.returned++;count++;
      const from=origin(b);
      show("dart",from,.32,{q:origin(client)});
      later(.15,()=>{if(live(client)&&los(from,client))hurt(client,25,from)})
     }
     if(count){show("stamp",client,.45,{word:"退"});beep(1050,.28,"triangle",.047,-412)}
    }
    // 把打卡记录退回：沿来路盖章，每只怪只吃一次。
    for(const e of enemies.slice()){
     if(!live(e))continue;
     const spot=audit.points.find(p=>len(e,p)<audit.r+e.r&&los(p,e));
     if(spot)hurt(e,e.type==="boss"?125:67,spot)
    }
    for(let j=0;j<audit.points.length;j+=2){
     const p=audit.points[j];
     show("stamp",p,.35,{word:"驳"});clean(p,audit.r)
    }
    beep(617,.19,"triangle",.045,402);
    if(player.hp>0)healPlayer(difficulty==="easy"?7:4);
    if(trail.length&&credit<6)credit++;
    if(bossRef&&live(bossRef))bossRef.weakT=Math.max(1.4,bossRef.weakT||0)
   }
   audit=null;recent=[];until=theme.id==="boss"?3.85:4.58;sample=0;return
  }
  sample-=dt;
  if(sample<=0){
   sample=.21;recent.push(origin(player));if(recent.length>25)recent.shift()
  }
  until-=dt;
  if(until>0||relay.warning()||waveTimeLeft<2.5||bossRef?.phaseInvulnT>0)return;
  const points=[];
  for(const a of recent.slice().reverse())if(points.every(p=>len(p,a)>70))points.push(a);
  if(!points.length)return;
  const life=room===1?1.95:1.68;
  audit={points,r:room===1?88:99,t:life,life};stats.check.warn++;
  beep(348,.25,"triangle",.075,-180)
 }
 function release(){
  if(!on()||credit<6||!trail.length)return;
  credit=0;batch=false;stats.volleys++;if(audit){audit=null;recent=[];until=4.5;stats.check.void++}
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
   const center=o.center||player;Object.assign(o,visibleEnd(center,pos(center,o.angle,98)));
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
  if(len(player,m)<68&&los(player,m))deliver(true);
  else if(m.t<=0)deliver(false)
 }
 function tick(dt){
  if(!on())return;
  clock+=dt;gate-=dt;
  effects=effects.filter(x=>(x.t-=dt)>0);
  const old=queue;queue=[];
  for(const f of old){if(!on())break;if((f.t-=dt)<=0)f.fn();else queue.push(f)}
  if(!on())return;
  relay.tick(dt,audit);orbit(dt);office(dt);closeCase(dt);review(dt);
  refresh()
 }
 function danger(){
  if(!audit||!on())return;
  const c=ctx,r=audit.r,f=audit.t/audit.life;
  c.save();c.beginPath();
  for(const p of audit.points){c.moveTo(p.x+r,p.y);c.arc(p.x,p.y,r,0,Math.PI*2)}
  c.fillStyle=f<.24?"rgba(245,74,26,.37)":"rgba(168,36,18,.23)";c.fill();
  c.save();c.clip();
  c.beginPath();
  const left=Math.max(0,cam.x-W/cam.zoom),right=cam.x+W/cam.zoom;
  for(let x=left-WORLD_H;x<right;x+=24){c.moveTo(x,0);c.lineTo(x+WORLD_H,WORLD_H)}
  c.strokeStyle="rgba(255,174,115,.29)";c.lineWidth=3;c.stroke();c.restore();
  const n=24;
  c.beginPath();
  for(const p of audit.points){
   for(let i=0;i<n;i++){
    const a=i*6.283/n,q=pos(p,a+.13,r);
    if(audit.points.some(u=>u!==p&&len(u,q)<r-1))continue;
    c.moveTo(p.x+r*Math.cos(a),p.y+r*Math.sin(a));c.arc(p.x,p.y,r,a,a+.246)
   }
  }
  c.lineWidth=5;c.strokeStyle="#48150f";c.stroke();c.lineWidth=2.5;c.strokeStyle=f<.24?"#fff2ba":"#ff6d47";c.stroke();
  c.beginPath();
  for(const p of audit.points){
   const a=7+f*14;c.moveTo(p.x-a,p.y-a);c.lineTo(p.x+a,p.y+a);c.moveTo(p.x+a,p.y-a);c.lineTo(p.x-a,p.y+a)
  }
  c.lineWidth=5;c.strokeStyle="#6c130c";c.stroke();c.lineWidth=2;c.strokeStyle="#ffc993";c.stroke();c.restore()
 }
 function marker(c,a,b,col){
  const q=visibleEnd(a,b);
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(q.x,q.y);c.setLineDash([6,7]);
  c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=1.7;c.stroke();c.setLineDash([])
 }
 function word(c,p,str,col){
  c.font='bold 15px "Microsoft YaHei",sans-serif';c.textAlign="center";c.textBaseline="middle";
  c.strokeStyle=ink;c.lineWidth=4;c.strokeText(str,p.x,p.y);c.fillStyle=col;c.fillText(str,p.x,p.y)
 }
 function front(){
  if(!on()||theme.id==="shop")return;
  const c=ctx;c.save();relay.paint(c);
  if(cfg()[0]===2&&live(ticket)){
   const y=ticket.y-ticket.r-33+4*Math.sin(7*clock);
   word(c,{x:ticket.x,y},len(player,ticket)<=ticket.r+74?"点按夺章":"◆ 夺",gold)
  }
  if((cfg()[0]===0&&hit===3)||(form.id==="orbit"&&winding>=.47&&cfg()[0]!==2))word(c,{x:player.x,y:player.y+49},"松手",gold);
  if(cfg()[0]===1&&walk>=225)word(c,{x:player.x,y:player.y+49},"停步",gold);
  c.restore()
 }
 function indicators(c,ring){
  if(theme.id==="shop")return;
  if(cfg()[0]===1&&anchor){
   marker(c,anchor,player,mint);ring(anchor.x,anchor.y,10,1,mint,2)
  }
  if(cfg()[0]===2&&live(ticket))ring(ticket.x,ticket.y,ticket.r+74,1,gold,2);
  for(const f of finishers){
   if(f.kind===0){
    if(f.k===1&&f.pins.length)for(const pin of f.pins.slice(0,3))marker(c,pin,player,gold);
    else marker(c,f.p,player,gold)
   }
   else if(f.kind===2){ring(f.p.x,f.p.y,143,1,mint,1);ring(f.p.x,f.p.y,34,f.t/1.48,gold,3)}
  }
  c.save();c.translate(player.x,player.y+5);c.scale(1,.47);
  const fill=[hit/3,walk/225,1-nextTicket/1.6][cfg()[0]];
  ring(0,0,44,clamp(fill,0,1),gold,3);if(guard)ring(0,0,50,1,mint,4);
  c.restore()
 }
 function refresh(){
  const hint=relay.warning()||(audit?(theme.id==="boss"?"离开斜纹区 · 退回弹幕  ":"离开斜纹区 · 反盖追兵  ")+audit.t.toFixed(1):mail?"截住金色加急单 · 靠近或出招":"");
  const key=credit+":"+cfg().join("")+":"+hint;
  if(key===oldKey)return;
  oldKey=key;
  const btn=$("send34");btn.textContent=credit===6?"E  全员抄送":"E  抄送 "+credit+"/6";
  btn.classList.toggle("ready",credit===6);
  $("set34").textContent="Q  "+cfg().map((v,i)=>rows[i][v][0][0]).join("·");
  $("mail34").hidden=!hint;$("mail34").textContent=hint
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
  relay.draw(c);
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
  indicators(c,ring);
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
 reset();
 function setup(){
  $("wavetimer").insertAdjacentHTML("beforebegin",'<div id="press34"><button id="set34" title="Q · 改起手、主招和收招">Q 签·复·撤</button><button id="send34" title="E · 重放最近三道工序，清除身边敌弹">E 抄送 0/6</button></div>');
  document.body.insertAdjacentHTML("beforeend",'<span hidden id="mail34"></span><dialog id="desk34" aria-labelledby="name34"></dialog>');
  const box=$("desk34");
  function update(){
   $("preview35").innerHTML=cfg().map((v,i)=>{const [name,desc]=rows[i][v];return "<dt>"+name+"</dt><dd>"+(i===2?pairs[cfg()[1]][v]:i===1&&!v?types[form.id]:desc)+"</dd>"}).join("");
   for(const b of box.querySelectorAll("[data-row]"))b.setAttribute("aria-pressed",String(cfg()[+b.dataset.row]===+b.dataset.k));
   refresh()
  }
  function open(){
   if(!on()||layoutEditing||buildPanelOpen||detailOpen||rebindWaiting)return;
   resetInputState();state="paused";
   box.innerHTML='<header><small>行政部　/　工单 036</small><b id="name34">恶意收购</b></header>'+
    '<p>选一种起手，接一招，再选怎么收尾。</p>'+
    heads.map((label,r)=>'<section><strong>'+label+'</strong>'+
    rows[r].map(([name],k)=>'<button data-row="'+r+'" data-k="'+k+'">'+name+'</button>').join("")+'</section>').join("")+
    '<dl id="preview35"></dl>'+
    relay.notes()+'<footer>考勤穿透普通护盾。跑出斜纹区，沿来路反击并回血。攒满 6 格，按 E 清弹、撕单、重放三招。</footer><button id="resume34">Q　继续上班</button>';
   update();box.showModal();$("resume34").focus({preventScroll:true})
  }
  function close(){
   if(!box.open)return;
   held=false;winding=grabWindow=0;box.close();resetInputState();state="playing";saveGame("playing");document.activeElement.blur()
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
 return {relay,shieldFactor:()=>clock-lastHit<=2.5 ? .24 : .04,danger,front,setup,reset,move,tick,draw,strike,defend,release,wavePortal,status:()=>({...stats,hit,walk,credit,guard,mail:!!mail,modes:cfg().slice(),audit:audit&&{points:audit.points,r:audit.r,t:audit.t},ticket:ticket?.id,finish:stats.finish})}
})();
