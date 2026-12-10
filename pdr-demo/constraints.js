/* Clip movement to the union of convex walkable polygons. No route snapping. */
const Constraints = (() => {
    const EPS=1e-7;
    const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
    const dist=(a,b)=>Math.hypot(...sub(a,b));
    const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
    const polygons=[0,1,2,3].map(WalkableAreas.get);
    function interval(poly,a,b) {
        let lo=0,hi=1; const d=sub(b,a);
        for(let i=0;i<poly.length;i++) {
            const p=poly[i], e=sub(poly[(i+1)%poly.length],p);
            const c=cross(e,sub(a,p)), k=cross(e,d);
            if(Math.abs(k)<EPS) {if(c < -EPS)return null;continue;}
            const t=-c/k;
            if(k>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
            if(lo>hi)return null;
        }
        return [lo,hi];
    }
    function contains(f,p){return (polygons[f]||[]).some(poly=>interval(poly,p,p)!==null);}
    function nearest(f,p){
        if(contains(f,p))return {point:p,distance:0};
        let best=null;
        for(const poly of polygons[f]||[])for(let i=0;i<poly.length;i++){
            const a=poly[i],d=sub(poly[(i+1)%poly.length],a);
            const t=clamp(dot(sub(p,a),d)/dot(d,d),0,1);
            const q=[a[0]+d[0]*t,a[1]+d[1]*t], distance=dist(p,q);
            if(!best||distance<best.distance)best={point:q,distance};
        }
        return best;
    }
    function clip(f,a,b){
        const spans=(polygons[f]||[]).map(poly=>interval(poly,a,b)).filter(Boolean).sort((a,b)=>a[0]-b[0]);
        let end=0;
        for(const [lo,hi] of spans){if(lo>end+EPS)break;end=Math.max(end,hi);}
        return [a[0]+(b[0]-a[0])*end,a[1]+(b[1]-a[1])*end];
    }
    function move(f,a,b){
        if(!contains(f,a))return {point:a,limited:true};
        const q=clip(f,a,b);
        if(dist(q,b)<0.001)return {point:b,limited:false};
        // Slide along one axis from the clipped position; no jump across gaps.
        const candidates=[q,clip(f,q,[b[0],q[1]]),clip(f,q,[q[0],b[1]])];
        candidates.sort((u,v)=>dist(u,b)-dist(v,b));
        return {point:candidates[0],limited:true};
    }
    return {contains,nearest,move,clip};
})();
