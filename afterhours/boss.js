/* 夜班终审 · 纸翼与黄铜擒纵机。所有坐标以角色的碰撞中心为原点。 */
function paintBoss32(e, now, flash) {
  const c = ctx, t = now * .001, sin = Math.sin, pi = Math.PI;
  const rank = e.bossVariant, chief = rank === "chairman", dir = rank === "director";
  const phase = e.bossPhase || 0, angry = phase >= 3, guard = e.phaseInvulnT > 0;
  const wind = e.chargeState === 1, dash = e.chargeState === 2, volley = e.spiralLeft > 0;
  const call = !!e.citePending, attack = wind || dash || volley || call;
  const lean = (wind ? -.16 : dash ? .23 : .023 * sin(t * 3)) * (e.chargeVx || 1);
  const beat = sin(t * (angry ? 6.7 : 4)), bob = beat * 2 + (wind ? 9 : dash ? -4 : 0);
  const kick = Math.sin((e.wob || 0) * 1.9) * 5;
  const ink = "#161313", soot = "#282425", lead = "#434547", paper = "#ffeac2";
  const trim = chief ? "#fcbd50" : dir ? "#8bd6c4" : "#d59951";
  const scarlet = "#ba3021", light = attack || angry ? "#ff4720" : "#e34929";
  const coat = flash ? "#dccfb5" : chief ? "#543032" : dir ? "#284948" : "#283238";
  const cache = paintBoss32.paths || (paintBoss32.paths = new Map());
  function path(d, fill, sw = 2.6, stroke = ink) {
    let p = cache.get(d);
    if (!p) { p = new Path2D(d); cache.set(d, p); }
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (sw) { c.lineWidth = sw; c.strokeStyle = stroke; c.stroke(p); }
  }
  function dot(x,y,r,fill,sw = 0,stroke = ink) {
    c.beginPath(); c.arc(x,y,r,0,2*pi);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (sw) { c.lineWidth = sw; c.strokeStyle = stroke; c.stroke(); }
  }
  function mirror(draw) {
    for(let s = -1; s <= 1; s += 2) {
      c.save(); c.scale(s,1); draw(s); c.restore();
    }
  }
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (guard || angry) {
    c.save(); c.translate(0,-43); c.rotate(t * (guard ? 1.9 : .25));
    const radius = guard ? 86 + sin(t*7)*4 : 81;
    const hue = guard ? "#fcd274" : "#9d241d";
    dot(0,0,radius,null,3,hue);
    c.setLineDash([3, 6]); dot(0,0,radius-5,null,2,hue); c.setLineDash([]);
    for(let j=0;j<12;j++) {
      c.rotate(pi / 6); c.save(); c.translate(0,-radius);
      path("M-4 0L0 -9 4 1 0 5Z",hue,1.5); c.restore();
    }
    c.restore();
  }
  /* The shoes plant on alternate beats while the torso loads the spring. */
  mirror(s=>{
    c.translate(11,6); c.rotate(s*kick*.025);
    path("M-8 -7L9 -9 6 17 10 20 5 22 7 33 -3 34 -6 18Z",soot,3);
    c.translate(0,32-Math.max(0,s*kick));
    path("M-3 -6L6 -8 18 -3 20 2 -5 3Z",ink);
    path("M5 -5L12 -3",null,1.8,trim);
  });
  c.translate(0,bob); c.rotate(lean);
  /* A fan of torn time sheets. Each phase releases one more pair. */
  mirror(s=>{
    c.translate(18,-39);
    const feathers = 2 + phase + (dir ? 1 : 0);
    c.rotate((wind ? -.43 : dash ? .6 : .12*beat) + (volley ? .16*sin(t*22) : 0));
    for(let j=feathers-1;j>=0;j--) {
      c.save(); c.rotate(.33 + j*.29 + .038*sin(4*t+s+j));
      c.scale(1,(dir ? 1.15 : 1) - j*.07);
      path("M-10 0L-8 -65 -3 -62 1 -69 5 -65 12 -73 10 -35 7 -30 10 -27 7 2Z",
        j%2 ? "#cfb27e" : "#f3dfb0",2.8);
      path("M-5 -50L6 -52M-4 -46L4 -47M-4 -42L6 -43M-4 -38L0 -38M-4 -33L4 -34",null,1.3,"#796344");
      path("M-6 -56L7 -58",null,3,angry ? light : scarlet);
      c.restore();
    }
  });
  /* Pinstripe tails, peaked lapels, pilot light. */
  path("M-37 -48L-16 -60 18 -58 38 -46 20 -11 29 24 10 15 2 19 -6 12 -31 24 -19 -11Z",coat,4);
  path("M-13 -46L0 -3 14 -48Z",paper,2);
  path("M-6 -39L7 -39 3 -31 7 -9 2 -2 -5 -11 -2 -30Z",light,2);
  mirror(()=>{
    path("M11 -48L27 -46 18 -34 24 -31 2 -6Z",chief ? trim : lead);
    path("M19 -10L24 16M16 -5L20 14M13 -2L15 11M10 2L11 10",null,1,"#a89974");
  });
  dot(0,3,4,trim,1.5); dot(0,3,1.7,ink);
  /* Accordion arms and three steel letter openers. */
  mirror(s=>{
    const lifted = guard || call || (wind && s === 1);
    c.translate(29,-41);
    c.rotate((lifted ? -1.18 : volley ? -.74 : dash ? .38 : .1*sin(4*t+s)) + s*.035);
    path("M-9 -4Q12 -17 23 3L34 24 26 33 15 32 7 11 -3 14Z",coat,4);
    path("M0 -6L14 -6 20 1M8 3L17 17",null,1.7,trim);
    if(chief) path("M-3 -10L20 -17 30 5 9 9Z",trim,3);
    c.translate(24,23); c.rotate(.17*s*beat);
    path("M-13 -6L9 -12 15 -1 -10 7Z",paper,2.6);
    path("M-13 2L8 -5 17 9 10 17 -8 19 -17 10Z",lead,3);
    dot(0,8,6,trim,2); dot(0,8,2,ink);
    for(let j=-1;j<=1;j++) {
      c.save(); c.translate(10*j,14);
      c.rotate(.13-j*(attack ? .55 : .29+.1*beat));
      path("M-5 0L4 -3Q9 14 -6 22Q0 12 -5 0Z",attackingClaw(),2);
      c.restore();
    }
  });
  function attackingClaw() {return angry || dash ? "#ff7541" : "#eee3bf";}
  /* Bronze typewriter face. The carriage ratchets across during volleys. */
  c.translate(0,-64); c.rotate((volley ? .05*sin(t*26) : .04*beat) + (wind ? -.1 : 0));
  c.save(); c.translate(volley ? Math.round(3*sin(t*10))*3 : 0,0);
  path("M-19 -16L-17 -47 -11 -44 -6 -53 2 -50 13 -56 19 -53 17 -16Z",paper,3);
  path("M-11 -40L13 -44M-12 -35L5 -37",null,2,scarlet);
  path("M-44 -30L43 -32 44 -25 -43 -23Z",lead,3);
  mirror(()=>{
    path("M34 -35L42 -35 43 -22 34 -22Z",trim,2);
    if(dir) path("M29 -26L26 -48 32 -42 42 -62 41 -35Z",trim,3);
  });
  c.restore();
  if(chief) {
    path("M-25 -27L-30 -53 -11 -44 0 -65 13 -44 28 -55 23 -25Z",trim,4);
    path("M-5 -45L0 -54 5 -45 0 -39Z",scarlet,1.6);
  }
  path("M-34 -24L32 -27 30 0 39 16 32 31 -34 29 -40 17 -29 -1Z",flash ? paper : coat,4);
  path("M-31 -20L28 -23 27 0 -27 3Z",ink,1);
  mirror(()=>{
    path("M18 -10L30 -16M20 -5L29 -9M25 2L29 -1",null,1.8,trim);
    dot(32,14,3,trim,1);
  });
  const gape = attack || guard ? 6 + 3*sin(t*24) : 1+sin(t*5);
  c.save(); c.translate(0,gape);
  path("M-34 8L0 13 34 5 29 27 1 33 -31 27Z",ink,3);
  for(let i=-3;i<=3;i++) {
    c.save(); c.translate(i*8.4,24-Math.abs(i)*1.5); c.rotate(i*.084);
    path("M-3 3L-4 -2 0 -9 3 -3 3 3Z",paper,1.2); c.restore();
  }
  c.restore();
  for(let i=-3;i<=3;i++) {
    c.save(); c.translate(i*8.5,13-Math.abs(i)*1.6); c.rotate(i*-.083);
    path("M-4 -2L4 -3 3 3 0 9 -3 3Z",trim,1.3); c.restore();
  }
  /* The winding face compresses before a charge and locks shut in transition. */
  c.translate(0,-10);
  dot(0,0,22,trim,3.6); dot(0,0,18,ink,1.8);
  c.save(); c.rotate(volley ? t*6 : -t*.5);
  for(let i=0;i<12;i++){c.rotate(pi/6);c.fillStyle=paper;c.fillRect(-.9,-17,1.8,i%3===0?4:2)}
  c.restore();
  c.scale(1,wind?.54:1);
  dot(0,0,13.5,guard ? "#ffe58e" : light);
  if(guard) {
    path("M-6 1V-4A6 6 0 0 1 6 -4V1M-8 0H8V9H-8Z",null,3,ink);
  }else{
    c.save(); c.rotate(wind ? -.25 : .55 * sin(t * 1.4));
    path("M0 -12L6 0 0 12 -5 0Z",ink,1);
    dot(-2,-3,2.9,"#fff9d8"); c.restore();
    if (attack || angry) path("M-32 0L-6 -1 0 -6 4 -1 38 0 4 1 0 4 -3 1Z","#fff6ae",0);
  }
  c.restore();
}
