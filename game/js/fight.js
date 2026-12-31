'use strict';
let dodgeBuffer=0,attackBuffer=0,wasDown=false,shotTime=0;
function hurt(dmg,what){
 const p=player;if(state!=='playing'||door)return;
 if(p.dash>0&&p.invuln>0&&!p.perfect){
  p.perfect=true;p.dashCd=.42;sfx('coin');effect('word',p,.56,{txt:'擦肩'});
  if(has('guard'))reflect(p,195);if(tweaks)blast(p,168,52,true);
 }
 if(p.invuln>0)return;
 p.hp=Math.max(0,p.hp-dmg);p.invuln=.84;p.hurtT=.34;shake=8;stopTime=.05;sfx('hurt');effect('word',p,.63,{txt:'−'+dmg,hurt:true});
 if(p.hp<=0){
  if(has('debt')){mods.splice(mods.indexOf('debt'),1);credits=Math.floor(credits/2);p.hp=42;p.invuln=2;note('还款成功 · 继续上课')}
  else end(false,what)
 }
}
function damageEnemy(e,d,opt={}){
 if(!e||e.hp<=0||e.spawnT>0||e.phaseInvulnT>0||state!=='playing')return;
 const chief=e.type==='boss';
 if(chief){
  // A volley hitting at several angles can't cash out every pellet on a single large target.
  if(e.volley>clock)d*=.27;
  else e.volley=clock+.086;
  d*=e.act==='rest'?(e.broken?1.68:1.24):(room==='board'?.24:.41);
 }

 e.hp-=d;e.hit=.125;
 if(!opt.quiet)chain33.hit(e,d);
 if(!chief){e.vx+=opt.kx||0;e.vy+=opt.ky||0}
 if(!opt.quiet)impact(e,d>=62);
 if(chief){
  const total=room==='board'?3:2;
  if(e.phase<total&&e.hp<=e.maxHp*(1-e.phase/total)){
   e.hp=e.maxHp*(1-e.phase/total);e.phase++;e.hand=e.deal=null;e.broken=false;e.shift=e.phaseInvulnT=1.68;e.step=0;e.time=0;e.cd=1.84;e.act='idle';
   eprojectiles=[];zones=[];tasks=[];projectiles=[];chain33.reset();musicChange();sfx('bell');
   if(room==='board'&&e.phase===3){for(const w of [...walls])breakWall(w,999)}
   return
  }
 }
 if(e.hp>0)return;
 e.hp=0;kills++;credits+=chief?32:e.type==='clock'?10:4;
 effect('chips',e,chief?1.3:.49,{n:chief?35:12});sfx('crack');

 if(has('fuse')&&!chief)queue(.14,()=>blast(e,114,32,true));
 if(chief){e.hand=e.deal=null;zones=[];eprojectiles=[];tasks=[];shake=9;stopTime=.15;door=1.5;effect('seal',e,1.32,{r:156})}
}
function blast(p,r,d,quiet=false){
 effect('boom',p,.38,{r});impact(p,true);
 for(const e of enemies)if(dist(e,p)<=r+e.r&&arena.clear(p,e)){
  let a=angle(p,e);damageEnemy(e,d,{quiet,kx:Math.cos(a)*250,ky:Math.sin(a)*250})
 }
}
function reflect(p,r){
 for(const b of eprojectiles)if(b.t>0&&dist(b,p)<r&&arena.clear(p,b)){
  b.t=0;shot(b,Math.atan2(-b.dy,-b.dx),28,'paper',2)
 }
}
function shot(p,a,d,kind='blade',pierce=0,q=0){
 const v=kind==='cannon'?570:kind==='lead'?1280:750;
 const b={x:p.x,y:p.y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,dmg:d,r:kind==='cannon'?10:kind==='blade'?12:5,kind,t:kind==='blade'?.49:1.42,pierce,q,age:0,hit:new Set()};
 if(projectiles.length<96)projectiles.push(b)
}
function swing(p,a,n,mult){
 const r=n===2?154:124;
 effect('cut',p,.255,{a,r,flip:n===1});
 for(let e of enemies)if(dist(p,e)<r+e.r&&Math.abs(diff(a,angle(p,e)))<1.44&&arena.clear(p,e)){
  damageEnemy(e,(n===2?66:38)*mult,{kx:Math.cos(a)*165,ky:Math.sin(a)*165});
  if(!e.phaseInvulnT&&e.type!=='boss')e.stun=.105
 }
 reflect(p,r);
 shot(p,a,23*mult,'blade',3);
 if(has('split'))for(let dir of [-.46,.46])shot(p,a+dir,14*mult,'blade',2)
}
function cast(p,id,a,n,q,mult){
 if(id==='melee')swing(p,a,n,mult);
 if(id==='ranged'||id==='charge'){
  const sniper=id==='ranged',kind=sniper?'lead':'cannon',d=(sniper?22+q*84:32+q*78)*mult;
  shot(p,a,d,kind,sniper?6:0,q);
  if(has('split'))for(const side of [-.29,.29])shot(p,a+side,d*.55,kind,sniper?3:0,q*.63)
 }
 if(id==='stamp'){
  const marked=new Set();
  for(const offset of has('split')?[0,-1.02,1.02]:[0]){
   let spot=xy(p,a+offset,70);
   if(!arena.clear(p,spot))spot={x:p.x,y:p.y};
   effect('seal',spot,.285,{r:112});
   for(const e of enemies)if(dist(e,spot)<=114+e.r&&arena.clear(spot,e)&&arena.clear(p,e)){
    if(marked.has(e))continue;marked.add(e);e.stampMarks++;damageEnemy(e,25*mult);
    if(e.stampMarks>=3){e.stampMarks=0;blast(e,138,84*mult);reflect(e,156)}
   }
   for(const w of [...walls])if(QW.Utils.circleRect(spot.x,spot.y,90,w))breakWall(w,28)
  }
 }
 if(id==='orbit'){blast(p,206,(27+q*50)*mult);reflect(p,206);
  for(let e of enemies)if(e.type!=='boss'&&dist(e,p)<230&&arena.clear(p,e)){e.vx=(p.x-e.x)*3;e.vy=(p.y-e.y)*3}
 }
}
function swingNow(p,id,q){
 const a=p.aim,n=meleeStep,period=({melee:n===2?.475:.31,charge:.52,ranged:.25,orbit:1.08,stamp:.36})[id];
 p.swingDur=p.swingT=period;p.cd=period;lastMeleeStep=n;shotTime=clock;
 if(id==='melee')meleeStep=(n+1)%3;
 fireSound32(id,q,n);let delay=id==='melee'?.072:.022;
 const where={x:p.x,y:p.y};queue(delay,()=>{
  const far=opposite(p);
  cast(p,id,a,n,q,1);
  if(far&&['melee','stamp','orbit'].includes(id))cast(far,id,a,n,q,1)
 });
 if(has('echo')||law==='rush')queue(delay+.27,()=>cast(where,id,a,n,q,.5));
 if(p.shadow){const shadow=p.shadow;p.shadow=null;queue(delay+.08,()=>cast(shadow,id,a,n,q,.8))}
 if(has('plant')){const t=p.aimTarget;if(t){const pos={x:t.x,y:t.y};effect('trap',pos,.7,{r:98});queue(.7,()=>blast(pos,98,34,true))}}
}
function orbit(p,dt){
 const n=has('split')?6:3;
 for(let i=0;i<n;i++){
  const b=xy(p,orbitAngle+TAU*i/n,orbitRScale*103);
  if(!arena.clear(p,b))continue;
  for(const e of enemies)if(dist(b,e)<e.r+24&&(e.nextBlade||0)<=clock&&arena.clear(b,e)){e.nextBlade=clock+.135;damageEnemy(e,23)}
  for(const w of [...walls])if(QW.Utils.circleRect(b.x,b.y,20,w)&&!w.blink)breakWall(w,14)
 }
}
function playPlayer(dt){
 const p=player,id=form.id;
 for(const k of ['dash','dashCd','cd','invuln','hurtT','swingT'])p[k]=Math.max(0,p[k]-dt);
 let dx=+keys.has('KeyD')-keys.has('KeyA')+ +keys.has('ArrowRight')-keys.has('ArrowLeft')+stick.x,
 dy=+keys.has('KeyS')-keys.has('KeyW')+ +keys.has('ArrowDown')-keys.has('ArrowUp')+stick.y;
 const norm=Math.max(1,Math.hypot(dx,dy));dx/=norm;dy/=norm;
 const mouseAim=Math.atan2(mouse.y+cam.y-p.y,mouse.x+cam.x-p.x);
 const score=e=>dist(e,p)+(mouse.active?Math.abs(diff(mouseAim,angle(p,e)))*350:0)-(e===boss?75:0);
 if(aimLock?.hp<=0)aimLock=null;
 p.aimTarget=enemies.filter(e=>e.spawnT<=0&&!(e.phaseInvulnT>0)&&arena.clear(p,e)).sort((a,b)=>score(a)-score(b))[0]||null;
 if(aimLock&&arena.clear(p,aimLock))p.aimTarget=aimLock;
 if(p.aimTarget&&(!mouse.active||aimLock||Math.abs(diff(mouseAim,angle(p,p.aimTarget)))<.3||keys.has('KeyJ')))p.aim=angle(p,p.aimTarget);
 else if(mouse.active)p.aim=mouseAim;
 else if(dx||dy)p.aim=Math.atan2(dy,dx);
 p.face=Math.cos(p.aim)<0?-1:1;
 if(dodgeBuffer>0&&!p.dashCd){
  dodgeBuffer=0;p.perfect=false;p.dash=law==='ghost'?.115:.16;p.dashCd=law==='rest'?.99:.74;p.invuln=Math.max(p.invuln,.208);
  const gate=opposite(p);
  if(gate){p.x=gate.x;p.y=gate.y;updateCamera(1);effect('chips',p,.4,{n:12});sfx('page')}
  p.dd=dx||dy?Math.atan2(dy,dx):p.aim;p.cd=Math.min(p.cd,.17);
  if(has('shadow')||law==='ghost')p.shadow={x:p.x,y:p.y};sfx('dash');effect('dash',p,.27,{a:p.dd})
 }
 dodgeBuffer-=dt;
 if(p.dash){
  let k=900*(.58+.85*p.dash/.16);p.vx=Math.cos(p.dd)*k;p.vy=Math.sin(p.dd)*k;
  if(has('slide'))for(let e of enemies)if(dist(e,p)<44+e.r&&arena.clear(p,e)&&!(e.dashTick>clock)){damageEnemy(e,45);e.dashTick=clock+.23}
 }else{
  p.vx+=(dx*294-p.vx)*Math.min(1,dt*25);p.vy+=(dy*294-p.vy)*Math.min(1,dt*25)
 }
 move(p,p.vx*dt,p.vy*dt);p.walkT+=Math.hypot(p.vx,p.vy)*dt*.052;
 if(clock-shotTime>.86)meleeStep=0;
 let held=attacking(),press=held||attackBuffer>0;
 if(!p.cd&&!p.dash){
  if(['charge','ranged','orbit'].includes(id)){
   if(press){charging=true;charge=Math.min(1.5,charge+dt);snipeCharge=clamp01(charge/.55);attackBuffer=0}
   if(charging&&id==='orbit'){
    orbitRScale=1.32+.17*Math.sin(clock*4);orbitAngle+=dt*8;orbit(p,dt)
   }
   if(charging&&(!held||charge>=1.48)){
    swingNow(p,id,id==='ranged'?snipeCharge:chargeFracNow());charge=snipeCharge=0;charging=false;orbitRScale=.65
   }
  }else if(press){attackBuffer=0;swingNow(p,id,1)}
 }
 if(law==='rest'&&!press&&!charging&&clock-shotTime>.5&&Math.floor(clock*4)>Math.floor((clock-dt)*4))p.hp=Math.min(100,p.hp+1);attackBuffer-=dt;wasDown=held;
}
function projectilesTick(dt){
 for(const b of [...projectiles,...eprojectiles]){
  if(b.t<=0)continue;
  travel(b);
  const own=!!b.hit,dx=b.dx*dt,dy=b.dy*dt,h=arena.wall(b,dx,dy,b.r);
  let t=h?h.t:1;b.age=(b.age||0)+dt;b.t-=dt;
  if(own){
   let picks=[];
   for(let e of enemies)if(e.hp>0&&e.spawnT<=0&&!b.hit.has(e)){
    let k=arena.circle(b,dx,dy,e,e.r+b.r);if(k<t&&arena.clear(b,e))picks.push([k,e])
   }
   for(const [k,e] of picks.sort((u,v)=>u[0]-v[0])){
    b.hit.add(e);
    if(b.kind!=='cannon')damageEnemy(e,b.dmg*(b.kind==='blade'?1-b.age*1.37:1),{kx:b.dx*.1,ky:b.dy*.1});
    if(b.pierce--<=0){t=k;b.t=0;break}
   }
  }else{
   let k=arena.circle(b,dx,dy,player,b.r+player.r);
   if(k<t&&arena.clear(b,player)){t=k;hurt(b.dmg,b.kind==='bomb'?'作业轰炸':'红笔批注');b.t=0}
  }
  b.x+=dx*t;b.y+=dy*t;
  if(h&&t===h.t){
   b.t=0;effect('chips',b,.24,{n:4});
   const w=walls.find(w=>QW.Utils.circleRect(b.x,b.y,b.r+.8,w));
   if(w&&own)breakWall(w,b.dmg)
  }
  if(b.t<=0&&b.kind==='cannon'){blast(b,85+83*b.q,b.dmg);if(b.q>.88)reflect(b,168)}
  if(b.t<=0&&b.kind==='bomb')fan(b,0,6,168,TAU)
 }
 projectiles=projectiles.filter(b=>b.t>0);eprojectiles=eprojectiles.filter(b=>b.t>0)
}
function step(dt){
 sceneTime+=dt;
 if(state==='wipe'){if(sceneTime>.36){let f=wipe;wipe=null;f();wind=.38;sceneTime=0}return}
 if(state!=='playing')return;
 if(stopTime>0){stopTime-=dt;return}
 if(fold&&(fold.ttl-=dt)<=0)fold=null;foldCD=Math.max(0,foldCD-dt);
 clock+=dt;stopCool-=dt;wind=Math.max(0,wind-dt);shake=Math.max(0,shake-dt*32);toastT-=dt;
 for(let w of walls)w.blink=Math.max(0,(w.blink||0)-dt);
 for(let i of items)i.cd=Math.max(0,(i.cd||0)-dt);
 fx=fx.filter(f=>(f.t-=dt)>0);
 if(door>0){door-=dt;if(door<=0)cleared();return}
 if(entered>0){entered-=dt;return}
 playPlayer(dt);runTasks(dt);enemiesTick(dt);resolveZones(dt);projectilesTick(dt);chain33.tick(dt);
 enemies=enemies.filter(e=>e.hp>0);updateCamera(dt);
 if(state!=='playing'||boss)return;
 spawn-=dt;
 if(room==='study')stageAdvance(dt);else if(spawns.length&&(spawn<=0||!enemies.length))wave();
 if(!spawns.length&&!enemies.length){door=.75;eprojectiles=[];zones=[]}
}
