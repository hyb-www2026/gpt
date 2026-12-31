'use strict';
const black='#191c20',ink='#28272a',paper='#fff0c8',gold='#f8bf58',red='#ba392c',mint='#68f1d5',green='#174944';
let c=C,bg,coverArt,tex,grain;
function fill(f,s,w=2){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
function box(x,y,w,h,f,s,n){c.beginPath();c.rect(x,y,w,h);fill(f,s,n)}
function oval(x,y,w,h,f,s,n){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);fill(f,s,n)}
function line(ps,s,n=2){c.beginPath();c.moveTo(ps[0],ps[1]);for(let j=2;j<ps.length;j+=2)c.lineTo(ps[j],ps[j+1]);fill(null,s,n)}
const cache=new Map();
function path(d,f,s=black,n=2){
 let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}
 if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=n;c.stroke(p)}
}
function at(x,y,fn,r=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()}
function text(t,x,y,n=22,f=paper,align='center',brush=false,edge=null){
 c.font=(brush?'':'bold ')+n+'px '+(brush?'Brush,KaiTi,STKaiti,serif':'"Microsoft YaHei","PingFang SC",sans-serif');
 c.textAlign=align;c.textBaseline='middle';
 if(edge){c.lineWidth=4;c.strokeStyle=edge;c.strokeText(t,x,y)}
 c.fillStyle=f;c.fillText(t,x,y)
}
function grad(x,y,h,a,b){let g=c.createLinearGradient(x,y,x,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function layer(w,h,draw,s=1){
 let was=c,img=document.createElement('canvas');img.width=w*s;img.height=h*s;c=img.getContext('2d');c.scale(s,s);c.lineCap=c.lineJoin='round';draw();c=was;return img
}
function randomInk(n){let v=n;return ()=>((v=(v*1664525+1013904223)>>>0)/4294967296)}
function specks(w,h,count){
 const f=randomInk(2023);
 for(let i=0;i<count;i++){
  c.fillStyle=i%2?'#35181718':'#fff5c11c';c.fillRect(f()*w,f()*h,f()*3+.3,f()*1.5+.2)
 }
}
function printSheet(x,y,a,w=47){
 at(x,y,()=>{
  box(-18,-25,37,48,'#47332338');box(-20,-28,37,48,'#ecdbaf',ink,1.2);
  box(-16,-23,28,6,'#945945');
  for(let i=0;i<5;i++)line([-16,-12+i*5,10-(i%2)*5,-12+i*5],'#8e7e60',1.3);
  oval(9,9,6,6,null,red,1.1);line([5,9,8,12,12,4],red,1.7)
 },a,w/37)
}
function seal(x,y,ch,r=38,clr=red,tilt=-.16){
 at(x,y,()=>{box(-r,-r,r*2,r*2,clr,black,2);box(3-r,3-r,r*2-6,r*2-6,null,'#ffe7ae',2);text(ch,0,1,r*1.45,paper,'center',true)},tilt)
}
function windows(x,y,w){
 at(x,y,()=>{
  box(-6,-4,w+12,132,'#322f2c',ink,3);box(0,0,w,119,grad(0,0,119,'#f49d67','#ffedaf'));
  for(let j=0;j<8;j++){let u=j*w/8;box(u,78+Math.sin(j*43)*16,w/8+1,40,'#ce8460')}
  path('M0 118V67L9 77 15 58 19 84 37 54 42 94 68 88 55 111 108 119Z','#786454',null);
  for(let j=0;j<=3;j++){box(j*w/3-4,0,8,124,green,black,2);line([j*w/3+2,5,j*w/3+2,110],paper,1)}
  box(0,41,w,6,green,black);box(-12,115,w+24,10,'#8c6344',black);box(-10,116,w+20,2,gold)
 })
}
function clockFace(x,y){
 at(x,y,()=>{oval(3,3,36,36,'#120e1744');oval(0,0,35,35,'#755340',black,4);oval(0,0,29,29,paper,ink);
 for(let i=0;i<12;i++)at(0,0,()=>line([0,-21,0,-26],ink,2),i*TAU/12);
 line([-16,-3,0,0,7,-18],black,4);line([0,5,-4,-24],red,1.5)})
}
function paintRoom(){
 if(room==='study'){campusFloor();return}
 if(room==='board'){tower();return}
 let w=bounds.w+76,h=bounds.h+213,fin=room==='board',hall=room==='exam',shop=room==='canteen',inkjet=room==='print';
 const r=randomInk(stage*97+5);
 bg=layer(w,h,()=>{
  box(0,0,w,h,'#20262a');
  const colors=fin?['#687471','#72817b','#687772']:hall?['#b68c61','#cb9c6e','#c79766']:inkjet?['#829990','#8b9c91','#97a493']:['#baa37f','#c8b48d','#c2ad8a'];
  c.save();box(38,174,w-76,h-213,colors[1]);c.clip();
  for(let y=167;y<h;y+=64)for(let x=0;x<w;x+=96){
    box(x,y,96,64,colors[Math.floor(r()*3)],'#44312656',1.2);
    line([x+1,y+62,x+1,y+1,x+95,y+1],'#ffefd742',1);
    if(r()<.066)line([x,y+33,x+11,y+27,x+18,y+37,x+28,y+22],'#22171645',1)
  }
  if(fin||hall){
   box(405,171,470,550,fin?'#814136':'#8b4e37',ink,3);
   for(let x of [415,850]){box(x,174,15,550,null,'#e7b666',3);for(let y=186;y<720;y+=28)line([x,y,x+7,y+9,x+15,y],gold)}
   oval(640,437,147,130,null,'#f5ba633f',7);oval(640,437,137,120,null,'#f5ba634f',2);
   text(fin?'资':'纪',640,433,175,'#efb36a4e','center',true)
  }
  for(let i=0;i<40;i++) {
   const x=r()*w,y=171+r()*(h-172);if((x<195||x>w-180||y>h-100)&&r()>.33)printSheet(x,y,r()*3,23+r()*10)
  }
  for(let j=0;j<4;j++)at(82+j*56,170,()=>path('M0 0L42 0L583 760H503Z','#ffecaa34',null));
  for(let j=1;j<4;j++)at(w-362+j*60,171,()=>path('M0 0L46 0L320 544H270Z','#ffe2a529',null));
  box(36,174,w-72,120,grad(0,170,290,'#26161864','#22161200'));
  box(0,h-76,w,77,grad(0,h-76,h,'#100e1300','#0d0f1699'));c.restore();
  box(0,0,w,174,fin?'#494139':'#c9b280',black,4);
  box(0,116,w,54,fin?'#46332a':'#36615a',black,3);
  for(let i=0;i<w;i+=39){line([i,120,i,165],'#141c25a0',2);line([i+3,121,i+3,163],'#ffeeae4d',1)}
  box(0,158,w,16,'#514035',black,3);
  windows(53,24,216);windows(w-270,24,216);
  at(w/2,0,()=>{
   box(-318,3,636,145,'#a06e47',black,4);box(-308,11,616,126,fin?'#321e22':'#183e39',black,3);
   for(let i=0;i<120;i++){let x=-297+r()*465,y=5+r()*126;line([x,y,x+75+r()*60,y+r()*9],'#eae5d608',r()*9)}
   box(-328,140,656,11,'#b78151',ink,3);box(164,130,64,11,black);box(169,130,56,5,'#dd9859');box(-193,134,33,5,paper)
   let board={study:'提高一分，干掉千人',print:'查重率过低，疑似原创',canteen:'一荤一素  ·  肉眼可见',exam:'年 级 纪 律 大 会',fair:'诚聘应届生  ·  五年经验',board:'无 量 教 育 资 本'}[room];
   text(board,0,119,fin?29:30,fin?gold:'#ffeaba','center',true);
   line([-201,134,55,136,198,131],'#fff7d678',1.5)
  })
  clockFace(w/2+375,113);
  for(let i=0;i<3;i++)printSheet(w/2-412+i*24,91+i*9,(i-1)*.23,42);
  for(let x of [0,w-38]){box(x,0,38,h,'#302f30',black,4);for(let y=173;y<h;y+=77)box(x+4,y,27,71,'#594635',black,2)}
  box(0,h-38,w,38,'#332c29',black,4);
  for(let j=0;j<w;j+=117)box(j,h-37,114,11,'#916942',black);
  specks(w,h,29000)
 },Math.min(1.5,window.devicePixelRatio||1))
}
function furniture(d){
 if(room==='study'&&campusProp(d))return;
 const {x,y,w,h,type}=d;
 at(x,y,()=>{
  if(d.blink>0)c.globalAlpha=.72;
  const color=type==='food'?'#69847d':type==='box'?'#8a5945':'#98603c';
  box(4,3,w-8,h-4,color,black,3);
  for(let v of [8,w-20]){box(v,15,12,h-16,'#613e31',ink,3);box(v+3,22,3,h-29,'#b4764b')}
  box(20,h-23,w-40,19,'#382823',black,2);
  for(let i=0;i<3;i++)box(27,h-22+i*5,42+i*8,5,i%2?'#c38e4b':'#ebdbb1',ink,1);
  if(type==='shelf'){
   box(0,-70,w,h+68,'#665144',black,4);for(let j=0;j<h+43;j+=52){
    box(7,j-65,w-14,45,'#292627',black);
    for(let i=9;i<w-21;i+=16){box(i,j-58,16,38,[green,'#996745','#81734f','#ad4831'][i%4+Math.floor(j/52)%3],ink,1.5);box(i+2,j-52,10,12,paper)}
   }
   return
  }
  box(0,-19,w,h-8,'#86563d',ink,3);
  box(0,-27,w,h-8,type==='food'?'#9eb1a7':'#d79857',black,3);
  box(4,-23,w-8,h-16,type==='food'?'#a5bcb4':'#e2ac66','#f4d499',1);
  for(let i=0;i<6;i++)line([w-6-i*7,h-39,w-i*7,h-45],'#805437',1.3)
  if(type==='printer'){box(15,-60,w-30,h,'#e4d7b0',black,4);box(29,-51,w-58,30,'#4f6a65',ink);box(24,-12,w-48,12,ink);printSheet(w/2,4,.02);return}
  if(type==='food'){for(let i=44;i<w-25;i+=76){oval(i,-1,28,18,'#63787b',black);oval(i,-5,23,12,paper,black);oval(i,-6,11,7,'#cd6d39')}return}
  if(type==='box'&&room==='board'){box(0,-28,w,h+24,'#182634',ink,4);box(5,-23,w-10,h+14,null,gold,2);oval(w/2,9,27,27,'#704044',gold,3);text('¥',w/2,10,32,paper);return}
  if(type==='box'){box(w/2-11,-27,22,h+22,'#ebc484',ink);text('易碎',w*.28,0,19,black);return}
  const variation=(x+Math.floor(y*.1))%5;
  if(type==='desk'&&variation%2===0){
   at(w*.32,-3,()=>{
    path('M-38 -14Q-11 -20 0 -10Q14 -19 38 -15L38 14Q11 10 0 17Q-17 12 -38 15Z',paper,ink,2);
    line([0,-10,0,16],ink,1.4);for(let n=0;n<4;n++)line([-31,n*5-10,-6,n*5-8],'#8a775d',1);
    text('早',18,1,19,red,'center',true)
   },-.09)
  }else printSheet(w*.26,-2,.13,35);
  if(w>210){
   line([w*.45,-18,w*.45+4,15],'#8448238a',2);
   at(w*.55,3,()=>{
    if(variation>=2){
     oval(0,3,12,6,ink);box(-9,-32,18,34,'#54818b',black,2);box(-9,-33,18,7,paper,black,2);box(-5,-18,4,13,'#afd5bc')
    }else {box(-18,-10,35,19,'#506570',black,2);line([-16,-4,15,-4],paper,1.5);line([-11,13,19,9],ink,3)}
   })
  }
  if(variation===1||variation===4)at(w-42,h-10,()=>{
   path('M-16 -15Q-16 -34 0 -32Q16 -31 17 -13',null,black,4);
   path('M-22 -16Q-4 -23 21 -16L23 16Q2 22 -24 17Z','#365a6f',black,3);
   box(-15,-2,30,15,'#728b94',ink,2);line([-12,1,11,1],paper,2)
  },.08);
  for(let j=0;j<3;j++){box(w-82,-6-j*6,54,17,paper,black);box(w-84,-11-j*6,58,6,[green,red,'#366080'][j],black)}
  if(type==='lectern'){box(w*.5-38,17,76,28,red,ink);text('讲台',w*.5,31,20,paper,'center',true)}
  else if(d.hp<d.max)path('M61 -26L87 0 71 14 102 35 100 53M71 14L36 21',null,black,3)
 })
}
function ground(){
 if(room==='study')c.drawImage(bg,0,0);else c.drawImage(bg,0,0,bounds.w+76,bounds.h+213);
 if(room==='board')ticker();
 for(const w of walls)if(w.type!=='canal')at(w.x,w.y,()=>{c.transform(1,0,.4,1,0,0);box(0,0,w.w,w.h+13,'#29162347')});
 for(const a of items)at(a.x,a.y,()=>{
  oval(0,3,37,14,'#1d26174d');oval(0,0,42,16,null,a.cd?ink:paper,2);
  if(a.type==='bell'){path('M-29 -7Q-28 -14 -22 -17Q-21 -43 0 -44Q23 -43 23 -18L29 -7Z',gold,black,3);oval(0,-44,6,6,red,ink);box(-32,-8,64,8,'#855332',black,3);line([-14,-23,-8,-34,1,-35],paper,4)}
  else {box(-28,-46,56,40,'#39564f',black,3);text(a.type==='cart'?'餐':'印',0,-26,29,paper,'center',true)}
  let near=dist(a,player)<100;const label=a.cd?Math.ceil(a.cd)+'s':(near?'E  ':'')+({bell:'打铃',cart:'推车',print:'复印'})[a.type];
  box(-42,13,84,24,near?gold:ink);text(label,0,25,15,near?ink:paper)
 })
}
