/* ==========================================
   NEU MAPS - PDR ENGINE
   Phase 1: Walking Step Detection
   ========================================== */

const PDR = (() => {

    const config = {
        stepLength: 0.67,
        peakThreshold: 1.8,
        valleyThreshold: -0.5,
        minStepInterval: 350,
        maxStepInterval: 1100,
        requiredRhythm: 3,
        smoothingFactor: 0.90,
        maxMovement: 6.0,
        maxRotation: 180
};

    let active = false;
    let steps = 0;
    let distance = 0;

    let baseline = null;
    let peakDetected = false;
    let peakTime = null;
    let lastStepTime = null;
    let rhythmCount = 0;

    let stepCallback = null;

    // Reset tracking data
    function reset() {

        steps = 0;
        distance = 0;
        baseline = null;
        peakDetected = false;
        peakTime = null;
        lastStepTime = null;
        rhythmCount = 0;

    }

    // Request phone motion sensor permission
    async function requestPermission() {

        if (!window.isSecureContext) {
            throw new Error(
                "A secure connection is required."
            );
        }

        if (!("DeviceMotionEvent" in window)) {
            throw new Error(
                "Motion sensors are unavailable."
            );
        }

        if (
            typeof DeviceMotionEvent.requestPermission
            === "function"
        ) {

            const permission =
                await DeviceMotionEvent.requestPermission();

            if (permission !== "granted") {
                throw new Error(
                    "Motion sensor permission denied."
                );
            }
        }

        return true;
    }

    // Process accelerometer readings
    function processMotion(event) {

        if (!active) return;

        const acceleration =
            event.accelerationIncludingGravity;

        if (
            !acceleration ||
            !Number.isFinite(acceleration.x) ||
            !Number.isFinite(acceleration.y) ||
            !Number.isFinite(acceleration.z)
        ) {
            return;
        }

        const magnitude = Math.hypot(
            acceleration.x,
            acceleration.y,
            acceleration.z
        );

        if (baseline === null) {
            baseline = magnitude;
            return;
        }

        // Remove slow changes in acceleration
        baseline =
            config.smoothingFactor * baseline +
            (1 - config.smoothingFactor) * magnitude;

        const movement = magnitude - baseline;
        const now = performance.now();
                // Reject excessive movement and aggressive phone shaking
        const rotation = event.rotationRate;

        const rotationMagnitude = rotation
            ? Math.hypot(
                rotation.alpha ?? 0,
                rotation.beta ?? 0,
                rotation.gamma ?? 0
            )
            : 0;

        if (
            Math.abs(movement) > config.maxMovement ||
            rotationMagnitude > config.maxRotation
        ) {
            peakDetected = false;
            peakTime = null;
            lastStepTime = null;
            rhythmCount = 0;
            return;
        }

        // Reset rhythm after a walking pause
        if (
            lastStepTime !== null &&
            now - lastStepTime > config.maxStepInterval
        ) {
            rhythmCount = 0;
            lastStepTime = null;
        }

        // Discard stale acceleration peaks
        if (
            peakDetected &&
            now - peakTime > config.maxStepInterval
        ) {
            peakDetected = false;
        }

        // Detect upward acceleration peak
        if (
            movement > config.peakThreshold &&
            !peakDetected
        ) {
            peakDetected = true;
            peakTime = now;
        }

        // Confirm a downward movement after the peak
        if (
            peakDetected &&
            movement < config.valleyThreshold
        ) {

            peakDetected = false;

            if (lastStepTime === null) {
                lastStepTime = now;
                rhythmCount = 1;
                return;
            }

            const interval = now - lastStepTime;

            if (interval < config.minStepInterval) {
                return;
            }

            lastStepTime = now;

            if (interval > config.maxStepInterval) {
                rhythmCount = 1;
                return;
            }

            rhythmCount++;

            // Require a consistent walking rhythm
            if (rhythmCount >= config.requiredRhythm) {

                const acceptedSteps =
                    rhythmCount === config.requiredRhythm
                        ? config.requiredRhythm
                        : 1;

                steps += acceptedSteps;
                distance = steps * config.stepLength;

                if (stepCallback) {
                    stepCallback({
                        steps: steps,
                        distance: distance,
                        newSteps: acceptedSteps,
                        stepDistance: acceptedSteps * config.stepLength
                    });
                }

            }
        }
    }

    // Start PDR tracking
    async function start() {

        if (active) return;

        await requestPermission();

        reset();

        active = true;

        window.addEventListener(
            "devicemotion",
            processMotion
        );

        console.log("NEU Maps PDR started.");

    }

    // Stop PDR tracking
    function stop() {

        active = false;

        window.removeEventListener(
            "devicemotion",
            processMotion
        );

        console.log("NEU Maps PDR stopped.");

    }

    // Register a step update callback
    function onStep(callback) {
        stepCallback = callback;
    }

    // Return current tracking information
    function getStatus() {

        return {
            active: active,
            steps: steps,
            distance: distance
        };

    }

    return {
        start,
        stop,
        reset,
        onStep,
        getStatus
    };

})();
/* ==========================================
   PDR NAVIGATION CONTROLS
   ========================================== */

// Floor guidance is based on the confirmed checkpoint, not the floor being viewed.
function neuFloorMessage(room, checkpoint, names, route) {
    if (!room) return { summary: checkpoint ? `Current floor: ${names[checkpoint.floor]}` : 'Current floor: not confirmed', message: 'Choose a destination to see floor guidance.', detail: '' };
    const destination = names[room.floor];
    const summary = `Current floor: ${checkpoint ? names[checkpoint.floor] : 'not confirmed'} · Destination: ${room.code} — ${destination}`;
    if (!checkpoint) return { summary, message: `Your destination is on the ${destination}.`, detail: 'Scan or confirm your current checkpoint to get floor directions.' };
    const delta = room.floor - checkpoint.floor;
    if (!delta) return { summary, message: 'Your destination is on this floor.', detail: route ? 'Follow the blue route to the approximate room entrance.' : 'Check the room location on the map.' };
    const count = Math.abs(delta);
    const direction = delta > 0 ? 'up' : 'down';
    const message = `Your destination is on the ${destination}. Go ${direction} ${count} ${count === 1 ? 'floor' : 'floors'}.`;
    const detail = route?.cross && route.nextCheckpoint
        ? `Follow the blue route to the planned staircase. Verify access, go ${direction} one floor to the ${names[route.next]}, then scan or confirm ${route.nextCheckpoint}.`
        : 'No mapped staircase route is available. Verify the staircase and checkpoint on site.';
    return { summary, message, detail };
}

document.addEventListener("DOMContentLoaded", () => {

    const panel = document.createElement("section");

    panel.id = "pdr-panel";

    panel.style.cssText = `
        background: #f4f7fb;
        border: 1px solid #d5deea;
        border-radius: 12px;
        padding: 18px;
        margin: 20px 0;
        color: #163a70;
    `;

    panel.innerHTML = `
        <h3>Live Indoor Navigation</h3>

        <p id="pdr-status">
            Tracking status: Not active
        </p>

        <div style="
            display: flex;
            gap: 15px;
            margin: 15px 0;
        ">

            <div style="
                flex: 1;
                background: white;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
            ">
                <strong id="pdr-steps"
                    style="font-size: 28px;">
                    0
                </strong>

                <p>Steps detected</p>
            </div>

            <div style="
                flex: 1;
                background: white;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
            ">
                <strong id="pdr-distance"
                    style="font-size: 28px;">
                    0.00 m
                </strong>

                <p>Estimated distance</p>
                <strong id="pdr-heading"
                        style="font-size: 24px;">
                    --
                </strong>
                <p>Compass heading</p>
                </div>

        </div>

        <div style="
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        ">

            <button type="button" id="pdr-start"
                style="
                    background: #15803d;
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 6px;
                    cursor: pointer;
                ">
                Start Navigation
            </button>

            <button type="button" id="pdr-stop"
                style="
                    background: #dc2626;
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 6px;
                    cursor: pointer;
                " disabled>
                Stop Navigation
            </button>

        </div>

        <div id="neu-guidance" style="background:white;padding:12px;border-radius:8px;margin-top:12px;">
            <div id="neu-floor-guidance" role="status" aria-atomic="true" style="background:#eef5ff;border:1px solid #bfd4ef;border-left:4px solid #2563eb;border-radius:8px;padding:12px;margin-bottom:12px;overflow-wrap:anywhere;">
                <div id="neu-floor-summary" style="font-size:13px;margin-bottom:6px;"></div>
                <strong id="neu-floor-message" style="display:block;font-size:18px;line-height:1.35;"></strong>
                <div id="neu-floor-detail" style="font-size:14px;margin-top:6px;"></div>
            </div>
            <strong id="neu-instruction">Choose a destination and start navigation.</strong>
            <div id="neu-nav-state" role="status" style="background:#eef5ff;padding:10px;margin-top:8px;border-radius:6px">Ready to navigate.</div>
            <style>
                #neu-arrival-actions:not([hidden]) { display:grid; gap:12px; width:100%; max-width:360px; margin:12px auto; }
                #neu-arrival-actions[hidden] { display:none !important; }
                #neu-arrival-actions button { box-sizing:border-box; width:100%; min-height:48px; margin:0; padding:12px 16px; border-radius:8px; white-space:normal; line-height:1.35; }
                #neu-arrival-actions #neu-finish { background:#15803d; color:#fff; border:2px solid #15803d; }
                #neu-arrival-actions #neu-continue { background:#fff; color:#163a70; border:2px solid #163a70; }
            </style>
            <div id="neu-arrival-actions" hidden><button type="button" id="neu-finish">Confirm arrival &amp; finish</button> <button type="button" id="neu-continue">Not there yet</button></div>
            <button type="button" id="neu-new-destination" hidden>Choose another destination</button>
            <p id="neu-remaining">Remaining distance: —</p>
            <p id="neu-constraint">Corridor matching: ready (pilot).</p>
            <button type="button" id="neu-show-live">Show my estimated position</button>
            <label style="display:block;margin-top:8px"><input type="checkbox" id="neu-auto-center" checked> Center map on start and checkpoint correction</label>
            <div style="margin-top:12px">
                <label for="neu-correct-id">Correct position at a checkpoint (scan with camera, or enter its ID)</label>
                <input id="neu-correct-id" type="text" placeholder="G-QR01 or checkpoint URL" style="width:100%;box-sizing:border-box;margin:6px 0">
                <button type="button" id="neu-correct">Confirm checkpoint</button>
                <p id="neu-correct-status" role="status">Only confirm a checkpoint you are physically standing at.</p>
            </div>
            <label style="display:block;margin-top:8px"><input type="checkbox" id="neu-show-areas"> Show pilot walkable areas (testing)</label>
        </div>
        <p style="font-size: 13px; margin-top: 15px;">
            Experimental PDR tracking.
            Walking distance is estimated.
        </p>
    `;

    const mapContainer =
        document.querySelector(".map-container");

    if (!mapContainer) {
        console.warn("PDR: Map container not found.");
        return;
    }

    mapContainer.before(panel);

    const startButton =
        document.getElementById("pdr-start");

    const stopButton =
        document.getElementById("pdr-stop");

    const status =
        document.getElementById("pdr-status");

    const stepsDisplay =
        document.getElementById("pdr-steps");

    const distanceDisplay =
        document.getElementById("pdr-distance");

    const headingDisplay =
        document.getElementById("pdr-heading");

    const instruction = document.getElementById("neu-instruction");
    const remaining = document.getElementById("neu-remaining");
    const constraint = document.getElementById("neu-constraint");
    const showAreas = document.getElementById("neu-show-areas");
    function drawAreas() {
        const doc = floorMap.contentDocument;
        if (!doc?.documentElement || !doc.URL.endsWith(`floor-${activeFloor}.svg`)) return;
        doc.getElementById("neu-walkable-debug")?.remove();
        if (!showAreas.checked) return;
        const g=doc.createElementNS(svgNS,"g");g.id="neu-walkable-debug";g.setAttribute("pointer-events","none");
        for(const poly of WalkableAreas.get(activeFloor)) {
            const el=doc.createElementNS(svgNS,"polygon");el.setAttribute("points",poly.map(p=>p.join(",")).join(" "));el.setAttribute("fill","#16a34a");el.setAttribute("fill-opacity","0.13");el.setAttribute("stroke","#15803d");el.setAttribute("stroke-width","1");g.append(el);
        }
        doc.documentElement.insertBefore(g,doc.getElementById("neu-fixed-route")||doc.getElementById("neu-room-overlays")||null);
    }
    showAreas.addEventListener("change",drawAreas);
    floorMap.addEventListener("load",drawAreas);
    document.getElementById("neu-show-live").addEventListener("click",()=>{
        const p=Positioning.getPosition();
        if(Number.isFinite(p.x))selectFloor(p.floor,selectedCode);
        else if(confirmedPosition)selectFloor(confirmedPosition.floor,selectedCode);
        floorMap.scrollIntoView({block:"center",behavior:"smooth"});
    });
    let reroute = null, rerouteKey = "", offSamples = 0;
    let nearSamples=0, onSamples=0, offRoute=false, ready=false, dismissed=false, correcting=false, needsCheckpoint=false;
    const navState=document.getElementById("neu-nav-state"), actions=document.getElementById("neu-arrival-actions"), nextDestination=document.getElementById("neu-new-destination");
    function state(text,tone="normal") {if(navState.textContent!==text)navState.textContent=text;navState.style.background=tone==="warn"?"#fff3d6":tone==="success"?"#dcfce7":"#eef5ff";}
    function resetProgress(){offSamples=0;nearSamples=0;onSamples=0;offRoute=false;ready=false;dismissed=false;actions.hidden=true;}
    function stopSession(){PDR.stop();Heading.stop();reroute=null;resetProgress();drawRejoin();headingDisplay.textContent="--";startButton.disabled=false;stopButton.disabled=true;}
    document.getElementById("neu-finish").addEventListener("click",()=>{
        if(!ready||!PDR.getStatus().active)return;
        const code=selectedCode;stopSession();needsCheckpoint=true;clearDestinationButton.click();
        const url=new URL(location.href);url.searchParams.delete("room");url.searchParams.delete("checkpoint");history.replaceState(null,"",url);
        status.textContent="Tracking status: Navigation completed";instruction.textContent=`Arrival confirmed at ${code}.`;remaining.textContent="Navigation finished.";
        state(`You have arrived at ${code}. Navigation completed.`,"success");nextDestination.hidden=false;
    });
    document.getElementById("neu-continue").addEventListener("click",()=>{dismissed=true;ready=false;nearSamples=0;actions.hidden=true;updateGuidance();});
    nextDestination.addEventListener("click",()=>{nextDestination.hidden=true;state("Choose a new destination and confirm your current checkpoint.");instruction.textContent="Choose a new destination.";roomInput.focus();roomInput.scrollIntoView({block:"center",behavior:"smooth"});});
    const center = () => {
        if(document.getElementById("neu-auto-center").checked) floorMap.scrollIntoView({block:"center",behavior:"smooth"});
    };
    const correctionStatus=document.getElementById("neu-correct-status");
    document.getElementById("neu-correct").addEventListener("click",()=>{
        let raw=document.getElementById("neu-correct-id").value.trim();
        try { if(/^https?:\/\//i.test(raw)) raw=new URL(raw).searchParams.get("checkpoint")||""; } catch {raw="";}
        const cp=checkpointDirectory.get(raw.toUpperCase());
        if(!cp){correctionStatus.textContent="Unknown checkpoint. Check the ID; position unchanged.";return;}
        if(!window.confirm(`Are you physically at ${cp.id} — ${cp.description}?`))return;
        try {
            reroute=null;rerouteKey="";resetProgress();correcting=true;
            Positioning.setPosition(cp.x,cp.y,cp.floor);
            applyCheckpointLink(cp.id);
            // Keep the destination and current sensor session; reset only the anchor.
            const url=new URL(location.href);url.searchParams.set("checkpoint",cp.id);url.searchParams.delete("room");history.replaceState(null,"",url);
            correctionStatus.textContent=`Position corrected at ${cp.id}. ${PDR.getStatus().active?"Tracking continues.":"Tap Start Navigation when ready."}`;
            correcting=false;needsCheckpoint=false;updateFloorGuidance();updateGuidance();center();
        } catch(error){correcting=false;correctionStatus.textContent=error.message;}
    });
    if(confirmedPosition) correctionStatus.textContent=`Checkpoint ${confirmedPosition.id} recognized. Your saved destination is retained if available. Tap Start Navigation to enable sensors.`;
    function drawRejoin() {
        const doc=floorMap.contentDocument;
        if(!doc?.documentElement || !doc.URL.endsWith(`floor-${activeFloor}.svg`))return;
        doc.getElementById("neu-rejoin-route")?.remove();
        const original=doc.getElementById("neu-fixed-route");
        if(original)original.style.display=reroute&&reroute.floor===activeFloor?"none":"";
        if(!reroute||reroute.floor!==activeFloor)return;
        const line=doc.createElementNS(svgNS,"polyline");line.id="neu-rejoin-route";
        line.setAttribute("points",reroute.points.map(p=>p.join(",")).join(" "));
        for(const [k,v] of Object.entries({fill:"none",stroke:"#075dcc","stroke-width":"6","stroke-dasharray":"11 6","stroke-linecap":"round","stroke-linejoin":"round","pointer-events":"none"}))line.setAttribute(k,v);
        doc.documentElement.insertBefore(line,doc.getElementById("neu-position-overlay")||null);
    }
    floorMap.addEventListener("load",drawRejoin);
    function updateFloorGuidance() {
        const room = directory.get(selectedCode);
        const route = window.NeuFixedRoute.get(confirmedPosition, selectedCode);
        const info = neuFloorMessage(room, confirmedPosition, floorNames, route);
        for (const [id, value] of [["neu-floor-summary", info.summary], ["neu-floor-message", info.message], ["neu-floor-detail", info.detail]]) {
            const element = document.getElementById(id);
            if (element.textContent !== value) element.textContent = value;
        }
    }
    function updateGuidance(fromStep=false) {
        if(correcting||!PDR.getStatus().active)return;
        const p=Positioning.getPosition(), c=Positioning.getCalibration();
        const fixed=window.NeuFixedRoute.get(confirmedPosition,selectedCode);
        const key=`${confirmedPosition?.id||""}:${selectedCode||""}`;
        const keyChanged=key!==rerouteKey;
        if(keyChanged){reroute=null;resetProgress();rerouteKey=key;}
        let g=Guidance.estimate(reroute||fixed,p,c.unitsPerMeter,c.mapRotation,Heading.getHeading());
        if(!g){resetProgress();drawRejoin();state("Choose a mapped destination or confirm a checkpoint.");instruction.textContent="No active walking route.";remaining.textContent="Remaining distance: —";return;}
        if(fromStep){
            offSamples=g.off>3.5?offSamples+1:0;onSamples=g.off<=2?onSamples+1:0;
            if(onSamples>=2)offRoute=false;
            if(offSamples>=3){
                offRoute=true;
                const candidate=RouteRejoin.find(fixed,p,c.unitsPerMeter);
                if(candidate){reroute=candidate;g=Guidance.estimate(reroute,p,c.unitsPerMeter,c.mapRotation,Heading.getHeading());offRoute=false;onSamples=0;}
                offSamples=0;
            }
            const near=g.arrived&&!fixed.cross&&!p.limited&&g.off<=2.5&&!offRoute;
            if(!near){nearSamples=0;ready=false;if(!g.arrived)dismissed=false;}
            else if(!dismissed){nearSamples++;ready=nearSamples>=2;}
        }
        if(!g.arrived||fixed.cross||p.limited||offRoute){ready=false;nearSamples=0;}
        actions.hidden=!ready;
        if(fromStep||keyChanged)drawRejoin();
        if(ready)state(`You may have arrived at ${fixed.code}. Check the room sign, then confirm arrival.`,"success");
        else if(offRoute)state("Off route: no modeled nearby connector. Stop, check the map or confirm a nearby checkpoint.","warn");
        else if(g.off>3.5)state("Possible deviation detected. Checking your estimated position…","warn");
        else if(g.arrived&&fixed.cross)state(`Near the planned staircase. Verify access and confirm ${fixed.nextCheckpoint} on the next floor.`);
        else if(g.arrived)state(dismissed?"Continue checking room signs. Arrival not confirmed.":"Near destination. Check the room sign; waiting for a consistent position.");
        else if(reroute)state("Route updated. Follow the blue recovery route; verify corridor access.");
        else state("On route — follow the blue walking path.");
        instruction.textContent=(reroute?"Rejoin route: ":"")+g.instruction;
        remaining.textContent=g.arrived?"Near route endpoint — verify your actual location.":`Estimated remaining on this floor: ${Math.round(g.remaining)} m · ${Math.ceil(g.remaining/1.1/60)} min at typical walking speed`;
        constraint.textContent=p.limited?"Movement limited by pilot corridor boundary. Check your actual location.":`Corridor matching active${p.correction>0.1?` · checkpoint adjusted ${p.correction.toFixed(1)} m to mapped walking area`:""}.`;
    }
    const previousRoomUpdate=updateSelectedRoom;
    updateSelectedRoom=function(){previousRoomUpdate();if(needsCheckpoint&&selectedCode){nextDestination.hidden=true;state("Confirm your current checkpoint before starting a new journey.");instruction.textContent="New destination selected.";remaining.textContent="Remaining distance: —";}updateFloorGuidance();updateGuidance();drawRejoin();};
    const previousPositionUpdate=updatePositionStatus;
    updatePositionStatus=function(){previousPositionUpdate();updateFloorGuidance();};
    updateFloorGuidance();

    Heading.onHeading((degrees) => {

    const directions = [
        "N", "NE", "E", "SE",
        "S", "SW", "W", "NW"
    ];

    const direction =
        directions[Math.round(degrees / 45) % 8];

    headingDisplay.textContent =
        Math.round(degrees) % 360 + "° " + direction;
    updateGuidance();

});

    // Update the live position on the floor map
    Positioning.onPosition((position) => {

        updateGuidance();
        if (position.floor !== activeFloor) return;

        const svgDocument = floorMap.contentDocument;

        if (!svgDocument) return;

        const marker = svgDocument.getElementById(
            "neu-position-overlay"
        );

        if (!marker || !svgDocument.URL.endsWith(`floor-${activeFloor}.svg`)) return;

        marker.setAttribute(
            "transform",
            `translate(${position.x} ${position.y})`
        );

    });
    // Update walking statistics
    PDR.onStep((data) => {

        const currentHeading = Heading.getHeading();

        if (Number.isFinite(currentHeading)) {

            const stepDistance = data.stepDistance;

            Positioning.move(stepDistance, currentHeading);
            updateGuidance(true);

        }

        stepsDisplay.textContent = data.steps;

        distanceDisplay.textContent =
            data.distance.toFixed(2) + " m";

        status.textContent =
            "Tracking status: Walking detected";

    });

    // Start navigation
    startButton.addEventListener("click", async () => {

        startButton.disabled = true;

        try {

            if(needsCheckpoint)throw new Error("Confirm your current checkpoint before starting another journey.");
            if (!confirmedPosition) {
                throw new Error(
                    "Scan a QR checkpoint before starting navigation."
                );
            }

            Positioning.setPosition(
                confirmedPosition.x,
                confirmedPosition.y,
                confirmedPosition.floor
            );

            reroute=null;rerouteKey="";resetProgress();nextDestination.hidden=true;
            selectFloor(confirmedPosition.floor,selectedCode);
            await Heading.start();
            await PDR.start();
            updateGuidance();

            stepsDisplay.textContent = "0";
            distanceDisplay.textContent = "0.00 m";

            status.textContent =
                "Tracking enabled: Waiting for walking steps";

            stopButton.disabled = false;
            center();

        } catch (error) {

            PDR.stop();
            Heading.stop();

            headingDisplay.textContent = "--";

            status.textContent = "Unable to start: " + error.message;

            startButton.disabled = false;
            stopButton.disabled = true;

        }

    });

    // Stop navigation
    stopButton.addEventListener("click", () => {

        stopSession();
        state("Navigation stopped. Confirm a checkpoint before restarting.");

        status.textContent =
            "Tracking status: Stopped";
        instruction.textContent = "Tracking stopped. Scan a checkpoint to correct your location before restarting.";

        startButton.disabled = false;
        stopButton.disabled = true;

    });

});