/* Approximate public walking areas traced from the supplied revised plans.
   Coordinates are in the 1408 x 1056 preview; no room interiors or stair flights.
   Overlapping convex polygons form the allowed area. Verify on site. */
const WalkableAreas = (() => {
    const rect = (l,t,r,b) => [[l,t],[r,t],[r,b],[l,b]];
    const floors = [
        [ // ground: entrance hall, main corridor, halls around stairs, lower studios
            [[95,483],[140,410],[192,330],[229,292],[309,252],[361,235],[361,519],[95,519]],
            [[56,624],[65,563],[95,483],[164,483],[164,624]],
            [[309,268],[378,239],[460,213],[460,320],[309,320]],
            rect(270,520,364,669), rect(307,510,330,535), rect(350,432,1258,461),
            rect(370,452,500,550), rect(473,450,500,618),
            rect(632,451,657,617), rect(474,590,658,617),
            rect(474,608,510,670), rect(270,535,362,673),
            rect(270,635,300,786), rect(270,746,426,786),
            rect(366,733,425,786), rect(270,793,465,821), rect(353,775,364,804),
            rect(303,812,317,889), rect(224,864,317,889),
            rect(350,510,364,545), rect(359,435,375,490),
            rect(766,418,818,443), rect(1018,462,1070,477),
            rect(503,464,510,552), rect(305,668,362,680)
        ],
        [ // first: public hall, not cafeteria interior or stair flights
            rect(383,475,1215,505), rect(383,493,505,705),
            rect(294,568,505,705), rect(294,695,317,856),
            rect(294,827,474,856), rect(446,690,474,850),
            rect(385,698,474,753), rect(632,500,657,651),
            rect(500,626,658,651), rect(480,647,516,700),
            rect(758,460,808,485), rect(995,500,1043,516),
            rect(510,505,516,532), rect(322,703,380,715)
        ],
        [ // second
            rect(473,416,1260,450), rect(473,440,498,570),
            rect(625,445,650,595), rect(380,537,498,596),
            rect(380,570,650,595), rect(278,608,508,645),
            rect(380,590,507,645), rect(278,638,302,793),
            rect(278,765,460,793), rect(434,640,460,780),
            rect(370,640,460,696), rect(378,590,414,612),
            rect(755,403,805,425), rect(997,445,1046,460),
            rect(307,643,366,655), rect(503,447,510,474)
        ],
        [ // third: narrow loop around offices and central staircase
            rect(460,327,668,338), rect(460,330,493,394),
            rect(657,330,669,539), rect(659,369,1142,401),
            rect(1089,396,1163,416), rect(1137,365,1145,405),
            rect(439,410,482,475), rect(460,390,482,538),
            rect(460,514,667,538), rect(460,535,492,559),
            rect(594,534,628,556), rect(726,356,773,376),
            rect(950,396,998,410), rect(487,398,493,426),
            rect(487,484,493,510)
        ]
    ];
    const scale = 1600 / 1408;
    return {get: floor => (floors[floor] || []).map(poly => poly.map(([x,y])=>[x*scale,y*scale]))};
})();
