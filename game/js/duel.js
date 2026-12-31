'use strict';
const names={nerd:'卷王',bomb:'作业怪',dog:'订书犬',clock:'考勤机',ghost:'点名幽灵'};
function danger(shape,p,a,r,length,time,dmg,label,extra={}){
 const z={shape,x:p.x,y:p.y,a,r,length,t:time,life:time,dmg,label,...extra};zones.push(z);return z
}
function contains(z,p){
 if(z.shape==='ring')return Math.abs(dist(z,p)-z.length)<z.r+p.r;
 if(z.shape==='circle')return dist(z,p)<z.r+p.r;
 const x=p.x-z.x,y=p.y-z.y,l=x*Math.cos(z.a)+y*Math.sin(z.a);
 return l>-p.r&&l<z.length+p.r&&Math.abs(y*Math.cos(z.a)-x*Math.sin(z.a))<z.r+p.r
}
function enemyShot(e,a,speed,dmg=11,kind='pen'){
 let v={kind,x:e.x,y:e.y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,t:4,r:kind==='bomb'?11:7,dmg};
 if(eprojectiles.length<74)eprojectiles.push(v)
}
function fan(e,a,n,speed,width=1.3){
 for(let i=0;i<n;i++)enemyShot(e,a+width*((i+.5)/n-.5),speed)
}
function resolveZones(dt){
 for(const z of zones){
  z.t-=dt;
  if(z.t>0)continue;
  if(contains(z,player)&&(z.through||arena.clear(z,player)))hurt(z.dmg,z.label);
  if(z.breaks)for(let w of [...walls])if(contains(z,{x:w.x+w.w/2,y:w.y+w.h/2,r:w.h/2}))breakWall(w,999);
  if(z.stamp){impact(z,true);effect('seal',z,.48,{r:z.r})}
  else {effect('strike',z,.26,{shape:z.shape,r:z.r,length:z.length,a:z.a});sfx('crack')}
 }
 zones=zones.filter(z=>z.t>0)
}
function approach(e,to,s,dt){
 const goal=arena.waypoint(e,to,clock),a=angle(e,goal);
 if(dist(e,to)>4){move(e,Math.cos(a)*s*dt,Math.sin(a)*s*dt);e.walk+=dt*s*.08}
}
function mob(e,dt){
 const d=dist(e,player),a=angle(e,player),open=arena.clear(e,player,e.type==='bomb'?11:0);
 if(e.queue>0){e.queue-=dt;approach(e,e.line,215,dt);return}
 if(e.act==='rush'){
  if(!move(e,Math.cos(e.dir)*dt*730,Math.sin(e.dir)*dt*730)){e.stun=1.3;e.time=0;impact(e)}
  if(d<e.r+player.r+6)hurt(17,names[e.type]);
  if(e.time<=0)e.act='idle';return
 }
 if(e.act==='wind'){
  if(e.time>0)return;
  e.act='idle';e.cd=2;
  if(e.type==='bomb'){enemyShot(e,e.dir,275,14,'bomb');e.stun=.39}
  else if(e.type==='nerd'||e.type==='dog'){e.act='rush';e.time=e.len/730}
  else if(e.type==='clock'){fan(e,e.dir,9,218,3.2);e.cd=2.6}
  return
 }
 if(d<e.r+player.r&&open)hurt(10,names[e.type]);
 if(e.cd<=0&&open&&d<({nerd:280,dog:370,ghost:445,bomb:430,clock:540})[e.type]){
  e.act='wind';e.time=e.type==='dog'?.43:.72;e.dir=a;e.len=Math.min(d+68,375);
  if(e.type==='ghost'){danger('circle',player,0,85,0,.97,17,'点名',{stamp:true});e.time=.97}
  if(e.type==='nerd'||e.type==='dog'){
   let h=arena.wall(e,Math.cos(a)*e.len,Math.sin(a)*e.len,e.r);
   e.len*=h?h.t:1;
   effect('aim',e,e.time,{a,r:e.r,length:e.len})
  }
  return
 }
 if(!open||d>(e.type==='nerd'||e.type==='dog'?60:255))approach(e,player,e.speed*(law==='rush'?1.2:1),dt)
}
const tests=['尺落','点名','罚站','尺落','追缴','点名'];
const capital=[['收购','盖章','清退','追缴'],['裁员','强制签约','追缴','清退','收购','盖章'],['强制签约','强制加班','裁员','清退','收购','追缴','盖章','裁员']];
function windBoss(e){
 const p=player,k=e.phase,final=room==='board',pattern=final?capital[k-1]:tests;
 const skill=pattern[e.step++%pattern.length],a=angle(e,p);
 e.broken=false;e.skill=skill;e.act='wind';e.dir=a;e.gap=0;e.time=1.02;e.recovery=.54;
 sfx(({'强制签约':'chain','裁员':'blade','尺落':'blade','追缴':'tax','清退':'tax','盖章':'ink','点名':'ink','收购':'court'})[skill]||'warn');
 const seal=(pos,delay,r)=>danger('circle',pos,0,r,0,delay,final?31:22,skill,{stamp:true,breaks:final});
 if(skill==='强制加班'){
  e.time=4.12;e.recovery=1.25;
  e.hand={x:640,y:424,a:-Math.PI/2,r:15,length:678,shape:'lane'};
  sfx('bell');note('996 考勤   /   迎着秒针闪避，或贴近表心',2.4)
 }else if(skill==='强制签约'){
  // Pick a reachable seal. The ribbon can be broken by touching it before the deadline.
  const dir=p.x<640?1:-1;
  const targets=[0,.51,-.51,.94,-.94,1.5,-1.5].map(b=>xy(p,(dir===1?0:Math.PI)+b,296));
  e.deal=targets.filter(v=>v.y>220&&v.y<611&&canStand(v.x,v.y,42)&&arena.clear(p,v,p.r+2))
    .sort((u,v)=>dist(v,e)-dist(u,e))[0];
  if(!e.deal){e.act='rest';e.time=.32;e.cd=.32;return}
  e.time=k===2?1.72:1.37;
  note('强制签约   /   冲进青色「解」印，撕毁合同',e.time);
 }else if(skill==='尺落'||skill==='裁员'){
  // The ruler flashes on the first beat. The actual strike lands a beat late.
  e.time=k===1?1.13:k===2?.87:.69;const l=dist(e,p)+137;
  e.len=Math.min(620,l);let hit=arena.wall(e,Math.cos(a)*e.len,Math.sin(a)*e.len,e.r);
  e.blocked=!!hit;if(hit)e.len*=hit.t;
  danger('lane',e,a,final?61:48,e.len,e.time,final?33:22,skill);
  if(k>=2)seal(xy(e,a,e.len),e.time+.54,114);
  e.recovery=.78
 }else if(skill==='盖章'||skill==='点名'){
  e.time=k>1?1.73:1.52;
  seal(p,.93,116);
  queue(.48,()=>seal(player,.92,106));
  if(k>1)queue(.96,()=>seal(player,.85,100))
 }else if(skill==='收购'||skill==='罚站'){
  // Hostile takeover: three strips are sold. The gap always borders the player.
  const hole=clamp(Math.floor((p.x-38)/301)+(p.x<640?1:-1),0,3);
  e.time=k===1?1.55:1.25;e.recovery=.68;e.gap=188.5+301*hole;
  for(let j=0;j<4;j++)if(j!==hole)danger('lane',{x:188.5+301*j,y:174},Math.PI/2,149,507,e.time,34,skill,{through:true,breaks:final});
  if(k===3)seal(p,.79,80);
  note(final?'地块已售 · 请立即搬离':'走廊罚站 · 留出过道',1.38)
 }else if(skill==='追缴'){
  e.time=1.25;e.recovery=.64;
  const length=clamp(dist(e,p),130,412);
  danger('ring',e,0,62,length,.99,23,skill);
  if(k>=2)danger('circle',e,0,Math.max(46,length-68),0,1.56,26,skill,{stamp:true})
 }else{
  e.time=.86;e.recovery=.78;
  for(let j=0;j<3;j++)danger('lane',e,a+(j-1)*.64,21,1250,e.time,24,skill)
 }
 e.duration=e.time
}
function director(e,dt){
 if(e.shift>0){e.shift-=dt;e.phaseInvulnT=e.shift;return}
 const k=e.phase;
 if(e.act==='rush'){
  const speed=e.len*Math.min(dt,Math.max(0,e.time+dt))/.19;
  if(!move(e,Math.cos(e.dir)*speed,Math.sin(e.dir)*speed)||e.blocked&&e.time<=0){e.broken=true;e.recovery=1.45;e.time=0;sfx('crack');effect('chips',e,.4,{n:13})}
  if(e.time<=0){e.act='rest';e.time=e.recovery}
  return
 }
 if(e.act==='wind'){
  if(e.hand){
   const h=e.hand,progress=clamp01(1-e.time/3);
   h.a=-Math.PI/2+progress*TAU;
   if(progress>0&&Math.floor(12*progress)!==h.beat){h.beat=Math.floor(12*progress);tone(560,245,.12,'square',.034)}
   if(progress>0&&dist(h,player)>60&&contains(h,player)){
    if(!h.crossed)hurt(36,'强制加班');
    h.crossed=true
   }else h.crossed=false;
   if(e.time>0)return;
   e.hand=null;e.broken=true
  }
  if(e.deal){
   if(dist(player,e.deal)<=56){
    e.broken=true;e.deal=null;e.act='rest';e.time=1.48;e.cd=1.81;player.dashCd=0;
    sfx('crack');effect('chips',player,.48,{n:20});note('合同撕毁！趁现在反击',1.2);return
   }
   const a=angle(player,e);move(player,Math.cos(a)*dt*66,Math.sin(a)*dt*66);
   if(e.time<=0){
    const before=player.hp;hurt(39,'强制签约');
    if(player.hp<before){e.hp=Math.min(e.maxHp,e.hp+118);note('违约金被划走了',1)}
    effect('seal',player,.42,{r:110});sfx('crack');e.deal=null;e.act='rest';e.time=.32
   }
   return
  }
  if(e.time>0)return;
  if(e.skill==='清退')fan(e,e.dir,7+2*k,248+k*32,2.93);
  if(e.skill==='尺落'||e.skill==='裁员'){e.act='rush';e.time=.19;return}
  e.act='rest';e.time=e.recovery;return
 }
 if(e.time>0&&e.act==='rest')return;
 e.act='idle';
 if(e.cd<=0){windBoss(e);e.cd=((room==='exam'?2.8:2.64)-.27*k)*(law==='rush'?.82:1);return}
 if(dist(e,player)>122)approach(e,player,e.speed+k*28,dt);
 if(dist(e,player)<e.r+player.r)hurt(18,'贴身碰撞')
}
function enemiesTick(dt){
 for(let e of enemies){
  e.hit=Math.max(0,e.hit-dt);e.spawnT-=dt;e.cd-=dt;e.time-=dt;e.stun-=dt;
  if(e.hp<=0||e.spawnT>0)continue;
  if(e.act!=='wind')e.face=player.x<e.x?-1:1;
  if(e.type==='boss'){director(e,dt);continue}
  if(e.vx||e.vy){move(e,e.vx*dt,e.vy*dt);e.vx*=.88;e.vy*=.88}
  if(e.stun>0)continue;
  mob(e,dt);
  if(e.act!=='idle')continue;
  for(let f of enemies)if(f!==e&&f.hp>0){
   const d=dist(e,f),over=e.r+f.r+4-d;
   if(over>0){const a=angle(f,e);move(e,Math.cos(a)*over*.24,Math.sin(a)*over*.24)}
  }
 }
}
