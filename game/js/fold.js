'use strict';
// 同一对折口用于行走、近战、弹道。敌方通行不会转为己方伤害。
let fold=null,foldCD=0;
const planBox={x:109,y:91,k:1062/3240};
function mapPoint(p){return {x:(p.x-planBox.x)/planBox.k,y:(p.y-planBox.y)/planBox.k}}
function paperMap(){
 box(0,0,1280,720,'#0c1424ec');
 box(100,82,1080,598,paper,ink,3);
 text('高考志愿表   /   折页选址',105,44,27,paper,'left',true);
 text(foldCD>0?'折页冷却中   ·   松开 Tab 继续':'在虚线内点选落点   ·   松开 Tab 继续',1176,46,18,gold,'right');
 const {x,y,k}=planBox;
 at(x,y,()=>{
  box(0,0,night.w,night.h,ink);c.clip();c.drawImage(bg,0,0);
  for(const w of walls)if(w.type!=='canal')furniture(w);
  const q=mapPoint(pointer);
  for(const p of night.stops){box(p.x-172,p.y-61,344,103,'#131b2cdd');text(p.name,p.x,p.y,64,paper,'center',true)}
  for(const e of enemies)oval(e.x,e.y,21,21,'#ff543c',black,6);
  c.setLineDash([26,15]);oval(player.x,player.y,920,920,null,paper,6);c.setLineDash([]);
  if(fold)foldPaint();
  else if(foldCD<=0){
   const ok=dist(player,q)>=163&&dist(player,q)<=920&&canStand(q.x,q.y,17);
   line([player.x,player.y,q.x,q.y],ok?mint:'#e86755',7);
   oval(q.x,q.y,35,35,null,ok?mint:'#e86755',8)
  }
  oval(player.x,player.y,29,29,mint,black,6)
 },0,k)
}
function opposite(p){
 if(!fold)return null;
 if(dist(p,fold[0])<69)return fold[1];if(dist(p,fold[1])<69)return fold[0];return null
}
function crease(x,y){
 if(entered>0||door||state!=='playing')return;
 const p=player,v={x,y};
 if(foldCD>0){note('下一折还需 '+Math.ceil(foldCD)+' 秒',.82);return}
 if(dist(p,v)<163||dist(p,v)>920||!canStand(x,y,p.r+2)){note('请选择远处的空地',1);return}
 fold=[{x:p.x,y:p.y},v];fold.ttl=4.5;foldCD=7;
 sfx('page');tone(420,845,.35,'triangle',.14);note('穿折攻击  ·  在折口按空格穿行',1.36)
}
function travel(b){
 if(!fold||b.crossed||b.kind==='cart')return;
 const other=opposite(b);if(!other)return;
 b.crossed=true;b.x=other.x;b.y=other.y;effect('chips',other,.26,{n:4})
}
function foldPaint(){
 if(!fold)return;
 const [a,b]=fold;
 const u=clamp01((4.5-fold.ttl)*2.1);
 if(u<1)at(a.x,a.y,()=>{
  const len=dist(a,b),h=62*Math.sin(u*Math.PI);
  c.globalAlpha=.87*(1-u*u);
  for(let i=0;i<12;i++){
   let x=len*i/12,d=len/12,t=i%2?h:-h;
   c.beginPath();c.moveTo(x,-t-23);c.lineTo(x+d,t-23);c.lineTo(x+d,t+23);c.lineTo(x,-t+23);c.closePath();fill(i%2?'#b9b9ae':paper,ink,1);
   line([x,-t+9,x+d,t+9],red,1.6)
  }
 },angle(a,b))
 c.save();c.setLineDash([11,9]);line([a.x,a.y,b.x,b.y],paper,2);c.restore();
 for(const p of fold)at(p.x,p.y,()=>{
  oval(0,0,69,53,'#061b35CC',black,5);
  oval(0,0,67,51,null,mint,3);
  for(let i=0;i<9;i++)at(0,0,()=>path('M42 -17L66 -8 54 17 52 -4Z',i%2?paper:mint,black,1.4),clock*1.9+TAU*i/9,1,1);
  text(p===a?'志':'契',0,0,38,paper,'center',true)
 })
}
function schoolMap(){
 const s=.062,x=1041,y=104;
 text("Tab  全图",x+night.w*s-34,y+night.h*s+19,15,paper,"center",false,black);box(x-4,y-4,night.w*s+8,night.h*s+8,'#102334df',paper,1.5);
 for(const w of walls)box(x+w.x*s,y+w.y*s,w.w*s,w.h*s,w.type==='canal'?'#56829a':'#766951');
 for(let p of night.stops)oval(x+p.x*s,y+p.y*s,3,3,gold);
 for(let e of enemies)oval(x+e.x*s,y+e.y*s,2.8,2.8,'#ff7259',black,1);
 oval(x+player.x*s,y+player.y*s,4,4,mint,black,1.5);
 if(passage){
  const u=passage.x-cam.x,v=passage.y-cam.y;
  let px=clamp(u,73,1180),py=clamp(v,253,594);
  at(px,py,()=>{
   oval(0,0,32,32,'#14312f',gold,3);
   at(0,0,()=>path('M-13 -13L17 0 -13 13 -7 0Z',gold),angle(player,passage));
   box(-61,38,122,32,black);text(passage.name,0,54,19,paper)
  })
 }else if(enemies.length&&enemies.every(e=>e.x<cam.x||e.x>cam.x+1280||e.y<cam.y+100||e.y>cam.y+720)){
  const e=enemies.slice().sort((a,b)=>dist(player,a)-dist(player,b))[0];
  at(clamp(e.x-cam.x,50,1200),clamp(e.y-cam.y,240,610),()=>path('M-16 -15L18 0 -16 15 -9 0Z','#ffc461'),angle(player,e))
 }
}
function stageAdvance(dt){
 if(passage){
  if(dist(player,passage)<231){passage=null;wave()}
 }else if(!enemies.length&&spawns.length){
  passage=night.stops[3-spawns.length];eprojectiles=[];zones=[];note('前往'+passage.name+' · 右键折页，空格穿行',3)
 }
}
