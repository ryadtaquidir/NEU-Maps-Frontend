// NEU Maps - Heading Detection Engine

const Heading = (() => {

    let active = false;
    let heading = null;
    let headingCallback = null;

    // Request orientation permission
    async function requestPermission() {

        if (!window.isSecureContext) {
            throw new Error("A secure connection is required.");
        }

        if (!("DeviceOrientationEvent" in window)) {
            throw new Error("Orientation sensors are unavailable.");
        }

        if (
            typeof DeviceOrientationEvent.requestPermission
            === "function"
        ) {
            const permission =
                await DeviceOrientationEvent.requestPermission();

            if (permission !== "granted") {
                throw new Error("Orientation permission denied.");
            }
        }

        return true;
    }

    // Read the phone's compass heading
    function processOrientation(event) {

        if (!active) return;

        let rawHeading;

        // iPhone compass heading
        if (
            Number.isFinite(event.webkitCompassHeading) &&
            event.webkitCompassHeading >= 0
        ) {
            rawHeading = event.webkitCompassHeading;
        }

        // Absolute orientation fallback
        else if (
            event.absolute === true &&
            Number.isFinite(event.alpha)
        ) {
            rawHeading = 360 - event.alpha;
        }

        else {
            return;
        }

        heading = ((rawHeading % 360) + 360) % 360;

        if (headingCallback) {
            headingCallback(heading);
        }
    }

    // Start heading tracking
    async function start() {

        if (active) return;

        await requestPermission();

        heading = null;
        active = true;

        window.addEventListener(
            "deviceorientation",
            processOrientation
        );

        console.log("NEU Maps heading tracking started.");
    }

    // Stop heading tracking
    function stop() {

        active = false;

        window.removeEventListener(
            "deviceorientation",
            processOrientation
        );

        heading = null;

        console.log("NEU Maps heading tracking stopped.");
    }

    function onHeading(callback) {
        headingCallback = callback;
    }

    function getHeading() {
        return heading;
    }

    return {
        start,
        stop,
        onHeading,
        getHeading
    };

})();