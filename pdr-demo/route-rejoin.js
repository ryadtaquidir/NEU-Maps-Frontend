/* Rejoin an existing fixed path via a short, fully modeled walkable connector.
   No shortest-path search and no invented paths through unmapped space. */
const RouteRejoin = (() => {
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    function find(route,position,units) {
        if(!route || !position || route.floor!==position.floor || !Number.isFinite(units) || units<=0) return null;
        const p=[position.x,position.y];
        if(!p.every(Number.isFinite)||!Constraints.contains(route.floor,p))return null;
        let best=null;
        for(let i=0;i<route.points.length-1;i++) {
            const a=route.points[i],b=route.points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
            if(!len)continue;
            const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len));
            const q=[a[0]+t*dx,a[1]+t*dy],d=dist(p,q);
            if(d>units*12 || !Constraints.contains(route.floor,q) || dist(Constraints.clip(route.floor,p,q),q)>0.001)continue;
            if(!best||d<best.d)best={d,points:[p,q,...route.points.slice(i+1)]};
        }
        return best?{...route,points:best.points,rejoined:true}:null;
    }
    return {find};
})();
