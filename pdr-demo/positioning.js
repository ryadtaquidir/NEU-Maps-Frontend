// NEU Maps - Indoor Positioning Engine

const Positioning = (() => {

    const config = {
        unitsPerMeter: 15.12,
        mapRotation: 189
    };

    let x = null;
    let y = null;
    let floor = null;

    let positionCallback = null;

    // Set starting position from a QR checkpoint
    function setPosition(startX, startY, startFloor) {

        x = startX;
        y = startY;
        floor = startFloor;

        notifyPosition();
    }

    // Calculate movement using distance and heading
    function move(distance, heading) {

        if (x === null || y === null) return;

        if (
            !Number.isFinite(distance) ||
            !Number.isFinite(heading) ||
            distance <= 0
        ) return;

        const mapHeading =
            heading - config.mapRotation;

        const radians =
            mapHeading * Math.PI / 180;

        const movement =
            distance * config.unitsPerMeter;

        x += movement * Math.sin(radians);
        y -= movement * Math.cos(radians);

        notifyPosition();
    }

    // Return the current estimated position
    function getPosition() {

        return {
            x: x,
            y: y,
            floor: floor
        };
    }

    // Notify the map when the position changes
    function notifyPosition() {

        if (positionCallback) {
            positionCallback(getPosition());
        }
    }

    function onPosition(callback) {
        positionCallback = callback;
    }

    // Update map calibration
    function calibrate(unitsPerMeter, mapRotation) {

        if (
            !Number.isFinite(unitsPerMeter) ||
            unitsPerMeter <= 0 ||
            !Number.isFinite(mapRotation)
        ) {
            throw new Error("Invalid map calibration.");
        }

        config.unitsPerMeter = unitsPerMeter;
        config.mapRotation = mapRotation;
    }

    return {
        setPosition,
        move,
        getPosition,
        onPosition,
        calibrate
    };

})();