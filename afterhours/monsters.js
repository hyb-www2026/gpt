/* v32 · 夜班三害。攻击在预警开始时锁定，之后不再跟随玩家。 */
const newMonsters32 = {
  stapler:   {name:"订书犬",hp:58,speed:149,r:17,dmg:10,gold:[5,8],quips:[""]},
  clockbird: {name:"催钟鸦",hp:76,speed:112,r:17,dmg:12,gold:[7,11],quips:[""]},
  shredder:  {name:"碎纸蟹",hp:112,speed:92,r:21,dmg:8,gold:[9,13],quips:[""]}
};
if(typeof ENEMY_BEHAVIOR!=="undefined") ENEMY_BEHAVIOR.push(
  ["stapler","直扑","横移避开红线，击杀可聚怪。"],
  ["clockbird","落钟","走出钟面，击杀可清弹。"],
  ["shredder","扇射","走纸刃夹缝，击杀可反射六刃。"]
);
function moveMob32(e,dt,a,d,slowMul){
  const dog=e.type==="stapler", bird=e.type==="clockbird";
  const reach=dog?286:bird?475:420;
  const visible=d<=reach && hasLineOfSight(e.x,e.y,player.x,player.y);
  e.shootCd-=dt;
  if(e.lunge32>0){
    const step=Math.min(e.lunge32,dt*740*Math.min(1,slowMul));
    const x=e.x+Math.cos(e.dir32)*step, y=e.y+Math.sin(e.dir32)*step;
    if(sweepWalls(e.x,e.y,x,y,e.r)){e.lunge32=0;}
    else {
      e.x=x;e.y=y;e.lunge32-=step;
      if(dist2(x,y,player.x,player.y)<(e.r+player.r)**2){
        hurtPlayer(e.dmg,x,y,e.name+"扑咬"); e.lunge32=0;
      }
    }
    if(e.lunge32<=0){e.atkRecover=.52; burst(e.x,e.y,"#b79966",4,100)}
    e.touchCd=.65;
    return;
  }
  if(e.wind32>0){
    e.wind32-=dt; e.touchCd=.3;
    if(e.wind32>0)return;
    e.shootCd=(dog?2.35:bird?3.35:2.8)*e.shootCdMul*(e.elite?.87:1);
    if(dog){
      e.lunge32=e.length32;
      tone(420,82,.14,"triangle",.05);
    } else if(bird){
      const x=e.markX32,y=e.markY32;
      if(dist2(player.x,player.y,x,y)<=74*74)hurtPlayer(e.dmg,x,y,e.name+"落钟");
      particles.push({x,y,ring:true,r:5,maxR:82,t:0,life:.26,color:"#9c241d",vx:0,vy:0});
      burst(x,y,"#792516",7,170);
      tone(682,340,.28,"sine",.06); tone(112,52,.19,"sine",.09);
    } else {
      for(let i=-1;i<=1;i++){
        const angle=e.dir32+i*.36, s=288*ebulletMul();
        eprojectiles.push({x:e.x,y:e.y,vx:s*Math.cos(angle),vy:s*Math.sin(angle),life:2.45,r:9,dmg:e.dmg,text:"",source:e.name+"纸刃"});
      }
      e.vx-=Math.cos(e.dir32)*170;e.vy-=Math.sin(e.dir32)*170;
      noiseSfx(.16,.08,"bandpass",3500,620);
    }
    return;
  }
  if(visible && e.shootCd<=0 && e.atkRecover<=0){
    e.dir32=angTo(e.x,e.y,player.x,player.y);
    e.length32=Math.min(310,d+64);
    e.markX32=player.x;e.markY32=player.y;
    e.wind32=e.duration32=dog?.64:bird?.98:.72;
    e.touchCd=e.wind32+.2;
    tone(bird?1080:290,bird?960:510,.1,"triangle",.033);
    return;
  }
  const v=e.speed*slowMul, forward=dog||!visible?1:d<202?-.58:d>342?.56:0;
  const lateral=(!dog&&visible?.75:dog&&d<220?.52:0)*(e.id%2?-1:1);
  e.x+=(v*(Math.cos(a)*forward-Math.sin(a)*lateral)+e.vx)*dt;
  e.y+=(v*(Math.sin(a)*forward+Math.cos(a)*lateral)+e.vy)*dt;
}
function warnMob32(e,now){
  if(e.hp<=0||!(e.wind32>0))return;
  const q=1-e.wind32/e.duration32,c=ctx;
  c.save();c.lineCap="round";c.lineJoin="round";
  c.strokeStyle=e.frozenT>0?"#326e80":"#a42011";
  c.fillStyle="rgba(199,46,17,"+(.10+.16*q)+")";
  c.lineWidth=2.7;
  if(e.type==="clockbird"){
    c.translate(e.markX32,e.markY32);
    c.beginPath();c.arc(0,0,74,0,Math.PI*2);c.fill();c.stroke();
    c.beginPath();c.arc(0,0,74*q,0,Math.PI*2);c.stroke();
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,71);c.lineTo(0,i%3===2?58:66);c.stroke();
    }
    c.rotate(q*Math.PI*2);c.beginPath();c.moveTo(0,7);c.lineTo(0,-48);c.stroke();
  }else{
    c.translate(e.x,e.y);c.rotate(e.dir32);
    if(e.type==="stapler"){
      const l=e.length32;
      c.beginPath();c.moveTo(0,-15);c.lineTo(l-18,-15);c.lineTo(l,0);c.lineTo(l-18,15);c.lineTo(0,15);c.fill();c.stroke();
      c.fillRect(0,-4,q*l,8);
    }else{
      c.rotate(-.36);
      for(let i=0;i<3;i++){
        c.setLineDash([8,7]);c.beginPath();c.moveTo(12,0);c.lineTo(335,0);c.stroke();
        c.setLineDash([]);c.fillRect(12,-4,323*q,8);c.rotate(.36);
      }
    }
  }
  c.restore();
}
function mobDeath32(e){
  if(!newMonsters32[e.type]||e.spent32)return;
  e.spent32=true;
  if(e.type==="stapler"){
    for(const o of enemies){
      if(o.hp<=0||o.type==="boss"||dist2(e.x,e.y,o.x,o.y)>235*235)continue;
      o.gatherT=Math.max(o.gatherT,2.2);
      o.vx+=(e.x-o.x)*4.6;o.vy+=(e.y-o.y)*4.6;
      particles.push({line:true,x:o.x,y:o.y,x2:e.x,y2:e.y,t:0,life:.16,color:"#358481",vx:0,vy:0,r:2});
    }
  } else if(e.type==="clockbird"){
    for(let i=eprojectiles.length-1;i>=0;i--){
      const b=eprojectiles[i];
      if(dist2(e.x,e.y,b.x,b.y)<285*285)eprojectiles.splice(i,1);
    }
    particles.push({ring:true,x:e.x,y:e.y,r:16,maxR:285,t:0,life:.36,color:"#2c7f77",vx:0,vy:0});
  } else {
    const target=nearestAlive(e.x,e.y,430,{}), a=target?angTo(e.x,e.y,target.x,target.y):0;
    for(let i=0;i<6;i++)fireProjectile(a+i*Math.PI/3,{fromX:e.x,fromY:e.y,
      no404:true,noChain:true,noShotMul:true,dmg:16,speed:560,life:.65,r:12,
      kind:"melee",pierce:1,homing:0,bounce:0,split:0});
  }
}
/* Local ink silhouettes. No bitmap scaling, each limb and joint has its own motion. */
const inkParts32=new Map();
function paintMob32(e,now,flash){
  const c=ctx, ink="#211912",bone="#f8e6bd",red="#ad3824",brass="#dba04d",slate="#465357";
  const t=e.wob, walk=Math.sin(t*2.6), q=e.wind32>0?1-e.wind32/e.duration32:0;
  function path(d,fill,edge=ink,w=2.3){
    if(!inkParts32.has(d))inkParts32.set(d,new Path2D(d));
    const v=inkParts32.get(d);
    if(fill){c.fillStyle=flash?bone:fill;c.fill(v)}
    c.strokeStyle=edge;c.lineWidth=w;c.stroke(v);
  }
  function disc(x,y,r,col,edge=ink,w=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke();
  }
  c.save();c.lineJoin="round";c.lineCap="round";
  const face=e.wind32>0||e.lunge32>0?Math.cos(e.dir32):player.x-e.x;
  c.scale(face>=0?1:-1,1);
  if(e.type==="stapler"){
    for(let i=-1;i<=1;i+=2){
      c.save();c.translate(11*i,0);c.rotate(.42*i*walk);
      path("M-5 -6 L-1 11 L8 12 L2 8 L4 -4Z",slate);
      c.restore();
    }
    c.translate(0,-7+Math.abs(walk)*2+5*q);
    c.rotate(e.lunge32>0?-.18:0);
    path("M-13 1 Q-32 0 -31 -19 L-26 -13 L-23 -21 Q-24 -7 -16 -9",ink);
    path("M-22 -10 L3 -6 L24 -7 L22 6 L-19 4Z",slate);
    path("M0 -6 L3 -12 L7 -6 L12 -11 L16 -6 L20 -13 L22 -6Z",bone,ink,1.6);
    c.translate(-17,-6);c.rotate(-.14-.16*Math.abs(walk)-.40*q);
    path("M-4 -2 Q-6 -21 9 -17 L19 -29 L21 -18 L34 -15 L42 -10 L43 -1Z",red);
    path("M8 -14 L11 -24 L16 -16 M13 0 L40 -1 M4 -9 L12 -12",null,ink,1.7);
    path("M22 -1 L26 7 L29 -1 L33 5 L36 -1 L41 7 L42 -2Z",bone,ink,1.6);
    disc(2,0,4,brass);disc(29,-9,5,bone);disc(31,-9,2,ink);disc(42,-5,3,ink);
  }else if(e.type==="clockbird"){
    c.translate(0,-17+Math.sin(t*1.95)*3-8*q);
    path("M-10 8 L-15 32 L-6 23 L-6 31 L7 16 L13 25 L12 6Z",slate);
    for(let i=-1;i<=1;i+=2){
      c.save();c.scale(i,1);c.translate(11,-2);c.rotate(-.4+.49*Math.sin(t*2.45)-q*.48);
      path("M-6 0 Q7 -14 32 -5 L19 0 L26 1 L15 6 L18 9 L3 13Z",slate);
      path("M6 1 L21 -4 M6 6 L15 3",null,bone,1.1);c.restore();
    }
    path("M-14 -5 Q-20 -34 -9 -40 L-2 -35 Q14 -39 15 -17 L22 0Z",ink);
    path("M12 -26 L29 -20 L11 -16Z",brass);
    disc(5,-25,6,bone);disc(7,-25,2.5,red);
    disc(0,0,17,brass);disc(0,0,13,bone);
    path("M-7 -5 L0 0",null,ink,3);
    c.rotate((q||t*.05)*Math.PI*2);path("M0 3 L0 -10",null,red,2.4);disc(0,0,2,ink);
  }else{
    for(let i=-1;i<=1;i+=2){
      c.save();c.scale(i,1);
      c.translate(13,0);c.rotate(.18*walk*i);
      path("M-7 2 L9 -3 L17 13 L8 6 L2 5 L4 15 L-5 8Z",slate);
      c.translate(3,-11);c.rotate(.2*walk*i-.65*q);
      path("M-5 -4 L13 -9 L17 -18 L18 -5 L28 -9 Q23 9 -3 3Z",red);
      c.restore();
    }
    c.translate(0,Math.abs(walk)*2-4*q);
    path("M-12 -25 L-16 -45 L-4 -39 L6 -47 L12 -41 L15 -27Z",bone);
    path("M-9 -38 L7 -35 M-9 -34 L3 -32",null,slate,1.5);
    path("M-21 -28 L19 -30 L22 -7 L14 5 L-17 6 L-23 -12Z",slate);
    path("M-18 -14 L18 -15 L14 1 L-14 1Z",ink);
    for(let x=-14;x<15;x+=7){
      c.save();c.translate(x,-13);c.rotate(.1*walk);
      path("M-3 0 L1 7 L3 0 M-2 13 L0 7 L3 13",bone,ink,1);c.restore();
    }
    for(const x of [-10,10]){disc(x,-24,7,brass);disc(x+1,-24,4,red);disc(x+2,-25,1.5,bone,bone,1)}
  }
  c.restore();
}
