const black='#211c1a',cream='#f3daac',red='#af2b1c',teal='#284946'
function path(d,fill,edge=black,w=2.6){
 let a=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(a)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(a)}
}
function oval(x,y,rx,ry,fill,edge=null,w=2){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function stroke(x,y,u,v,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function letter(msg,x,y,size,col=cream,border=black,w=5){
 c.font='bold '+size+'px "Microsoft YaHei", sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(border){c.lineWidth=w;c.strokeStyle=border;c.strokeText(msg,x,y)}
 c.fillStyle=col;c.fillText(msg,x,y)
}
function atPos(x,y,a=0,k=1){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
function shadow(o,r){oval(o.x,o.y+r*.76,r*1.19,r*.37,'#402a2254')}
function legs(t,r=1){
 for(let i of [-1,1]){
  let k=sn(t)*7*i
  atPos(7*i,8,-k*.043,r)
  path('M-3 0 L3 0 L1 9 L6 13 L3 14 L-3 12 L-2 9 Z',black,black,1.4);c.restore()
 }
}
function teeth(a=1){
 atPos(2,1,0,a)
 path('M-11 -2 Q-4 2 12 -4 L16 6 L0 12 L-9 6 Z',black)
 path('M-8 0 L-5 5 L-3 1 L1 6 L3 0 L7 4 L10 -2 M3 10 L6 5 L9 8 L12 3 L15 6',cream,null)
 c.restore()
}
function monster(e){
 let {x,y,r,type,phase:t}=e,sc=r/22
 if(e.entry>0){oval(x,y,r*1.25,r*.54,'#321d1833',red,2.4);sc*=1-e.entry/.45}
 shadow(e,r)
 let j=e.ice>0?0:sn(t),hurt=e.flash>0
 atPos(x,y-3-Math.abs(j)*3*sc,e.wind>0?sn(t*6)*.06:j*.059,sc)
 c.scale(e.face<0?-1:1,1)
 if(hurt)c.scale(1.19,.79)
 if(e.wind>0)c.scale(1.12,.84)
 let body=hurt?'#fff9dd':e.ice>0?'#a6d8d1':e.elite?'#dc8146':'#c99858'
 if(type==='file'){
  legs(t)
  path('M-19 9 L-23 -16 L-10 -17 L-7 -13 L16 -18 L18 9Z',body)
  path('M-15 -2 L-12 -21 L10 -22 L14 -15 L15 -1Z',cream,black,1.7)
  path('M-18 14 L-21 -10 L20 -13 L17 12 L-6 16Z',body)
  path('M-13 -14 L-1 -15 L-2 -9 L-10 -9 Z',black)
  path('M-11 -13 Q-17 -30 -8 -26 Q-5 -25 -4 -14',null,black,1.8)
  path('M-17 1 l5 8 m-5 -4 l4 6 M-6 -7 l6 3 m10 -1 l5 -4',null,black,1.6)
  teeth(.94)
 }else if(type==='stamp'||type==='boss'){
  legs(t,1.16)
  path('M-17 9 L-26 -2 L-33 9 L-32 13 M16 8 L24 -2 L32 11',null,black,3.4)
  path('M-10 -6 Q-2 -16 -10 -24 C-25 -42 19 -50 12 -28 Q4 -17 10 -6 Z',hurt?'#fff2c8':'#873e23')
  path('M-9 -30 Q-9 -39 1 -38 M-5 -26 L-3 -17',null,'#e29c61',1.6)
  path('M-22 -7 Q0 -15 21 -7 L22 12 L-22 12 Z',body)
  path('M-23 8 L23 8 L22 15 L-23 15Z',red)
  path('M-12 -4 L-2 -1 L-6 3 L-11 1 M11 -4 L2 -1 L6 3 L11 1',black)
  if(e.boss){path('M-18 -23 L-20 -39 L-11 -33 L-4 -45 L3 -35 L16 -42 L14 -26 Z','#deaf4d',black,2);oval(-3,-35,2,3,red)}
 }else if(type==='dart'){
  c.rotate(e.run>0?.18:-.05)
  path('M-26 -19 L31 0 L-21 14 L-12 1 Z',hurt?'white':'#eee3c6')
  path('M-26 -19 L-4 4 L31 0 L-12 -2 L-18 16 L-4 5',body,black,2)
  path('M-3 -7 L7 -3 L-2 -3 Z',red,black,1.3)
  stroke(-21,-11,-15,-7,black,1.4)
 }else if(type==='eye'){
  atPos(-13,0,-j*.56);path('M0 0 L-20 -22 L-13 -6 L-22 -9 L-8 9 Z',cream);c.restore()
  oval(0,0,21,17,body,black,3);oval(3,0,15,13,cream,black);oval(8,1,8,10,red,black);oval(9,2,3,7,black);oval(6,-3,2,2,'white')
  path('M-11 -13 l-5 -8 M-3 -17 l-2 -8 M7 -16 l2 -8 M14 -11 l5 -8',null,black,2.5)
 }else if(type==='ghost'){
  path('M-17 16 Q-23 -16 -10 -21 Q16 -30 18 -8 L23 15 L11 11 L7 20 L1 13 L-10 21 L-10 13 Z',hurt?'#fff':cream)
  oval(0,-5,6,9,black);oval(13,-6,3,6,black);stroke(-14,-8,-11,2,'#916c4b',1)
 }else{
  legs(t)
  path('M-19 -13 L-7 -29 L12 -23 L14 -11Z',cream)
  path('M-22 -15 L20 -17 L24 12 L-22 14 Z',hurt?'#fff':teal)
  path('M-14 -8 l9 2 M15 -9 l-5 3',null,'#eaaa54',3)
  teeth(1.12)
 }
 c.restore()
 if(e.elite||e.boss||e.hp<e.max){let y=e.y-e.r*(e.boss||type==='stamp'?2.35:1.73);stroke(x-r,y,x+r,y,black,6);stroke(x-r,y,x-r+2*r*clamp(e.hp/e.max,0,1),y,red,3)}
 if(e.elite)letter('★',x,y-r*1.7,18,'#ffc353',black,3)
 if(e.ice>0)oval(x,y,r+6,r+9,'#75deea66','#337f87',3)
}
function hero(o,copy=false){
 let x=o.x,y=o.y,run=hyp(p.vx,p.vy)>.1,face=cs(p.aim)<0?-1:1,t=run?p.step:g.time*2,sw=clamp(p.swing/.2,0,1)
 shadow(o,27);atPos(x,y-5-(run?3:1.3)*Math.abs(sn(t)),0,1.19)
 if(copy)c.globalAlpha=.6
 else if(p.inv>0&&Math.floor(p.inv*14)%2)c.globalAlpha=.55
 c.scale(face,1)
 legs(run?t:.4,1.4)
 atPos(-3,-9,sn(t)*.09)
 path('M-6 -5 Q-26 -3 -35 -7 Q-50 -10 -56 -4 Q-49 -6 -45 1 L-54 5 Q-36 5 -38 12 L-42 19 Q-25 7 -17 13 L-4 5Z','#34344b')
 path('M-39 2 L-27 3 L-15 0 M-34 8 L-25 5',null,'#a59781',1.4);c.restore()
 path('M-9 -10 L7 -10 L13 13 L-3 10 L-18 14 Z','#223435')
 path('M-2 -6 L4 10 L10 11 L5 -8Z','#a53a24',black,1.2)
 path('M-18 -11 L-24 -26 L-11 -46 L14 -41 L24 -22 L12 -9 L-3 -6 Z','#ebcd98')
 path('M-23 -27 L3 -25 L14 -41 L-9 -36 Z','#fae7be',black,1.7)
 path('M-12 -12 L6 -29 L19 -26 L21 -17 L12 -8 L1 -6Z','#181a1c')
 oval(4,-17,2.2,3.7,'#ffefa9');oval(14,-20,1.8,3.1,'#ffefa9')
 path('M-15 -31 Q-22 -35 -19 -38 Q-17 -41 -10 -35 L-6 -30 Q-6 -25 -11 -27 L-16 -33',null,'#8a5c25',2.4)
 path('M-15 -21 l5 3 M-14 -24 l5 3 M-6 -41 l11 1',null,'#8b613d',1)
 c.restore()
 atPos(x,y-6,p.aim+face*sw*.28,copy?.76:1)
 c.translate(11-sw*6,0)
 let steel=p.gifts.length?'#ffce56':'#e5dfc3'
 if(p.gifts.length){
  c.scale(1.22,1.16)
  path('M10 0 L-8 -15 L18 -9 L28 0 L18 9 L-8 15Z','#86291b',black,1.7)
  oval(15,0,12,12,null,'#d39539',2)
 }
 if(p.w===0&&!copy){
  for(let i of [1,-1]){
   atPos(22,0,i*(.08+.16*sw+.12*p.charge))
   oval(-13,-4*i,10,6,null,black,5);oval(-13,-4*i,10,6,null,'#ca9249',2.5)
   path('M-5 -3 L19 -4 L49 -1 L10 4 L-5 3Z',steel,black,2.2)
   stroke(7,0,34,-1,'#928474',1.2);c.restore()
  }
  oval(22,0,5,5,'#d3a253',black)
 }else if(p.w===1||copy){
  path('M-8 0 L28 -5 L39 -3 L39 4 L27 5Z',teal)
  path('M38 -5 L47 -8 L71 0 L47 8 L38 5 Z',steel)
  stroke(52,0,69,0,black,1.6);oval(51,0,3,3,black)
 }else{
  path('M-7 -6 L28 -4 L28 4 L-7 6Z','#963427')
  path('M23 -19 L41 -22 L41 22 L23 19 Z',steel)
  stroke(42,-20,42,20,red,6)
 }
 p.chain.forEach((m,i)=>oval(11+i*7,1,3.3,3.3,({spark:'#51e1f5',frost:'#afe7ff',blast:'#eb4225',pull:'#ee9c40'})[m]||'#90b95e',black,1))
 c.restore()
 if(held&&!copy){c.beginPath();c.arc(x,y,42,-Math.PI/2,p.charge*TAU-Math.PI/2);c.strokeStyle=black;c.lineWidth=7;c.stroke();c.strokeStyle=p.charge>=1?'#ffc74c':'#d63221';c.lineWidth=4;c.stroke()}
}
function drawFx(f){
 let k=1-f.t/f.life
 c.save()
 if(f.kind==='speck'){
  c.globalAlpha=1-k*k;atPos(f.x,f.y,k*8,f.size);c.fillStyle=f.col;c.fillRect(-.65,-.35,1.5,1);c.restore()
 }else if(f.kind==='words'){
  c.globalAlpha=Math.min(1,4*(1-k));letter(f.msg,clamp(f.x,87,1195),f.y-k*48,24,f.col,'#ffebc6',4)
 }else if(f.kind==='ring'){
  c.globalAlpha=(1-k)**1.3;let r=f.r*(1-(1-k)**3)
  oval(f.x,f.y,r,r*.85,null,f.col,9*(1-k)+1)
  oval(f.x-2,f.y+3,r*.91,r*.74,null,'#fff6cf',3)
 }else if(f.kind==='line'){
  c.globalAlpha=1-k;stroke(f.x,f.y,f.u,f.v,f.col,f.wide)
 }else if(f.kind==='slash'){
  atPos(f.x,f.y,-.55,f.r*(.55+Math.sqrt(k)*.8))
  c.globalAlpha=1-k*k
  for(let i=0;i<12;i++){c.rotate(Math.PI/6);path('M0.43 0 L1.28 -0.08 L0.68 0.05 Z',i%2?'#eed894':'#96271e',null)}
  path('M-1.65 .11 Q-.3 -.42 1.65 0 Q0 -.2 -1.65 .11Z','#fff9dc','#601b14',.018)
  c.restore()
 }else if(f.kind==='snip'){
  c.globalAlpha=1-k*k
  for(let i of [-1,1]){atPos(f.x,f.y,-.67*i,f.r*(.8+k*.5));path('M-1 0 Q-.2 -.13 1 .04 Q0 -.02 -1 .08 Z','#fff0be',red,.025);c.restore()}
 }else if(f.kind==='danger'||f.kind==='seal'){
  let danger=f.kind==='danger',color=danger?'#a02519':'#186962'
  oval(f.x,f.y,f.r,f.r,danger?'#b21b102b':'#1c7a7522',color,3)
  oval(f.x,f.y,f.r*k,f.r*k,null,color,4)
  letter(danger?'!':'印',f.x,f.y,41,color,'#ffefc4',3)
 }
 c.restore()
}
function render(){
 c.clearRect(0,0,1280,720)
 if(!g||mode==='home'||mode==='pick'||mode==='guide')return
 c.save();c.lineJoin=c.lineCap='round'
 if(shake>.25)c.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2)
 if(g.room==='boss'||g.room==='vault'){c.fillStyle=g.room==='boss'?'#982c1c1b':'#4334541c';c.fillRect(0,0,1280,720)}
 for(let v of g.pools){oval(v.x,v.y,144,128,'#318e9e42','#397577',2);oval(v.x+6,v.y+6,125,110,null,'#eff7d780',4)}
 for(let f of fx)if(['danger','seal'].includes(f.kind))drawFx(f)
 for(let v of g.props)if(v.hp){shadow(v,20);atPos(v.x,v.y,-.14)
 path('M-10 -24 L9 -24 L7 -12 L17 -7 L16 13 L-16 13 L-18 -6 L-8 -11 Z','#35455a')
 path('M-10 -25 L10 -25 L10 -20 L-10 -20Z','#ae723d')
 path('M-12 -4 L11 -4 L10 10 L-12 10 Z',cream,black,1.5);letter('墨',0,3,13,black,null);c.restore()}
 for(let e of g.en)if(e.wind>0&&['dash','shoot'].includes(e.skill)){
  let r=e.skill==='dash'?(e.boss?342:227):86
  c.setLineDash([10,7]);stroke(e.x,e.y,e.x+cs(e.ang)*r,e.y+sn(e.ang)*r,red,5);c.setLineDash([]);letter('!',e.x,e.y-e.r*2,29,red,'#fff0bf',3)
 }
 let last=p
 for(let v of targets()){stroke(last.x,last.y,v.x,v.y,'#ffdf9c',5.3);stroke(last.x,last.y,v.x,v.y,red,p.charge>=1?4.7:2.5);last=v}
 if(last!==p)stroke(last.x,last.y,p.x,p.y,red,2);if(p.gifts.includes('net')&&last!==p){let nodes=[p,...targets(),p];for(let i=1;i<nodes.length;i++){let a=nodes[i-1],b=nodes[i];for(let k=0;k<6;k++){let u=(g.time*1.5+k/6)%1;oval(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,3,3,'#ffec9f',red,1)}}}
 for(let e of g.en)if(e.hp>0)monster(e)
 for(let o of g.allies)hero(o,true)
 hero(p)
 for(let v of targets()){oval(v.x,v.y+7,v.r*1.15,7,null,red,3);oval(v.x+v.r,v.y+5,4,4,'#ffbf5a',red)}
 for(let r of g.rings)for(let i=0;i<r.count;i++){let o=blade(r,i);atPos(o.x,o.y,o.a);path('M0 -27 L10 4 L-4 14Z','#ffedba');c.restore()}
 for(let b of g.bul){if(b.enemy){oval(b.x,b.y,9,9,'#bd2819',black,2.5);oval(b.x,b.y,4,4,'#fff1bb')}else{atPos(b.x,b.y,Math.atan2(b.vy,b.vx));path('M-17 -5 L12 0 L-11 5 L-4 0Z','#ffefc5',black,2);c.restore()}}
 for(let f of fx)if(!['danger','seal'].includes(f.kind))drawFx(f)
 if(p.hp<p.max*.27){let grad=c.createRadialGradient(640,360,255,640,360,692);grad.addColorStop(0,'#80100000');grad.addColorStop(1,'#9a18004e');c.fillStyle=grad;c.fillRect(0,0,1280,720)}
 c.restore()
 if(held&&p.charge>=1&&g.links.length&&g.wave===1&&g.cutCount<3&&p.y>193)letter('松手！',p.x,p.y-79,25,red,'#ffefbf',5);if(g.duration>0)letter(g.notice,640,97,25,'#3c2315','#fff0ce',5)
 else if(g.combo>=3)letter(g.combo+' 连击',640,95,31,red,'#fff0ce',5)
 drawHud()
}
