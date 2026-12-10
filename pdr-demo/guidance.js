/* Guidance for the existing fixed paths; no automatic rerouting or floor detection. */
const Guidance = (() => {
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const bearing=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI;
    const angle=(a,b)=>((a-b+540)%360)-180;
    function estimate(route,position,units,rotation,heading) {
        if(!route||!position||position.floor!==route.floor||!Number.isFinite(position.x))return null;
        const p=[position.x,position.y], points=route.points;
        if(!points.length)return null;
        let total=0,best=null;
        for(let i=0;i<points.length-1;i++){
            const a=points[i],b=points[i+1],len=distance(a,b);
            if(len<0.001)continue;
            const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(len*len)));
            const q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],d=distance(p,q);
            if(!best||d<best.d)best={d,along:total+t*len,i,q};
            total+=len;
        }
        const endDistance=distance(p,points.at(-1))/units;
        const off=(best?best.d/units:endDistance);
        const remaining=best?(total-best.along+best.d)/units:endDistance;
        if(endDistance<=2.5&&remaining<=3.5)return {remaining:0,off,arrived:true,instruction:route.cross?`Near the planned staircase. Verify access, go to the next floor and scan ${route.nextCheckpoint}.`:`Near ${route.code}. Verify the room sign.`};
        if(off>3.5)return {remaining,off,arrived:false,instruction:'Possibly off route. Stop and check the map or scan a nearby checkpoint.'};
        if(!best)return {remaining,off,arrived:false,instruction:'Approach the marked staircase and verify its access.'};
        let i=best.i;
        // Skip tiny segments and look ahead when approaching a corner.
        while(i<points.length-2&&distance(p,points[i+1])/units<1.5)i++;
        const target=points[i+1], desired=bearing(p,target)+rotation;
        const delta=Number.isFinite(heading)?angle(desired,heading):null;
        const direction=delta===null?'Follow the blue route':Math.abs(delta)<35?'Continue straight':Math.abs(delta)>145?'Turn around':delta>0?'Turn right':'Turn left';
        let instruction=`${direction} for about ${Math.max(1,Math.round(distance(p,target)/units))} m.`;
        if(i<points.length-2){const turn=angle(bearing(points[i+1],points[i+2]),bearing(points[i],points[i+1]));if(Math.abs(turn)>35&&Math.abs(turn)<145)instruction+=` Then turn ${turn>0?'right':'left'}.`;}
        return {remaining,off,arrived:false,instruction};
    }
    return {estimate};
})();
