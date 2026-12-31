const { chromium }=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
 const page=await b.newPage();
 await page.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href+'?manual');
 const runs=await page.evaluate(()=>{
 function run(i,ai,routeId){
 const out=[];practice=routeId<0;seed=20261230;bought.clear();start(i,true);
 let last='',held=0,rolls=0;
 for(let j=0;j<120*320;j++){
  if(state==='end')break;
  if(state==='reward')select(['split','echo','debt','slide','plant','shadow','fuse','guard'].map(k=>options.indexOf(k)).find(k=>k>=0));
  else if(state==='route')select(routeId);
  else if(state==='law')select(1);
  else if(state==='shop'){select(0);select(1);enter('board')}
  else if(state==='playing'&&entered<=0&&!door&&(passage||j%5===0)){
   stick.x=stick.y=0;const p=player,e=[...enemies].sort((u,v)=>dist(p,u)-dist(p,v))[0];
   if(last!==room+(boss?.phase||0)){out.push([room+(boss?.phase||0),Math.round(j/120),p.hp]);last=room+(boss?.phase||0)}
   keys.clear();
   if(!e&&passage){const to=arena.waypoint(p,passage,clock),dx=to.x-p.x,dy=to.y-p.y;stick.x=Math.min(1,Math.max(-1,dx/35));stick.y=Math.min(1,Math.max(-1,dy/35))}if(e){
    const to=boss?.deal||arena.waypoint(p,e,clock),a=angle(p,to);
    const risk=zones.some(z=>z.t<.108&&contains(z,p))||eprojectiles.some(z=>dist(p,z)<44)||enemies.some(u=>u.act==='rush'&&dist(u,p)<73);
    if(ai&&(risk||dist(e,p)>({melee:93,stamp:110,charge:245,ranged:293,orbit:115})[form.id]||boss?.deal)){
     let d=risk&&!boss?.deal?a+1.57:a;
     if(Math.abs(Math.cos(d))>.36)keys.add(Math.cos(d)>0?'KeyD':'KeyA');
     if(Math.abs(Math.sin(d))>.36)keys.add(Math.sin(d)>0?'KeyS':'KeyW');
    }
    if(ai&&risk&&!p.dashCd&&!p.invuln){dodgeBuffer=.14;rolls++}
    if(!charging||charge<(i===1?.76:i===3?.55:1.21))keys.add('KeyJ')
   }
  }
  step(1/120)
 }
 if(state==='playing')return [player.x,player.y,passage,enemies.map(e=>[e.type,e.x,e.y,e.hp]),player.aimTarget?.x,clock];return [i,ai,routeId,won?'win':ending||state,Math.round(boss?.hp||0),player.hp,rolls,JSON.stringify(out)]
 }
 return [0,1,2,3,4].flatMap(i=>[run(i,0,-1),run(i,1,-1),run(i,1,i%2)])
 });console.log(JSON.stringify(runs));const assert=require('node:assert/strict');assert.equal(runs.length,15);assert(runs.every(a=>a.length===8));assert(runs.filter(a=>a[1]===0).every(a=>a[5]===0&&!a[6]));for(const branch of [0,1])assert(runs.some(a=>a[2]===branch&&a[3]==='win'));
 }finally{await b.close()}
})()
