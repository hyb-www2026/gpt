'use strict';
function refreshWalls(){
 arena=QW.createArena(bounds,walls);for(const e of enemies)e.route=null;
}
function canStand(x,y,r){
 return x>=bounds.x+r&&x<=bounds.x+bounds.w-r&&y>=bounds.y+r&&y<=bounds.y+bounds.h-r&&!walls.some(w=>QW.Utils.circleRect(x,y,r,w))
}
function move(p,dx,dy){
 if(!dx&&!dy)return true;
 const h=arena.wall(p,dx,dy,p.r);
 if(!h){p.x+=dx;p.y+=dy;return true}
 let t=Math.max(0,h.t-.001);p.x+=dx*t;p.y+=dy*t;
 let m=dx*h.nx+dy*h.ny;
 dx=(dx-m*h.nx)*(1-t);dy=(dy-m*h.ny)*(1-t);
 let g=arena.wall(p,dx,dy,p.r),u=g?Math.max(0,g.t-.001):1;
 p.x+=dx*u;p.y+=dy*u;return false
}
function hasLineOfSight(x,y,a,b){return arena.clear({x,y},{x:a,y:b})}
function spawnAt(type,x,y){
 let special=type==='boss',dean=room==='exam',big=special&&!dean;
 const [r,hp,speed]=special?(big?[47,6150,164]:[31,2040,135]):({nerd:[17,66,108],bomb:[15,60,88],ghost:[16,69,80],clock:[23,155,50],dog:[14,45,152]})[type];
 if(!canStand(x,y,r)||dist({x,y},player)<145)return false;
 let e={x,y,type,r,maxHp:hp,hp,vx:0,vy:0,speed,cd:special?1.05:.45+rand()*.7,dir:0,act:'idle',time:0,phase:1,step:0,hit:0,stun:0,walk:rand()*6,stampMarks:0,spawnT:.62,face:1,break:0};
 enemies.push(e);if(special)boss=e;return true
}
function resetRoom(id){
 room=id;passage=fold=null;foldCD=0;stage=route.length;clock=0;sceneTime=0;entered=1.25;door=0;used=false;aimLock=null;queued=null;wind=0;stopTime=stopCool=shake=0;
 enemies=[];projectiles=[];eprojectiles=[];boss=null;zones=[];fx=[];spawns=[];walls=[];items=[];cam={x:0,y:0};
 let duel=['exam','board'].includes(room),w=duel?1280:1680,h=duel?720:1000;
 bounds=id==='study'?{x:38,y:346,w:night.w-76,h:night.h-384}:{x:38,y:174,w:w-76,h:h-213}; // 墙脚与脚底碰撞坐标一致
 function add(x,y,w,h,type='desk',hp=90){walls.push({x,y,w,h,type,hp,max:hp})}
 if(id==='study'){
  campusPlan(add);
 }else if(id==='print'){
  for(let x of [230,1280])for(let y of [308,680])add(x,y,162,126,'shelf',Infinity);
  add(555,493,208,74,'printer',Infinity);add(940,493,208,74,'printer',Infinity);
  for(let y of [262,795])add(770,y,145,54,'box',55);
  items.push({x:850,y:528,type:'print'});
 }else if(id==='canteen'){
  for(let x of [274,785,1257])for(let y of [390,710])add(x,y,198,70,'food',120);
  add(1390,202,245,90,'shelf',Infinity);add(80,801,135,83,'box',45);
  items.push({x:512,y:577,type:'cart'});
 }else if(id==='fair'){
  for(let x of [320,1050])for(let y of [363,700])add(x,y,272,66,'box',120);
  add(804,240,95,152,'shelf',Infinity);add(804,762,95,162,'shelf',Infinity)
 }else if(id==='exam'){for(let x of [252,877])add(x,405,142,54,'desk',110)}
 else if(id==='board'){for(let x of [190,955])add(x,432,135,60,'box',96)}
 Object.assign(player,{x:duel?640:id==='study'?487:840,y:duel?568:id==='study'?568:604,aim:-1.57,face:1,vx:0,vy:0,dash:0,dashCd:0,invuln:1.1,hurtT:0,walkT:0,swingT:0,swingDur:.32,cd:0,shadow:null,aimTarget:null,guard:0});
 if(!canStand(player.x,player.y,player.r))player.y=640;
 shotTime=-1;charge=snipeCharge=meleeStep=0;charging=false;orbitRScale=1.5;orbitAngle=0;chain33.reset();
 refreshWalls();if(duel)spawnAt('boss',640,268);
 else{
 const packs={study:['nnnbgg','dngnbnc','dnnbggcb'],canteen:['ddnnbg','ggbddn','bnddbng'],print:['bgngbn','nbbcnd','gndngbb'],fair:['ccbbng','bgndcgn','gnnbddb']};
 spawns=packs[id].slice();spawn=0;wave()
 }
 updateCamera(1);paintRoom();state='playing';musicChange();if(duel)sfx(id==='board'?'court':'bell');note(lessons[room][2],2.15)
}
function wave(){
 const group=spawns.shift();if(!group)return;
 for(let ch of group){
  for(let j=0;j<110;j++){
   let x=95+rand()*(bounds.w-100),y=225+rand()*(bounds.h-100);
   if(room==='study'){const p=night.stops[2-spawns.length];x=p.x+rand()*866-433;y=p.y+rand()*981-421}
   if(dist(player,{x,y})>675||dist(player,{x,y})<285||enemies.some(e=>dist(e,{x,y})<95))continue;
   if(spawnAt(({n:'nerd',b:'bomb',d:'dog',g:'ghost',c:'clock'})[ch],x,y))break
  }
 }
 spawn=law==='rush'?5:8
}
function updateCamera(dt){
 const q=1-Math.exp(-8*dt);
 cam.x+=(clamp(player.x-640+55*Math.cos(player.aim),0,bounds.w+76-1280)-cam.x)*q;
 const center=room==='study'?366+223*clamp01((725-player.y)/152):366;
 cam.y+=(clamp(player.y-center+25*Math.sin(player.aim),0,(room==='study'?night.h:bounds.h+213)-720)-cam.y)*q
}
function breakWall(w,n){
 if(!walls.includes(w)||!Number.isFinite(w.hp))return;
 w.hp-=n;w.blink=.1;if(w.hp>0)return;
 walls.splice(walls.indexOf(w),1);refreshWalls();sfx('crack');
 effect('chips',{x:w.x+w.w/2,y:w.y+15},.49,{n:14})
}
function action(){
 if(state!=='playing')return;
 let a=items.find(i=>dist(player,i)<100);
 if(!a||a.cd>0)return;
 a.cd=12;sfx('bell');used=true;
 if(a.type==='bell'){
  enemies.forEach((e,i)=>{e.line={x:clamp(a.x-190+i%7*61,74,night.w-68),y:a.y+92+Math.floor(i/7)*52};e.stun=0;e.act='idle';e.queue=3.6});note('点名了！替室友答到也算出勤。')
 }else if(a.type==='cart'){
  projectiles.push({kind:'cart',x:a.x,y:a.y,dx:900,dy:0,r:27,dmg:210,t:1.6,hit:new Set(),pierce:30});note('菜里有车，正常现象。')
 }else{
  for(let i=0;i<20;i++)queue(.045*i,()=>{for(let s of [-1,1])shot(a,Math.PI/2*s+(rand()-.5)*.42,28,'paper',3)});
  note('已打印 40 份。学号印反了。')
 }
}
let tasks=[];
function queue(t,fn){tasks.push({t,fn})}
function runTasks(dt){let old=tasks;tasks=[];for(const j of old){j.t-=dt;if(j.t<=0)j.fn();else tasks.push(j)}}
function enter(id){
 tasks=[];route.push(id);if(!practice)save('door',{seed,rng,route,mods,law,hp:player.hp,credits,kills,gun:form.id,order:S.flow33,tweaks});
 transition(()=>resetRoom(id))
}
function start(gun,again=false,resume=null){
 seed=resume?.seed??(again?seed:(Date.now()>>>0));rng=resume?.rng??seed;won=false;player={r:15,hp:resume?.hp??100};form=guns[gun];menuGun=gun;
 route=resume?.route.slice(0,-1)??[];credits=resume?.credits??0;kills=resume?.kills??0;mods=resume?.mods??[];law=resume?.law??'';tweaks=resume?.tweaks??0;S.flow33=resume?.order??'PBC';
 if(practice){mods=['split','guard'];enter('board')}else enter(resume?.route.at(-1)??'study')
}
function cleared(){
 if(room==='board'){end(true);return}
 player.hp=Math.min(100,player.hp+(boss?26:12));sfx('bell');
 if(room==='exam'){change('law');return}
 const pool=Object.keys(electives).filter(k=>!has(k));options=[];
 while(options.length<3&&pool.length)options.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
 change('reward')
}
function nextRoute(){
 if(room==='study'||room==='exam')change('route');
 else enter(room==='fair'?'board':'exam')
}
function end(victory,why=''){
 won=victory;ending=why;save('last',{seed,kills,route,mods,won});if(!practice)save('door',null);
 change('end');sfx(victory?'bell':'crack')
}
