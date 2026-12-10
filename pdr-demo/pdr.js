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
            <strong id="neu-instruction">Choose a destination and start navigation.</strong>
            <p id="neu-remaining">Remaining distance: —</p>
            <p id="neu-constraint">Corridor matching: ready (pilot).</p>
            <button type="button" id="neu-show-live">Show my estimated position</button>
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
    function updateGuidance() {
        const p=Positioning.getPosition(), c=Positioning.getCalibration();
        if(!PDR.getStatus().active)return;
        const route=window.NeuFixedRoute.get(confirmedPosition,selectedCode);
        const g=Guidance.estimate(route,p,c.unitsPerMeter,c.mapRotation,Heading.getHeading());
        instruction.textContent=g?g.instruction:"Choose a mapped destination for route guidance.";
        remaining.textContent=g?`Estimated remaining on this floor: ${Math.round(g.remaining)} m · ${Math.ceil(g.remaining/1.1/60)} min at typical walking speed`:"Remaining distance: —";
        constraint.textContent=p.limited?"Movement limited by pilot corridor boundary. Check your actual location.":`Corridor matching active${p.correction>0.1?` · checkpoint adjusted ${p.correction.toFixed(1)} m to mapped walking area`:""}.`;
    }
    const previousRoomUpdate=updateSelectedRoom;
    updateSelectedRoom=function(){previousRoomUpdate();updateGuidance();};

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

            await Heading.start();
            await PDR.start();
            updateGuidance();

            stepsDisplay.textContent = "0";
            distanceDisplay.textContent = "0.00 m";

            status.textContent =
                "Tracking enabled: Waiting for walking steps";

            stopButton.disabled = false;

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

        PDR.stop();
        Heading.stop();
        headingDisplay.textContent = "--";

        status.textContent =
            "Tracking status: Stopped";
        instruction.textContent = "Tracking stopped. Scan a checkpoint to correct your location before restarting.";

        startButton.disabled = false;
        stopButton.disabled = true;

    });

});