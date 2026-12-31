'use strict';
// The shareholder meeting occupies a suspended trading floor. Keep threats out of the reflections.
function tower(){
 const r=randomInk(604);
 bg=layer(1280,720,()=>{
  box(0,0,1280,720,grad(0,40,720,'#381e38','#a94b49'));
  oval(640,105,252,207,'#ffac51');oval(640,105,246,202,null,paper,2);
  for(let k=0;k<3;k++)for(let x=-3;x<1320;){
   let top=70+185*r()+k*38,w=46+72*r();
   let tone=['#703448','#48243b','#191b2d'][k];
   box(x,top,w,720,tone);box(x+9,top-14,w-27,23,tone);
   box(x+14,top-65,2,55,tone);oval(x+15,top-65,2.5,2.5,gold);
   for(let y=top+12;y<720;y+=14)for(let u=7;u<w-5;u+=11)if(r()>.3)box(x+u,y,6,8,r()>.6?'#feca74af':'#da695962');
   x+=w+4
  }
  for(let j=0;j<14;j++){
   let x=j*102;
   line([x,0,x,177],black,9);line([x+4,0,x+4,177],'#f3c77e',2);
   line([x,176,x+52,69,x+102,176],black,4)
  }
  box(0,152,1280,24,'#100f1c',black);line([0,154,1280,154],gold,2);
  for(let i=0;i<9;i++)text(['学分  −8.2','出勤  +0.1','学费  +40%','时薪  0.01','青春  −99%'][i%5],60+i*145,165,13,i%2?'#fe8c66':'#f2c465');
  box(35,172,1210,512,'#101729ee',black,5);
  c.save();c.clip();
  const glow=c.createRadialGradient(640,425,108,640,425,608);glow.addColorStop(0,'#633244');glow.addColorStop(1,'#1a2338af');box(35,172,1210,512,glow);
  for(let i=-9;i<=9;i++){
   line([640+i*65,173,640+i*150,685],'#ffd48328',1.6);
   line([640+i*65,173,640+i*150,685],'#13152f48',.8)
  }
  for(let y=173;y<688;y+=(y+120)*.17)line([32,y,1250,y],'#ffe3c32c',1.3);
  for(let i=0;i<130;i++){
   let x=r()*1270;line([x,172,x+(x-640)*.115,180+r()*185],'#ffcc7a0c',2+r()*8)
  }
  for(let v of [-1,1])at(640,428,()=>{
   path('M380 127L326 -85 288 44 244 -52 116 -42 71 -105 0 -89L0 -70 66 -83 104 -17 232 -36 286 91 324 -46 367 158 480 26 640 54 640 27 475 5Z','#fdba6517',null);
   for(let j=0;j<6;j++)at(0,0,()=>path('M165 12L235 0 165 -12 194 0Z','#fbcb795e',null),j*Math.PI/3+.25)
  },0,v,1);
  for(let d of [175,163,132])oval(640,428,d,d*.9,null,'#f3bb7552',d===163?6:2);
  text('资',640,423,153,'#ffd07743','center',true);
  for(let x of [54,1165])for(let j=0;j<7;j++)at(x,184+72*j,()=>path('M0 0L29 10 56 0 29 15Z','#e7b26863',null));
  c.restore();
  for(let n of [0,7])box(38+n,174+n,1204-2*n,507-2*n,null,n?'#95755d':gold,n?1.7:3);
  for(let x of [0,1260])box(x,166,20,531,ink,gold);
  specks(1280,720,18000)
 },Math.min(1.5,devicePixelRatio||1))
}
function ticker(){
 for(let j=0;j<10;j++){
  const x=18+(clock*37+j*117)%1210,y=686+Math.sin(j)*4+(j%4)*8;
  line([x,y,x+19,y],'#ffad7044',2)
 }
 if(boss?.phase>1){
  for(let x of [40,1237])box(x,176,3,503,boss.phase===3?'#ff4630':'#fff2a3');
  for(let i=0;i<20;i++){
   let x=46+i*61;box(x,688,42,4+Math.abs(Math.sin(i+clock*1.9))*19,boss.phase===3?'#f68742':'#dfad69')
  }
 }
}
