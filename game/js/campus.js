'use strict';
// 高考前夜，一张铺在河上的报考志愿表。桥和水岸共用碰撞轮廓。
const night={w:3240,h:1770,north:346,canals:[935,1990],
 stops:[{x:500,y:627,name:'晚读长廊'},{x:1610,y:1040,name:'许愿中庭'},{x:2740,y:604,name:'放榜墙'}]};
let passage=null;
function campusPlan(add){
 for(const x of night.canals)for(const [top,bottom] of [[346,536],[810,1220],[1475,1732]])add(x,top,322,bottom-top,'canal',Infinity);
 for(const [x,y,w,h,kind] of [
 [68,376,191,85,'tree'],[646,406,188,61,'notice'],[98,810,135,70,'bench'],[610,910,174,100,'tree'],
 [278,1139,292,76,'notice'],[93,1500,165,81,'tree'],[620,1540,200,58,'bench'],
 [1380,415,364,58,'notice'],[1568,713,146,92,'tree'],[1296,1135,165,50,'bench'],[1772,1216,135,60,'bench'],[1470,1430,296,126,'tree'],
 [2420,376,626,55,'honours'],[3030,721,147,94,'tree'],[2434,882,160,63,'bench'],
 [2630,1111,277,100,'tree'],[2372,1506,160,70,'tree'],[2870,1416,252,72,'notice']
 ])add(x,y,w,h,kind,kind==='bench'?90:Infinity);
 items.push({x:373,y:449,type:'bell'},{x:1830,y:896,type:'bell'},{x:2983,y:552,type:'bell'})
}
function lamp(x,y,s=1){
 at(x,y,()=>{
  const g=c.createRadialGradient(0,0,1,0,0,77);g.addColorStop(0,'#ffb14389');g.addColorStop(1,'#ff852500');box(-77,-77,154,154,g);
  line([0,-52,0,-15],black,2);line([0,15,0,39],'#e76637',5);
  oval(0,0,19,24,'#d74e27',black,2);oval(0,0,12,22,'#ffab32','#ae391e',1);
  oval(0,0,6,20,'#ffdf82');for(const v of [-24,20])box(-11,v,22,5,'#50382d',ink,1);
 },0,s)
}
function campusFloor(){
 const {w,h,north}=night,r=randomInk(707);
 bg=layer(w,h,()=>{
  box(0,0,w,h,'#141b2e');
  box(0,0,w,north,grad(0,47,308,'#151c41','#cd6974'));
  for(let i=0;i<780;i++)box(w*r(),314*r(),r()*2,2,'#f8dfbf91');
  at(766,174,()=>{
   const halo=c.createRadialGradient(0,0,57,0,0,270);halo.addColorStop(0,'#ffd99b77');halo.addColorStop(1,'#fabb8400');box(-270,-270,540,540,halo);
   oval(0,0,74,74,'#ffe1a1');oval(-4,-3,68,68,null,'#ffeab2',3);
   path('M-190 18 Q-151 15 -133 4Q-117 6 -97 4 Q-53 6 -31 14L-48 18Z M-30 -19 Q28 -26 58 -32 Q96 -30 120 -19L61 -13Z','#dd938390',null)
  });
  for(let j=0;j<3;j++)for(let x=-20;x<w;x+=75){
   const y=205+j*27-r()*83;
   if(x>640&&x<910&&y<215)continue;
   box(x,y,89,217,['#795774','#553e64','#2d304a'][j]);
   box(x+12,y-9,28,11,['#795774','#553e64','#2d304a'][j]);
   for(let i=0;i<5;i++)for(let a=0;a<4;a++)box(x+4+i*15,y+8+a*15,9,9,r()<.28?'#ffc07b86':'#22263d60')
  }
  for(const [xx,bays] of [[-55,6],[1112,9],[2110,13]])at(xx,0,()=>{
   let W=bays*94;
   box(0,67,W,240,'#372e45',black,5);box(0,90,W,16,'#8e5860',black,3);
   for(let j=0;j<bays;j++)for(let k=0;k<2;k++){
    const x=10+j*94,y=111+k*88,lit=r()>.28;
    box(x,y,72,64,lit?grad(0,y,y+60,'#f39458','#ffe69d'):'#515678','#161c32',6);
    if(lit)pathWindow(x,y);
    box(x-6,y+61,84,6,'#745362',black,2);
    for(let i=1;i<=2;i++)box(x+24*i-2,y,4,60,'#2b2538');
    box(x,y+18,72,4,'#312943')
   }
   function pathWindow(x,y){
    for(let j=0;j<3;j++)if(r()>.42)at(x+11+j*22,y+48,()=>{
      oval(1,-10,6,7,'#664052');path('M-9 12L-8 -3Q0 -9 6 -4L9 12Z','#664052',null)
    },-.1);
    box(x+5,y+3,58,4,'#fff6c7')
   }
  });
  for(let [x,s] of [[320,'十 年 寒 窗    ·    一 夜 定 价'],[1508,'录 取 通 知 书'],[2713,'金 榜 题 名']]){
   at(x,162,()=>{path('M-281 -37L-354 -39 -327 -9 -359 27 -257 32Z M270 -38L354 -39 320 -1 353 32 258 27Z','#9c352e',black,3);box(-281,-47,562,74,'#9d332e',black,4);box(-276,-42,552,62,null,'#dd8f52',2);text(s,0,-10,35,'#ffde8a','center',true)},-.018)
  }
  for(let j=0;j<3;j++){
   const x=420+j*1071;c.beginPath();c.moveTo(x,94);c.quadraticCurveTo(x+406,288,x+812,94);fill(null,'#14182d',3);
   for(let a=0;a<=12;a++){const t=a/12;if(j||a===3||a>6)lamp(x+t*812,119+388*t*(1-t),.48+.15*(a%2))}
  }
  box(0,318,w,30,'#303144',black,3);
  for(let x=0;x<w;x+=44)box(x,269,6,52,'#172333');
  box(0,264,w,9,'#845661',black,3);
  for(let x=0;x<w;x+=234){box(x,244,24,91,'#483948',black,3);box(x-5,242,34,12,'#bf8357',black,2);box(x+3,260,4,65,'#a4674e')}
  for(let y=north;y<h;y+=65)for(let x=0;x<w;x+=102){
   box(x,y,102,65,['#486075','#516578','#506777','#536d7c','#4a6071'][Math.floor(r()*5)],'#36455a',1);
   line([x+3,y+61,x+3,y+3,x+98,y+3],'#c3e9df40',1.6)
  }
  for(let x of [65,880,1310,1926,2362,3140])box(x,north,12,h,'#c7aa7973','#273444',1.5);
  for(let j=0;j<28;j++){
   let x=r()*w,y=367+r()*(h-389),rad=175+r()*170;
   const halo=c.createRadialGradient(x,y,1,x,y,rad);halo.addColorStop(0,j%3?'#5db2ad40':'#ffb67366');halo.addColorStop(1,'#32465c00');box(x-rad,y-rad,rad*2,rad*2,halo)
  }
  box(0,north,w,168,grad(0,north,514,'#12193395','#19233700'));
  for(let j=0;j<22;j++)at(j*151,north,()=>path('M0 0L128 0 344 360 6 38Z','#171d3b36',null));
  for(let i=0;i<3;i++){
   let p=night.stops[i];
   at(p.x,p.y,()=>{
    for(let n of [161,169])oval(0,0,n,n,null,'#fbe8b046',2.4);
    for(let k=0;k<24;k++)at(0,0,()=>line([146,0,155,0],'#fbe8b079',3),k*TAU/24);
    text(['考','志','榜'][i],0,0,162,'#f5db9b37','center',true)
   },-.19);
  }
  for(let x of night.canals){
   for(let [y,bottom] of [[536,810],[1220,1475]]){
    box(x-26,y,374,bottom-y,'#172337');
    for(let l=0;l<17;l++){
     let px=x-26+22*l;box(px,y,22,bottom-y,['#ad7956','#996850','#855749'][l%3],ink,1.5);
     line([px+3,y+4,px+4,bottom-5],'#ffce8a77',2)
    }
    for(let Y of [y+10,bottom-10]){box(x-27,Y-6,376,12,'#523845',black);for(let i=0;i<17;i++)oval(x-14+i*22,Y,3,3,gold)}
    at(x+151,(y+bottom)/2,()=>{for(let i of [-28,0,28])line([i,-18,i+14,0,i,18],'#ffe0a184',7)})
   }
  }
  for(const d of walls){
   if(d.type==='canal'){
    box(d.x,d.y,d.w,d.h,'#22354a',black,3);
    box(d.x+8,d.y+6,d.w-16,d.h-12,grad(0,d.y,d.y+d.h,'#182939','#276379'),'#88a7a7',2);
    for(let j=0;j<275;j++){
     const x=d.x+13+r()*(d.w-58),y=d.y+10+r()*(d.h-21);
     line([x,y,x+5+r()*40,y],j%5?'#78d7d435':'#ffbf7359',1+r()*3)
    }
    for(let j=0;j<14;j++)oval(d.x+32+r()*(d.w-64),d.y+20+r()*(d.h-40),19,10,'#31635d','#164451',2)
   }else if(d.type!=='bench'){
    at(d.x,d.y,()=>path('M0 0L153 0 297 135 139 119Z','#12243864',null),0,d.w/154,.89)
   }
  }
  for(let j=0;j<530;j++)at(w*r(),350+r()*(h-350),()=>path('M-5 1Q-5 -4 4 -4L7 2 0 1 -2 5Z','#fac4729c',null),r()*6);
  box(0,h-38,w,38,'#202336',black,4);for(let x of [0,w-38])box(x,north,38,h,'#283042',black,4);
  specks(w,h,60000)
 })
}
function campusProp(d){
 const {x,y,w,h,type}=d;
 if(type==='canal'){
  for(let i=0;i<3;i++)at(x+w*(.5+.31*Math.sin(clock*.61+i*4+y)),y+h*(.48+.28*Math.sin(clock*.83+i*2)),()=>{
   path('M-18 -6 Q1 -13 12 1L24 -5 20 4 24 9 10 4 Q-4 13 -18 -6Z',i===1?'#f3d7a5a3':'#ff824aa1',null)
  },Math.cos(clock*.65+i*4+y)>0?Math.PI:0);
  for(let u of [x+12,x+w-12])for(let v of [y+18,y+h-16]){
   box(u-9,v-38,18,44,'#663831',ink,3);box(u-14,v-48,28,15,'#eda851',ink,3);lamp(u,v-62,.64)
  }
  return true
 }
 if(type==='tree'){
  at(x+w*.5,y+h*.66,()=>{
   box(-w*.5,-.58*h,w,h,'#76473b',black,3);box(-w*.5,-.8*h,w,h-7,'#bf8159',black,3);box(10-w/2,5-.8*h,w-20,h-22,'#493d3c',black,2);
   path('M-28 -9L-6 -35 -25 -100 -61 -142 -15 -121 4 -85 38 -138 12 -59 23 -10Z','#593737',black,4);
   const f=randomInk(x*18+y);
   for(let j=0;j<3;j++)for(let i=0;i<14;i++){
    let X=(f()-.5)*(w+17)*(1-j*.18),Y=-105-j*31+f()*35,size=14+f()*26;
    at(X,Y,()=>path('M-37 -2L-24 -20 -8 -17 -2 -25 14 -20 17 -12 29 -15 40 7 21 16 8 13 -3 21 -23 13Z',['#89352a','#d55b29','#f19b35'][j],j?'#9c4529':'#542937',1.3),f()*.45,size/34)
   }
   for(let j=0;j<8;j++)at((f()-.5)*w,-134+f()*67,()=>{line([0,-19,0,1],black,1);box(-4,0,10,36,j%2?'#fff0b1':'#bb3327',ink,1);line([0,5,0,22],j%2?ink:paper,1)},Math.sin(clock*2+j)*.13)
  });return true
 }
 if(type==='notice'||type==='honours'){
  at(x,y,()=>{
   for(let u of [13,w-24])box(u,-85,13,h+85,'#803b32',black,3);
   box(0,-77,w,112,'#632e30',black,4);box(6,-70,w-12,95,type==='honours'?'#b13327':'#144541','#e1a45e',2);
   for(let a=0;a<Math.floor((w-16)/46);a++)printSheet(30+46*a,-5,(a%3-1)*.065,35);
   text(type==='honours'?'光 荣 榜    /    去 向 保 密':'录 取 名 单',w/2,-53,21,paper,'center',true);
   path('M-16 -77L4 -97H184L205 -77Z','#203845',black,3);box(-12,-83,w+24,9,'#71473e',ink,2)
  });return true
 }
 if(type==='bench'){
  at(x,y,()=>{for(let v of [14,w-29])box(v,0,15,h,'#233342',black);
   for(let k=0;k<4;k++)box(0,-24+16*k,w,13,k%2?'#9d5b3b':'#cc7940',ink,2);printSheet(w*.63,-6,.34,34)
  });return true
 }
 return false
}
function fallingLeaves(){
 for(let j=0;j<26;j++){
  let x=(j*259+clock*43)%1500-100,y=(j*73+clock*(25+j%15))%845-40;
  at(x,y,()=>path('M-7 -1L-4 -4 0 -2 6 -3 4 2 0 5Z','#ffd36bbb',null),clock+j)
 }
}
