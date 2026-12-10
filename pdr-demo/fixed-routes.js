/* NEU Maps — provisional fixed corridor routes.
   Coordinates use the 1408 x 1056 plan preview,
   scaled to SVG units.
   Routes require on-site verification. */

(() => {
    'use strict';

    const scale = 1600 / 1408;

    // Manually defined corridor paths.
    // No shortest-path algorithm is used.

    const data = [
        // GROUND FLOOR
        {
            root: [400, 450],

            checkpoints: {
                'G-QR01': [[400,470],[350,470],[280,390],[229,297]],
                'G-QR02': [[480,450],[480,520]],
                'G-QR03': [[400,470],[350,470],[315,500],[315,550],[315,650],[350,650]],
                'G-QR04': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805]],
                'G-QR05': [[790,450]],
                'G-QR06': [[1045,450]]
            },

            rooms: {
                'ES-0-PRINT-CENTRE': [[415,450],[415,432]],
                '11-D02': [[550,450],[550,432]],
                'ES-0-D01': [[650,450],[650,432]],
                'ES-0-D02': [[754,450],[754,432]],
                'ES-0-D03': [[833,450],[833,469]],
                'ES-0-D04': [[957,450],[957,429]],
                'ES-0-D05': [[1084,450],[1084,468]],
                'ES-0-D06': [[1109,450],[1109,429]],
                'ES-0-D07': [[1200,450],[1200,429]],
                'ES-0-D08': [[1220,450],[1220,429]],
                'ES-0-D09': [[480,450],[480,520],[480,600],[650,600],[650,611]],
                'ES-0-D10': [[480,450],[480,520],[480,600],[625,600],[625,617]],
                'ES-0-D11': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[460,805],[460,790],[470,790]],
                'ES-0-D12': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[330,805],[330,825]],

                // Dorana Tourism and Exhibition Hall
                'ES-0-DORANA': [[400,470],[400,540],[408,540],[408,554]],
                'ES-0-SERGI': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[410,760],[410,727]],

                // Staff offices
                'ES-0-OFFICE01': [[400,470],[350,470],[315,500],[315,550],[285,635],[240,635],[221,635]],
                'ES-0-OFFICE02': [[400,470],[350,470],[315,500],[315,550],[285,635],[240,635],[235,680],[221,680]],
                'ES-0-OFFICE03': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,735],[240,735],[221,735]],
                'ES-0-OFFICE04': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,735],[240,735],[235,780],[221,780]],

                // Studios
                'ES-0-STUDIO01': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[290,875],[290,892]],
                'ES-0-STUDIO02': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[255,875],[255,892]],
                'ES-0-STUDIO03': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[235,875],[235,883],[221,883]],
                'ES-0-STUDIO04': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[235,875],[235,868],[221,868]],
                'ES-0-STUDIO05': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[258,875],[258,860]],
                'ES-0-STUDIO06': [[400,470],[350,470],[315,500],[315,550],[285,650],[285,760],[358,760],[358,805],[310,805],[310,875],[278,875],[278,860]]
            },

            stairs: 'G-QR05'
        },

        // FIRST FLOOR
        {
            root: [400,490],

            checkpoints: {
                'F1-QR01': [[490,490],[490,560]],
                'F1-QR02': [[400,540],[400,690],[350,690]],
                'F1-QR03': [[784,490]],
                'F1-QR04': [[1019,490]],
                'F1-QR05': [[1200,490]]
            },

            rooms: {
                'ES-1-D01': [[648,490],[648,475]],
                'ES-1-D02': [[747,490],[747,475]],
                'ES-1-D03': [[827,490],[827,506]],
                'ES-1-D04': [[934,490],[934,469]],
                'ES-1-D05': [[1055,490],[1055,505]],
                'ES-1-D06': [[1070,490],[1070,469]],
                'ES-1-D07': [[1157,490],[1157,469]],
                'ES-1-D08': [[1177,490],[1177,469]],
                'ES-1-D09': [[400,540],[400,640],[645,640],[668,648]],
                'ES-1-D10': [[400,540],[400,640],[630,640],[630,656]],
                'ES-1-D11': [[400,540],[400,690],[460,690],[460,815],[478,815]],
                'ES-1-D12': [[400,540],[400,690],[460,690],[460,840],[345,840],[345,862]],
                'ES-1-D13': [[400,540],[400,690],[460,690],[460,840],[324,840],[324,862]],
                'ES-1-D14': [[400,540],[400,690],[305,690],[305,775],[289,775]],
                'ES-1-D15': [[400,540],[400,680],[289,680]]
            },

            stairs: 'F1-QR03'
        },

        // SECOND FLOOR
        {
            root: [485,433],

            checkpoints: {
                'F2-QR01': [[485,500]],
                'F2-QR02': [[485,500],[485,580],[400,580],[400,630],[350,630]],
                'F2-QR03': [[780,433]],
                'F2-QR04': [[1021,433]],
                'F2-QR05': [[1250,433]]
            },

            rooms: {
                'ES-2-L04': [[550,433],[550,417]],
                'ES-2-D01': [[645,433],[645,417]],
                'ES-2-D02': [[744,433],[744,417]],
                'ES-2-D03': [[930,433],[930,416]],
                'ES-2-D04': [[1073,433],[1073,416]],
                'ES-2-D05': [[1165,433],[1165,416]],
                'ES-2-D10': [[1184,433],[1184,416]],
                'E.S.M.-02': [[820,433],[820,450]],
                'ES-2-D12': [[1058,433],[1058,450]],
                'ES-2-D06': [[485,500],[485,580],[445,580],[445,765],[464,765]],
                'ES-2-D07': [[485,500],[485,580],[445,580],[445,780],[329,780],[329,799]],
                'ES-2-D08': [[485,500],[485,580],[400,580],[400,620],[285,620],[273,613]],
                'ES-2-D09': [[485,470],[468,470]],
                'ES-2-D11': [[1225,433],[1225,455]],
                'ES-2-D13': [[485,500],[485,580],[400,580],[400,615],[360,615],[360,602]],
                'ES-2-D14': [[485,500],[485,580],[620,580],[620,600]],
                'ES-2-D15': [[485,500],[485,580],[640,580],[640,590],[655,590]],
                'ES-2-D16': [[485,500],[485,580],[445,580],[445,780],[308,780],[308,799]],
                '11-D220': [[485,500],[485,580],[400,580],[400,630],[288,630],[288,712],[273,712]]
            },

            stairs: 'F2-QR03'
        },

        // THIRD FLOOR
        {
            root: [662,385],

            checkpoints: {
                'F3-QR01': [[662,333],[470,333],[470,470]],
                'F3-QR04': [[662,333],[470,333],[470,530]],
                'F3-QR02': [[750,385]],
                'F3-QR03': [[973,385]]
            },

            rooms: {
                '11-H320': [[662,333],[470,333],[470,355],[460,355]],
                '11-H346': [[680,385],[680,369]],
                '11-H328': [[810,385],[810,369]],
                '11-H329': [[840,385],[840,369]],
                '11-H330': [[894,385],[894,369]],
                '11-H331': [[936,385],[936,369]],
                '11-H332': [[970,385],[970,369]],
                '11-H333': [[1034,385],[1034,369]],
                '11-H334': [[1118,385],[1118,369]],
                '11-H335': [[1135,385],[1135,369]],
                '11-H344': [[786,385],[786,401]],
                '11-H343': [[840,385],[840,401]],
                '11-H342': [[871,385],[871,401]],
                '11-H341': [[928,385],[928,401]],
                '11-H340': [[1012,385],[1012,401]],
                '11-H339': [[1073,385],[1073,401]],
                '11-H319': [[662,333],[470,333],[470,395],[457,395]],
                '11-H318': [[662,333],[470,333],[470,470],[436,470]],
                '11-H317': [[662,333],[470,333],[470,515],[456,515]],
                '11-H316': [[662,333],[470,333],[470,550],[455,550]],
                '11-H315': [[662,333],[470,333],[470,550],[490,550],[490,564]],
                '11-H310': [[662,500],[662,530],[645,530],[645,542]],
                '11-H321': [[662,333],[534,333],[534,343]],
                '11-H322': [[662,333],[550,333],[550,343]],
                '11-H326': [[662,430]],
                '11-H327': [[662,500],[625,515],[625,499]],
                '11-H337': [[662,440],[673,440]],
                '11-H338': [[662,459],[673,459]],
                '11-H345': [[768,385],[768,405]],

                '11-H31': [[662,333],[490,333],[490,322]],
                '11-H32': [[662,333],[507,333],[507,322]],
                '11-H33': [[662,333],[578,333],[578,322]],
                '11-H34': [[662,333],[594,333],[594,322]],
                '11-H35': [[662,333],[647,333],[647,322]],

                '11-H323': [[662,333],[596,333],[596,344]],
                '11-H324': [[662,405],[653,405]],

                '11-H39': [[662,500],[662,515],[670,515]],
                '11-H311': [[662,530],[620,530],[620,557]],
                '11-H314': [[662,333],[470,333],[470,550],[510,550],[510,565]]
                            },

            stairs: 'F3-QR02'
        }
    ];

    // Connect fixed corridor segments.

    function join(a, b) {
        let i = 0;

        while (
            i + 1 < a.length &&
            i + 1 < b.length &&
            a[i + 1][0] === b[i + 1][0] &&
            a[i + 1][1] === b[i + 1][1]
        ) {
            i++;
        }

        let left = a.slice(i).reverse();
        let right = b.slice(i + 1);

        const p = left[left.length - 2];
        const q = left[left.length - 1];
        const r = right[0];

        if (
            p && q && r &&
            (
                (p[1] === q[1] && q[1] === r[1]) ||
                (p[0] === q[0] && q[0] === r[0])
            )
        ) {
            left.pop();
        }

        return left.concat(right);
    }

    // Expose the same fixed route to the live guidance panel, independent of viewed floor.
    window.NeuFixedRoute = { get(checkpoint, code) {
        if (!checkpoint || !code) return null;
        const room = directory.get(code), floor = checkpoint.floor, d = data[floor];
        if (!room || !d || !data[room.floor].rooms[room.code]) return null;
        const cross = floor !== room.floor;
        const start = d.checkpoints[checkpoint.id], end = cross ? d.checkpoints[d.stairs] : d.rooms[room.code];
        if (!start || !end) return null;
        const points = (cross && checkpoint.id === d.stairs ? [end.at(-1)] : join([d.root,...start],[d.root,...end])).map(p=>p.map(v=>v*scale));
        const next = cross ? floor + Math.sign(room.floor-floor) : null;
        return {points, floor, code, cross, next, nextCheckpoint: cross ? data[next].stairs : null};
    }};

    // Create the walking route interface.

    const panel = document.createElement('section');
    panel.className = 'position-panel';

    const heading = document.createElement('h3');
    heading.textContent = 'Walking route — pilot';

    const status = document.createElement('p');
    status.setAttribute('role', 'status');

    const show = document.createElement('button');
    show.type = 'button';
    show.textContent = 'Show walking route';

    show.addEventListener('click', () => {
        if (confirmedPosition) {
            selectFloor(
                confirmedPosition.floor,
                selectedCode
            );
        }
    });

    const notice = document.createElement('p');
    notice.className = 'position-explainer';

    notice.textContent =
        'Test only. Blue dashed paths start at an approximate ' +
        'corridor or stair landing near the QR marker. ' +
        'Verify doors, stairs and access on site. ' +
        'Separate from live position estimation; not emergency directions.';

    panel.append(heading, status, show, notice);

    document.querySelector('.map-container').before(panel);

    document.querySelector(
        '.classroom-selection .map-notice'
    ).textContent =
        'Select a room to highlight it. Pilot walking routes ' +
        'are available for selected rooms after opening a QR link.';

    // Draw and update the walking route.

    function render() {

        const doc = floorMap.contentDocument;

        doc?.getElementById('neu-fixed-route')?.remove();

        show.disabled = !confirmedPosition || !selectedCode;

        if (!confirmedPosition || !selectedCode) {
            status.textContent =
                'Open a QR checkpoint link and choose a destination.';
            return;
        }

        const room = directory.get(selectedCode);

        if (!room || !data[room.floor].rooms[room.code]) {
            status.textContent =
                'No pilot route is mapped for this room yet.';
            return;
        }

        const floor = confirmedPosition.floor;
        const d = data[floor];
        const cross = floor !== room.floor;

        const start = d.checkpoints[confirmedPosition.id];

        const end = cross
            ? d.checkpoints[d.stairs]
            : d.rooms[room.code];

        if (!start || !end) {
            status.textContent =
                'No pilot path for this checkpoint.';
            return;
        }

        if (activeFloor !== floor) {
            status.textContent =
                'Your route starts on ' +
                floorNames[floor] +
                '. Tap Show walking route.';
            return;
        }

        // Directions between floors.

        if (cross) {

            const next = floor + (room.floor > floor ? 1 : -1);

            status.textContent =
                'Follow the dashed path to the upper corridor staircase (' +
                d.stairs + '). If the staircase connects to ' +
                floorNames[next] + ', go there and scan ' +
                data[next].stairs +
                '. Verify the connection on site.';

        } else {

            status.textContent =
                'Follow the dashed corridor path to the approximate entrance of ' +
                room.code +
                '. Check the room sign before entering.';
        }

        if (
            !doc?.documentElement ||
            !doc.URL.endsWith(`floor-${floor}.svg`)
        ) {
            return;
        }

        const points = join(
            [d.root, ...start],
            [d.root, ...end]
        );

        if (
            points.length < 2 ||
            (cross && confirmedPosition.id === d.stairs)
        ) {
            return;
        }

        // Create the SVG route overlay.

        const g = doc.createElementNS(svgNS, 'g');

        g.id = 'neu-fixed-route';

        g.setAttribute('pointer-events', 'none');

        g.setAttribute(
            'transform',
            `scale(${scale})`
        );

        // Blue dashed walking path.

        const line = doc.createElementNS(svgNS, 'polyline');

        line.setAttribute(
            'points',
            points.map(p => p.join(',')).join(' ')
        );

        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', '#075dcc');
        line.setAttribute('stroke-width', '6');
        line.setAttribute('stroke-dasharray', '11 6');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');

        g.append(line);

        // Route endpoint marker.

        const endDot = doc.createElementNS(svgNS, 'circle');

        endDot.setAttribute('cx', points.at(-1)[0]);
        endDot.setAttribute('cy', points.at(-1)[1]);
        endDot.setAttribute('r', '7');
        endDot.setAttribute('fill', '#075dcc');
        endDot.setAttribute('stroke', 'white');
        endDot.setAttribute('stroke-width', '2');

        g.append(endDot);

        // Keep the QR and YOU markers above the route.

        const anchor =
            doc.getElementById('neu-qr-checkpoints') ||
            doc.getElementById('neu-position-overlay');

        doc.documentElement.insertBefore(g, anchor || null);
    }

    // Refresh the route whenever a destination changes.

    const originalUpdate = updateSelectedRoom;

    updateSelectedRoom = function () {
        originalUpdate();
        render();
    };

    // Refresh the route whenever a QR position changes.

    const originalPosition = updatePositionStatus;

    updatePositionStatus = function () {
        originalPosition();
        render();
    };

    // Redraw the route after a floor map loads.

    floorMap.addEventListener('load', render);

    render();

})();