/* Continuous disk sweeps. t is a fraction of the supplied displacement. */
(function (QW) {
  'use strict';
  const EPS=1e-7;
  function circle(a,dx,dy,b,r) {
    const x=a.x-b.x, y=a.y-b.y, c=x*x+y*y-r*r;
    if (c<=0) return 0;
    const dot=x*dx+y*dy, n=dx*dx+dy*dy, disc=dot*dot-n*c;
    if (dot>=0 || disc<0 || !n) return Infinity;
    const t=c/(-dot+Math.sqrt(disc));
    return t<=1 ? t : Infinity;
  }
  QW.createArena=function (bounds,desks) {
    const graphs=new Map();
    function wall(a,dx,dy,r=0) {
      let best=null;
      function accept(t,nx,ny) {
        if (t < -EPS || t>1 || dx*nx+dy*ny>=-EPS) return;
        if (!best || t<best.t-EPS) best={t:Math.max(0,t),nx,ny};
        else if (Math.abs(t-best.t)<EPS && nx*best.nx+ny*best.ny<.99) {
          const d=Math.hypot(best.nx+nx,best.ny+ny);
          if (d) { best.nx=(best.nx+nx)/d; best.ny=(best.ny+ny)/d; }
        }
      }
      if (dx) accept(Math.max(0,(bounds.x+(dx>0?bounds.w-r:r)-a.x)/dx),dx>0?-1:1,0);
      if (dy) accept(Math.max(0,(bounds.y+(dy>0?bounds.h-r:r)-a.y)/dy),0,dy>0?-1:1);
      for (const d of desks) {
        const l=d.x, h=d.x+d.w, u=d.y, v=d.y+d.h;
        if (Math.max(a.x,a.x+dx)<l-r || Math.min(a.x,a.x+dx)>h+r ||
            Math.max(a.y,a.y+dy)<u-r || Math.min(a.y,a.y+dy)>v+r) continue;
        const sx=a.x-Math.min(h,Math.max(l,a.x)), sy=a.y-Math.min(v,Math.max(u,a.y));
        const dist=Math.hypot(sx,sy);
        if (!dist && a.x>l && a.x<h && a.y>u && a.y<v) return {t:0,nx:0,ny:0};
        if (dist && dist<r) accept(0,sx/dist,sy/dist);
        if (dx) {
          const t=((dx>0?l-r:h+r)-a.x)/dx, y=a.y+dy*t;
          if (y>=u && y<=v) accept(t,dx>0?-1:1,0);
        }
        if (dy) {
          const t=((dy>0?u-r:v+r)-a.y)/dy, x=a.x+dx*t;
          if (x>=l && x<=h) accept(t,0,dy>0?-1:1);
        }
        if (r) for (const x of [l,h]) for (const y of [u,v]) {
          const t=circle(a,dx,dy,{x,y},r);
          if (t<=1) {
            const nx=a.x+dx*t-x, ny=a.y+dy*t-y, len=Math.hypot(nx,ny);
            if (len) accept(t,nx/len,ny/len);
          }
        }
      }
      return best;
    }
    const clear=(a,b,r=0)=>!wall(a,b.x-a.x,b.y-a.y,r);
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    // Static corner visibility graph and all-pairs distances, shared by equal radii.
    function graph(r) {
      if (graphs.has(r)) return graphs.get(r);
      const nodes=[];
      for (const d of desks) for (const x of [d.x-r-3,d.x+d.w+r+3])
        for (const y of [d.y-r-3,d.y+d.h+r+3]) {
          if (x>bounds.x+r && x<bounds.x+bounds.w-r && y>bounds.y+r && y<bounds.y+bounds.h-r &&
              !desks.some(rect=>QW.Utils.circleRect(x,y,r,rect))) nodes.push({x,y});
        }
      const cost=nodes.map(a=>nodes.map(b=>clear(a,b,r)?distance(a,b):Infinity));
      for (let k=0;k<nodes.length;k++) for (const row of cost)
        for (let j=0;j<nodes.length;j++) row[j]=Math.min(row[j],row[k]+cost[k][j]);
      graphs.set(r,{nodes,cost});
      return graphs.get(r);
    }
    function waypoint(e,p,now) {
      const r=e.r;
      if (clear(e,p,r)) { e.route=null; return p; }
      const old=e.route;
      if (old && now<old.until && distance(old,p)<38 && distance(e,old.next)>3 &&
          clear(e,old.next,r)) return old.next;
      const {nodes,cost}=graph(r);
      const exits=nodes.map(b=>clear(b,p,r)?distance(b,p):Infinity);
      let best=Infinity,next=p;
      for (let i=0;i<nodes.length;i++) {
        const a=nodes[i], dist=distance(e,a);
        if (dist<2 || !clear(e,a,r)) continue;
        for (let j=0;j<nodes.length;j++) {
          const score=dist+cost[i][j]+exits[j];
          if (score<best) { best=score; next=a; }
        }
      }
      e.route={x:p.x,y:p.y,next,until:now+.22};
      return next;
    }
    return {wall,circle,clear,waypoint};
  };
})(globalThis.QW);
