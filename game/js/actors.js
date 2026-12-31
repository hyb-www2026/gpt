'use strict';
function eyes(x,y,mad=false){
 for(let v of [-9,9]){
  oval(x+v,y,7,8,paper,black,2.5);oval(x+v+2,y,2.5,5,black);
  if(mad)line([x+v*1.9,y-9,x+v*.28,y-3],black,4)
 }
}
function lord(fin,t,lift,mad,skill){
 // Mortarboard, debt contract, and six articulated proxy hands.
 const robe=fin?'#282631':'#29544c',rim=fin?'#dfa650':'#d1e5bf';
 if(fin){
  for(let s of [-1,1])for(let j=0;j<3;j++)at(0,-32,()=>{
   let x=66+Math.cos(t+j)*6+lift*10,y=j*33-50-25*lift;
   if(skill==='强制签约'){x+=16*Math.sin(t*3+j);y-=j*7}
   if(skill==='收购'){x+=lift*(2-j)*24;y+=lift*22}
   if(skill==='裁员'){x+=lift*(38-j*14);y-=lift*24}
   line([8,-2,39,y+12,x,y],black,16);if(skill==='强制签约'){x+=16*Math.sin(t*3+j);y-=j*7}
   if(skill==='收购'){x+=lift*(2-j)*24;y+=lift*22}
   if(skill==='裁员'){x+=lift*(38-j*14);y-=lift*24}
   line([8,-2,39,y+12,x,y],robe,11);
   oval(x,y,9,10,paper,black,3);at(x+4,y-9,()=>{box(-10,-16,23,30,'#9c3729',black);text('¥',1,0,18,gold)},.25+j*.16)
  },0,s,1)
 }
 path('M-30 -46L-50 -34 -32 -4 -38 10 -9 3 0 11 32 6 23 -9 39 -37 22 -48Z',robe,black,4);
 path('M-20 -45L2 -6 18 -44Z',paper,black,2);
 path('M-4 -39L8 -39 5 -32 11 -16 2 -5 -5 -15 0 -32Z',red);
 path('M-32 -37L-17 -27 -21 -23 -7 -8 M27 -40L17 -29 21 -25 11 -12',null,rim);
 for(let j=0;j<5;j++)line([-32+j*4,-11,-28+j*4,-4],'#807570',1.4)
 at(0,-59-lift*7+Math.sin(t)*2,()=>{
  path('M-27 -25L23 -25 30 -8 21 13 6 25 -19 18 -28 6Z',fin?'#201d24':'#f6cd92',black,4);
  if(fin){
   path('M-27 -7Q-16 -16 -4 -6L-8 2 -20 1ZM6 -6L24 -12 20 1 8 3Z',gold,red,2);
   path('M-16 5Q0 15 21 4Q3 30 -16 5Z',paper,black,1.6);
   for(let x=-8;x<14;x+=5)line([x,10,x,15],ink,1);
   path('M-31 -18L-39 -46 -16 -33 -5 -56 11 -33 30 -49 28 -17Z',gold,black,3);
   box(-32,-25,62,9,'#cc7739',black);oval(-2,-24,6,8,red,ink)
  }else{
   eyes(1,-5,true);box(-6,10,19,3,black);
   path('M-32 -14L-26 -32 16 -36 31 -19 7 -16Z',black);
   path('M-35 -24L-6 -41 41 -28 5 -16Z',robe,black,3);
   line([0,-29,-35,-23,-37,2],gold,2.5);oval(-37,5,3,6,red)
  }
 },-.08+lift*.17);
 at(26,-22,()=>{
  line([0,0,21,11,33,0],black,18);line([0,0,21,11,33,0],robe,12);oval(34,-1,10,9,paper,black);
  if(fin){box(32,-13,24,26,'#88382c',black,3);seal(63,0,'债',21,red,0)}
  else{box(27,-6,97,14,'#ebb867',black,3);for(let i=0;i<12;i++)line([48+i*6,-5,48+i*6,i%4?0:4],ink,1.6)}
 },-.44-lift*1.56+Math.sin(t)*.12)
}
function drawMob(e){
 const a=e.act==='wind',isBoss=e.type==='boss',fin=room==='board',t=clock*5+e.walk,run=Math.sin(e.walk),lift=a?(isBoss?clamp01(1-e.time/e.duration):1):0;
 oval(e.x,e.y+10,e.r*1.35,e.r*.49,'#1c152b57');
 if(e.spawnT>.1){oval(e.x,e.y,38*e.spawnT+9,11,null,ink);c.globalAlpha=.55}
 at(e.x,e.y,()=>{
  if(e.stun>0)c.rotate(-.34);
  if(e.hit>0)c.rotate(-e.hit*1.1);
  if(e.type!=='ghost'&&e.type!=='dog')for(let i of [-1,1]){
   let x=i*(9+run*8);line([8*i,-14,x,3,x+5,7],black,10);line([x,5,x+6,7],'#978574',3)
  }
  at(0,-Math.abs(run)*3,()=>{
   if(isBoss){lord(fin,t,lift,e.phase>1,a?e.skill:null);return}
   if(e.type==='dog'){
    for(let j of [-1,1])line([j*16,-9,j*22+run*6,6,j*22+run*6+6,6],black,6);
    path('M-22 -7L-33 -20 -16 -23 35 -18 31 -2Z',ink);
    at(-21,-9,()=>{path('M0 0L-3 -22Q22 -29 56 -15L55 -6 16 -11 13 1Z','#a53b2b',black,3);oval(39,-13,6,6,gold,ink);line([29,-21,48,-16],ink,3)},a?-.5:-.12);
    for(let i=0;i<4;i++)path(['M2 -12L6 -18 10 -12Z','M12 -12L16 -18 20 -12Z','M22 -12L26 -18 30 -12Z','M32 -12L35 -18 37 -12Z'][i],paper,black,1);return
   }
   if(e.type==='ghost'){
    at(0,Math.sin(t)*6-10-lift*9,()=>{
     path('M-32 12Q-15 -14 -22 -28Q-19 -58 6 -54Q29 -49 20 -25L26 -1 11 -9 5 1 -5 -6 -13 9 -19 3Z','#e8dac1',black,3);
     oval(3,-33,17,15,ink,black);for(let x of [-3,11])oval(x,-33,3,6,gold);
     at(5,-11,()=>{path('M-19 -10L0 -6 20 -11 17 7 1 11 -18 6Z',red);line([0,-5,1,10],paper);text('名 册',0,0,10,paper)},0,a?1.55:1)
    });return
   }
   if(e.type==='clock'){box(-26,-59,52,58,'#555962',black,3);box(-20,-52,40,23,ink);text('迟到',0,-40,16,'#ff9a68');box(-18,-22,36,7,black);printSheet(0,-9,0,16);return}
   path('M-11 -33L-21 -8 1 0 17 -6 11 -30Z',e.type==='nerd'?'#803524':'#5a706b',ink,3);
   if(e.type==='nerd'){
    at(0,-36,()=>{path('M-21 12L-27 -16 -21 -13 -28 -24 -4 -18 7 -26 9 -19 22 -23 18 11Z','#413539',black,3);box(-17,-12,35,26,'#ffc784',ink);eyes(1,0,true)},a?.33:-.06);
    at(17,-20-lift*16,()=>{for(let j=0;j<6;j++){box(-10+j%2*4,-j*8,31,8,j%2?green:'#b8593f',ink,2);box(-6+j%2*4,2-j*8,25,3,paper)}},a?-.31:.09)
   }else{
    at(0,-38,()=>{path('M-24 -18L12 -24 23 -12 20 18 -17 15Z',paper,black,3);line([12,-21,12,-11,21,-12],ink);line([-14,-11,9,10,-5,3,10,-10],red,4);oval(11,5,3,5,ink)},-.08);
    at(17,-19-45*lift,()=>{line([0,0,-15,45*lift-1],ink,8);printSheet(5,-4,.36,25)})
   }
  })
 },e.act==='rush'?e.face*.25:0,e.face*(isBoss?1.26:1),isBoss?1.26:1);c.globalAlpha=1;
 if(e.hit>0)oval(e.x,e.y-21,e.r,e.r,'#fffce380');
 if(e.hp<e.maxHp&&!isBoss){box(e.x-18,e.y+16,36,4,ink);box(e.x-17,e.y+17,34*e.hp/e.maxHp,2,'#ffbd6a')}
 if(e.stun>.4)text('✦',e.x,e.y-74,23,paper,'center',false,black);
 if(a&&isBoss&&e.y<594)text(e.skill,e.x,e.y+36,23,'#fff0b0','center',true,ink)
}
function field(shape,r,len){
 c.beginPath();if(shape==='lane')c.rect(0,-r,len,2*r);
 else if(shape==='ring'){c.arc(0,0,len+r,0,TAU);c.moveTo(len-r,0);c.arc(0,0,len-r,0,TAU,true)}
 else c.arc(0,0,r,0,TAU)
}
function warning(z){
 at(z.x,z.y,()=>{
  let r=z.r,l=z.length,s=z.shape||'lane',k=clamp01(z.t/z.life);
  field(s,r,l);fill(k<.2?'#bf142957':'#b0202738','#4e0e21',5);
  c.save();c.clip();let m=s==='lane'?r:r+(l||0);for(let i=-m*2;i<(s==='lane'?l:m)+m;i+=22)line([i,m,i+m*1.2,-m],'#97152970',3);c.restore();
  field(s,r,l);c.setLineDash([14,6]);fill(null,k<.2?'#fff4bd':'#ff6c59',3);c.setLineDash([]);
  if(s==='lane')box(0,-r*k,l,2*r*k,null,'#ffdd97',2);
  else oval(0,0,(s==='ring'?l:0)+r*k,(s==='ring'?l:0)+r*k,null,'#fff4bd',2)
 },z.a)
}
function drawFX(f){
 const u=1-f.t/f.life,r=f.r||30;
 if(f.kind==='aim')return warning(f);
 at(f.x,f.y,()=>{
  c.globalAlpha=Math.min(1,(1-u)*2);
  if(f.kind==='word')text(f.txt,0,-75-u*35,26,f.hurt?'#ff8676':mint,'center',true,ink);
  if(f.kind==='dash')path('M0 -16L118 0 -20 14 62 -1Z','#b3fff7b3',null);
  if(f.kind==='trap')oval(0,0,r,r,null,mint,3);
  if(f.kind==='chips')for(let j=0;j<f.n;j++)at(0,0,()=>box(5+u*(24+j%4*16),-4,11,6,j%2?paper:ink,black,1),j*2.4+u);
  if(f.kind==='cut'){
   c.rotate((u-.55)*1.4);c.scale(r/122,f.flip?-1:1);
   path('M30 -128Q171 -58 91 94L42 121Q127 3 30 -128Z','#fff7bc',ink,2);
   path('M-15 -124Q194 -60 74 104Q167 -51 -15 -124Z',mint,null)
  }
  if(f.kind==='hit')for(let i=0;i<8;i++)at((i%2?1:0),0,()=>path('M4 0L23 -4 65 1 22 3Z',i%2?gold:paper,ink,1),i*.785,(.45+u)*(f.heavy?1:.61));
  if(f.kind==='boom'||f.kind==='seal'){
   const k=easeOutCubic(u);oval(0,0,r*k,r*k,'#ffcc5436',black,4);oval(0,0,r*k,r*k,null,gold,3);
   if(f.kind==='seal')seal(0,0,'印',25+12*k)
  }
  if(f.kind==='strike'){field(f.shape,r,f.length);fill('#ffd9af62','#af1e34',5)}
 },f.a||0)
}
function overtime(e){
 const h=e.hand,live=e.time<3;
 at(h.x,h.y,()=>{
  oval(0,0,218,218,'#1a152859','#321521',7);
  oval(0,0,212,212,null,gold,2);
  for(let i=0;i<60;i++)at(0,0,()=>line([i%5?197:188,0,207,0],i%5?paper:gold,i%5?1:5),i*TAU/60);
  for(let n of [3,6,9,12])text(''+n,Math.sin(n*TAU/12)*157,-Math.cos(n*TAU/12)*157,32,paper,'center',true,black);
  c.save();c.beginPath();c.arc(0,0,232,h.a,h.a+.93);c.lineWidth=5;c.strokeStyle=gold;c.stroke();c.restore();
  at(0,0,()=>path('M227 0L239 0 232 18Z',gold,ink),h.a+.92);
  at(0,0,()=>{
   c.save();if(!live)c.setLineDash([12,9]);
   for(let [size,col] of [[35,'#280c18'],[29,live?'#e12a33':'#8e3545'],[5,live?'#fff1bf':'#ffb05a']])line([60,0,h.length,0],col,size);
   c.restore()
  },h.a);
  oval(0,0,60,60,'#104b4b',mint,4);text('休',0,0,45,mint,'center',true)
 })
}
function drawContract(e){
 const v=e.deal,p=player,rem=clamp01(e.time/e.duration);
 const a=angle(e,p),d=dist(e,p);
 at(e.x,e.y,()=>{
  line([0,0,d,0],'#310f22',11);line([0,0,d,0],'#ff5439',6);
  for(let x=clock*105%30;x<d;x+=30)box(x,-5,11,10,gold,black,1.7)
 },a);
 oval(v.x,v.y,56,56,'#0e4647e5',black,6);
 oval(v.x,v.y,54,54,null,mint,4);
 c.beginPath();c.arc(v.x,v.y,64,-Math.PI/2,-Math.PI/2+TAU*rem);c.strokeStyle=paper;c.lineWidth=6;c.stroke();
 text('解',v.x,v.y,49,mint,'center',true);
 at(p.x,p.y,()=>path('M19 -8L43 0 19 8 24 0Z',mint,black,2),angle(p,v))
}
function renderBattle(){
 c.save();c.translate(-Math.round(cam.x)+(Math.random()-.5)*shake,-Math.round(cam.y)+(Math.random()-.5)*shake);ground();foldPaint();
 zones.forEach(warning);
 if(boss?.hp>0&&boss.act==='wind'){
  if(boss.hand)overtime(boss);
  if(boss.deal)drawContract(boss);
  if(boss.gap){
   box(boss.gap-144,178,288,499,'#23948348',mint,4);
   text('安 全 区',boss.gap,602,28,mint,'center',true,black)
  }
 }
 fx.filter(f=>f.kind==='aim').forEach(drawFX);
 if(player.shadow)oval(player.shadow.x,player.shadow.y,20,12,'#7cdcc790',green);
 for(let o of [...walls,...enemies].sort((u,v)=>u.y+(u.h||0)-v.y-(v.h||0))){
  if(o.w){if(o.x+o.w>cam.x-60&&o.x<cam.x+1340&&o.y+o.h>cam.y&&o.y<cam.y+955)furniture(o)}else if(o.hp>0)drawMob(o)
 }
 for(let b of projectiles)at(b.x,b.y,()=>{
  if(b.kind==='cart'){box(-28,-26,56,40,'#608a81',ink);text('饭',0,-6,24,paper)}else if(b.kind==='cannon')printSheet(0,0,clock*9,24);
  else if(b.kind==='blade')path('M-14 -34Q27 1 -14 34Q3 0 -14 -34Z',mint,ink);
  else path('M-42 0L-8 -4 10 0 -8 4Z',paper,green)
 },Math.atan2(b.dy,b.dx));
 if(charging&&form.id==='orbit')for(let i=0,n=has('split')?6:3;i<n;i++){let b=xy(player,orbitAngle+i*TAU/n,orbitRScale*103);if(arena.clear(player,b))at(b.x,b.y,()=>{box(-15,-10,30,20,paper,ink,3);box(-12,-7,10,13,green);line([2,-4,12,-4],ink)},orbitAngle*2)}
 chain33.draw();fx.filter(f=>f.kind!=='aim').forEach(drawFX);
 drawHero33(clock*1000);
 if(zones.length||boss?.deal)oval(player.x,player.y,4,4,paper,black,2);
 for(let b of eprojectiles)at(b.x,b.y,()=>{
  line([-23,0,1,0],'#5a0c24',7);line([-20,0,1,0],'#ff7550',3);
  oval(0,0,b.r+3,b.r+3,'#f33232','#3f0d20',3);oval(-1,0,b.r*.58,b.r*.58,'#fffab7')
 },Math.atan2(b.dy,b.dx));
 c.restore()
}
