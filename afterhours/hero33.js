/* 夜班纸偶。坐标原点是角色的碰撞中心。身体受击靠姿态和轮廓，不降低不透明度。 */
const drawHero33 = (() => {
  const ink="#131914", milk="#fff8dd", mint="#45ffdd", moss="#008b77", brass="#f1b34a";
  const forms = new Map();
  function mark(d,fill,edge=ink,size=2,trim=false) {
    let shape=forms.get(d);
    if(!shape){shape=new Path2D(d);forms.set(d,shape)}
    if(trim){ctx.lineWidth=size+3.7;ctx.strokeStyle="#bdffe6";ctx.stroke(shape)}
    if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
    if(edge){ctx.lineWidth=size;ctx.strokeStyle=edge;ctx.stroke(shape)}
  }
  function oval(x,y,w,h,fill,edge=ink,size=2) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.lineWidth=size;ctx.strokeStyle=edge;ctx.stroke()}
  }
  function segment(x,y,u,v,l,m,w,col) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineTo(l,m);
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
  }
  function aim(p,id) {
    const t=p.aimTarget;
    if(!t||t.hp<=0||t.phaseInvulnT>0||id==="orbit")return;
    const sniping=id==="ranged"&&snipeCharge>=.65;
    const color=sniping?"#ffdc67":"#fff3bd";
    ctx.save();
    if(id==="ranged"&&attacking()){
      ctx.setLineDash([6,9]);ctx.strokeStyle="rgba(255,232,169,.65)";ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(p.x,p.y-9);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.setLineDash([]);
    }
    const gap=t.r+7;
    ctx.translate(t.x,t.y);
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);
      segment(gap-8,gap,gap,gap,gap,gap-8,4.8,ink);
      segment(gap-8,gap,gap,gap,gap,gap-8,2.2,color);
    }
    if(sniping)mark("M0 -6 L4 0 L0 6 L-4 0Z",color,ink,1.6);
    ctx.restore();
  }
  function progress(id) {
    if(id==="charge")return chargeFracNow();
    if(id==="melee")return (meleeStep+1)/3;
    if(id==="ranged")return snipeCharge;
    if(id==="orbit")return (1.5-orbitRScale)/.9;
    let marks=0;
    for(const e of enemies){
      if(!e.stampMarks||e.hp<=0)continue;
      marks=Math.max(marks,e.stampMarks);
      for(let i=0;i<e.stampMarks;i++)
        oval(e.x+10*(i-(e.stampMarks-1)/2),e.y-e.r-17,3.7,3.7,"#c83623",milk,1.4);
    }
    return marks/3;
  }
  function locator(p,fraction,scale) {
    ctx.save();ctx.translate(p.x,p.y+15*scale);ctx.scale(scale,scale);
    oval(0,0,32,12,"rgba(12,40,34,.64)",ink,6);
    oval(0,0,32,12,null,mint,3.2);
    if(p.invuln>0){
      const fade=Math.min(1,p.invuln*5);
      oval(0,0,37,15,null,"rgba(255,249,184,"+fade+")",2.3);
    }
    if(fraction>0){
      const f=Math.min(fraction,1);
      mark("M-21 12 L22 12 L20 19 L-20 19Z",ink,ink,1.5);
      ctx.fillStyle=f>=.98?"#ffdc64":"#affff2";ctx.fillRect(-19,13.5,38*f,4);
    }
    ctx.restore();
  }
  function leg(side,stride,lift,y) {
    const x=side*5, kx=x+stride*.46+lift*.35;
    const fx=x+stride,fy=16-lift-y;
    segment(x,0,kx,7-lift*.5,fx,fy,9,"#b0ffe5");
    segment(x,0,kx,7-lift*.5,fx,fy,6.5,ink);
    ctx.save();ctx.translate(fx,fy);ctx.rotate(-stride*.024+lift*.04);
    mark("M-4 -3 L2 -4 Q4 -1 8 0 L9 3 L-4 3Z","#25343a",ink,1.8);
    mark("M-2 1.8 L7 1.5",null,milk,1.2);
    ctx.restore();
  }
  function scarf(t,speed,run) {
    ctx.save();ctx.translate(-6,-16);ctx.rotate(.17*speed-.3+.09*Math.sin(t+run));
    ctx.scale(.85+.29*speed,1);
    mark("M1 3 Q-9 -5 -20 -2 L-18 6 L-34 3 L-25 14 L-11 14 L-14 6 L-3 8Z",moss,ink,2.3);
    ctx.rotate(.22+.17*Math.sin(t*1.2));
    mark("M3 0 Q-6 -11 -21 -9 C-27 -8 -32 -2 -45 -9 L-38 -1 L-43 3 Q-36 6 -23 2 Q-14 -1 -11 5 L1 9Z",mint,ink,2.5,true);
    mark("M-8 -3 Q-18 -9 -24 -5 M-34 -3 L-31 1 M-31 -3 L-28 1",null,moss,1.8);
    ctx.restore();
  }
  function face(p,turn,hurt,speed,t) {
    ctx.save();ctx.translate(0,-33);
    ctx.rotate(.11*Math.sin(t)*speed-.47*turn-.10*hurt);
    /* 不对称发梢与耳后的黄铜签字笔，避免和小怪的方头轮廓混在一起。 */
    mark("M-16 -10 L9 -15 L18 -9 L17 5 L12 14 L1 18 L-11 14 L-18 5Z","#ffedbf",ink,2.7,true);
    mark("M-16 4 Q-20 4 -24 -5 L-20 -3 L-26 -16 L-17 -13 L-21 -23 Q-11 -18 -4 -21 Q8 -27 14 -21 L20 -24 L17 -17 Q23 -14 20 -6 L13 -10 L10 -5 L5 -10 L-1 -4 L-2 -9 L-13 -1 L-11 -8Z",ink,ink,2.3,true);
    mark("M-17 -15 Q-11 -11 -3 -17 M1 -18 L8 -20 M-8 -10 L-6 -13 M-20 -8 L-17 -6",null,"#687670",1.55);
    mark("M-16 6 L-25 -13 L-24 -18 L-20 -16 L-12 2Z",brass,ink,1.6);
    oval(-14,6,4.3,4.3,"#ffc18d");
    if(roleId==="grinder")mark("M-16 -11 L19 -17 L19 -12 L-14 -6Z","#b53826",ink,1.5);
    if(roleId==="veteran")mark("M-10 -15 L10 -19 L13 -14 L-9 -10Z","#f7cf7d",ink,1.5);
    const eyeY=Math.sin(p.aim)*1.5,eyeX=Math.abs(Math.cos(p.aim))*1.85;
    for(const x of [-5,11]){
      oval(x,2,7.7,8,milk,ink,2.8);
      oval(x+eyeX,2+eyeY,2.35,3.9,ink,null);
      oval(x-3,-1.3,1.7,1.65,"#fff",null);
    }
    mark("M-12 -6 L-1 -4 M7 -4 L16 -7 M-13 8 L-11 11 M-10 9 L-9 11",null,ink,1.7);
    mark(hurt>.3?"M0 11 L5 10 L6 14 L1 14Z":"M0 13 Q4 11 7 12",hurt>.3?ink:null,ink,1.7);
    ctx.restore();
  }
  function weapon(p,id,now,bob,kick,reach) {
    ctx.save();ctx.translate(p.x,p.y+bob-10);ctx.rotate(p.aim);
    const length=16-kick+reach;
    segment(0,2,Math.max(length*.46,2),4,length,0,10,ink);
    segment(0,2,Math.max(length*.46,2),4,length,0,5,milk);
    ctx.translate(length,0);
    oval(0,0,6,5,"#fed99f",ink,2.3);
    ctx.scale(1.45,1.45);paintWeapon32(id,now,false);ctx.restore();
  }
  return function drawHero33(now) {
    if(state==="dead"||!form)return;
    const c=ctx,p=player,id=form.id,dir=p.face<0?-1:1;
    const speed=Math.min(1,Math.hypot(p.vx,p.vy)/258);
    const t=now*.006, step=Math.sin(p.walkT), swing=Math.cos(p.walkT);
    const scale=Math.max(1.06,Math.min(1.36,p.r/14));
    const hurt=Math.min(1,(p.hurtT||0)/.34);
    const attack=p.swingT>0?1-p.swingT/p.swingDur:1;
    const kick=typeof armKick32==="function"?armKick32(id):0;
    const slice=id==="melee" ? Math.sin(Math.PI*attack)*Math.sin((attack-.24)*Math.PI*1.5):0;
    const reach=slice*5;
    const turn=.17*p.vx/302*dir+slice*.28-.015*kick-.14*hurt;
    const bob= -5.1*speed*Math.abs(step)+Math.sin(t*.77)*.85*(1-speed)+2.8*hurt;
    const behind=Math.sin(p.aim)<-.45;
    c.save();c.lineJoin="round";c.lineCap="round";c.setLineDash([]);
    const active=state==="playing";
    if(active)aim(p,id);
    locator(p,active?progress(id):0,scale);
    if(behind)weapon(p,id,now,bob,kick,reach);
    c.save();c.translate(p.x,p.y+bob);c.scale(dir*scale,scale);
    for(const side of [-1,1]){
      const phase=side*(p.vx*dir<0?-1:1);
      leg(side,phase*step*12.5*speed,Math.max(0,swing*phase)*speed*9,bob/scale);
    }
    c.rotate(turn);c.scale(1+hurt*.13,1-hurt*.09);
    scarf(t,speed,step);
    /* 甩袖与黄铜袖扣。 */
    c.save();c.translate(-10,-10);c.rotate(-.44-.79*speed*step-.2*slice);
    mark("M-3 -4 L4 -3 L6 11 L-5 10Z",milk,ink,2.1,true);
    oval(0,13,4.5,4.5,"#ffdc9d");
    mark("M-5 5 L5 6 L6 10 L-5 9Z",mint,ink,1.5);c.restore();
    mark("M-13 -15 Q-5 -20 10 -15 L13 2 L6 4 L3 3 L-1 6 L-14 4 L-11 -3Z",milk,ink,2.5,true);
    mark("M-7 -13 L-2 -5 L1 -11 L7 -5 L10 -13 M-10 1 L-7 -3 M-7 1 L-6 0",null,"#877455",1.35);
    mark("M1 -14 L6 -9 L5 -7 L9 1 L6 6 L1 2 L2 -7 L-1 -9Z",moss,ink,1.6);
    if(roleId==="intern")mark("M-10 -8 L-3 -8 L-2 2 L-9 1Z",brass,ink,1.65);
    face(p,turn,hurt,speed,t);
    mark("M-13 -20 Q-1 -15 12 -20 L11 -12 Q-3 -9 -13 -14Z",mint,ink,2.1);
    mark("M-7 -15 L5 -15",null,moss,1.4);
    c.restore();
    if(!behind)weapon(p,id,now,bob,kick,reach);
    if(subForm&&state!=="menu"){
      const x=p.x-dir*32*scale, y=p.y-48*scale+bob;
      oval(x,y,10,10,ink,milk,1.6);
      c.textAlign="center";c.textBaseline="middle";c.font="bold 13px "+HAND_FONT;
      c.fillStyle=milk;c.fillText(subForm.icon,x,y+.6);
    }
    c.restore();
  };
})();
