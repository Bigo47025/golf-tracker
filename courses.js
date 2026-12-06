(function (root) {
  "use strict";

  // Invented courses only. Names, yardages, ratings and slopes are fictional
  // and are not copied from any real scorecard.
  var COURSES = [
    {
      id: "cedar-hollow",
      name: "Cedar Hollow",
      holes: 18,
      par: 72,
      blurb: "A tree-lined parkland loop with a creek that shows up on the back nine.",
      tees: [
        { name: "Tips", rating: 73.1, slope: 132 },
        { name: "White", rating: 70.4, slope: 124 },
        { name: "Forward", rating: 67.8, slope: 115 }
      ],
      holesData: [
        { n: 1, par: 4, yards: { Tips: 402, White: 378, Forward: 332 } },
        { n: 2, par: 4, yards: { Tips: 428, White: 401, Forward: 348 } },
        { n: 3, par: 3, yards: { Tips: 188, White: 165, Forward: 132 } },
        { n: 4, par: 5, yards: { Tips: 545, White: 512, Forward: 458 } },
        { n: 5, par: 4, yards: { Tips: 390, White: 364, Forward: 310 } },
        { n: 6, par: 4, yards: { Tips: 415, White: 388, Forward: 336 } },
        { n: 7, par: 3, yards: { Tips: 201, White: 174, Forward: 141 } },
        { n: 8, par: 5, yards: { Tips: 528, White: 496, Forward: 440 } },
        { n: 9, par: 4, yards: { Tips: 361, White: 339, Forward: 292 } },
        { n: 10, par: 4, yards: { Tips: 412, White: 386, Forward: 330 } },
        { n: 11, par: 3, yards: { Tips: 176, White: 154, Forward: 122 } },
        { n: 12, par: 4, yards: { Tips: 445, White: 418, Forward: 362 } },
        { n: 13, par: 5, yards: { Tips: 562, White: 531, Forward: 472 } },
        { n: 14, par: 4, yards: { Tips: 383, White: 357, Forward: 305 } },
        { n: 15, par: 4, yards: { Tips: 407, White: 379, Forward: 328 } },
        { n: 16, par: 3, yards: { Tips: 219, White: 191, Forward: 150 } },
        { n: 17, par: 5, yards: { Tips: 510, White: 484, Forward: 428 } },
        { n: 18, par: 4, yards: { Tips: 441, White: 410, Forward: 354 } }
      ]
    },
    {
      id: "riverbend-links",
      name: "Riverbend Links",
      holes: 18,
      par: 71,
      blurb: "Wide fairways and pot-style bunkers on a made-up riverside layout.",
      tees: [
        { name: "Tips", rating: 72.0, slope: 128 },
        { name: "White", rating: 69.6, slope: 119 },
        { name: "Forward", rating: 66.9, slope: 112 }
      ],
      holesData: [
        { n: 1, par: 4, yards: { Tips: 395, White: 370, Forward: 318 } },
        { n: 2, par: 5, yards: { Tips: 536, White: 508, Forward: 450 } },
        { n: 3, par: 4, yards: { Tips: 418, White: 392, Forward: 340 } },
        { n: 4, par: 3, yards: { Tips: 167, White: 146, Forward: 118 } },
        { n: 5, par: 4, yards: { Tips: 452, White: 421, Forward: 364 } },
        { n: 6, par: 4, yards: { Tips: 379, White: 355, Forward: 305 } },
        { n: 7, par: 5, yards: { Tips: 521, White: 493, Forward: 438 } },
        { n: 8, par: 3, yards: { Tips: 208, White: 182, Forward: 146 } },
        { n: 9, par: 4, yards: { Tips: 401, White: 376, Forward: 322 } },
        { n: 10, par: 4, yards: { Tips: 388, White: 362, Forward: 314 } },
        { n: 11, par: 3, yards: { Tips: 194, White: 171, Forward: 136 } },
        { n: 12, par: 5, yards: { Tips: 548, White: 516, Forward: 460 } },
        { n: 13, par: 4, yards: { Tips: 430, White: 404, Forward: 348 } },
        { n: 14, par: 4, yards: { Tips: 356, White: 332, Forward: 286 } },
        { n: 15, par: 3, yards: { Tips: 161, White: 140, Forward: 112 } },
        { n: 16, par: 4, yards: { Tips: 426, White: 399, Forward: 344 } },
        { n: 17, par: 4, yards: { Tips: 409, White: 384, Forward: 330 } },
        { n: 18, par: 4, yards: { Tips: 447, White: 415, Forward: 358 } }
      ]
    },
    {
      id: "mesa-dunes",
      name: "Mesa Dunes",
      holes: 18,
      par: 72,
      blurb: "Desert scrub, elevated tees, and a long par 5 that bends around a dry wash.",
      tees: [
        { name: "Tips", rating: 73.6, slope: 134 },
        { name: "White", rating: 70.9, slope: 126 },
        { name: "Forward", rating: 68.0, slope: 116 }
      ],
      holesData: [
        { n: 1, par: 5, yards: { Tips: 554, White: 522, Forward: 466 } },
        { n: 2, par: 4, yards: { Tips: 391, White: 365, Forward: 314 } },
        { n: 3, par: 3, yards: { Tips: 172, White: 150, Forward: 120 } },
        { n: 4, par: 4, yards: { Tips: 438, White: 410, Forward: 352 } },
        { n: 5, par: 4, yards: { Tips: 406, White: 380, Forward: 326 } },
        { n: 6, par: 5, yards: { Tips: 539, White: 507, Forward: 448 } },
        { n: 7, par: 3, yards: { Tips: 211, White: 185, Forward: 148 } },
        { n: 8, par: 4, yards: { Tips: 364, White: 340, Forward: 292 } },
        { n: 9, par: 4, yards: { Tips: 425, White: 398, Forward: 342 } },
        { n: 10, par: 4, yards: { Tips: 399, White: 373, Forward: 322 } },
        { n: 11, par: 4, yards: { Tips: 451, White: 422, Forward: 366 } },
        { n: 12, par: 3, yards: { Tips: 198, White: 174, Forward: 138 } },
        { n: 13, par: 5, yards: { Tips: 571, White: 538, Forward: 478 } },
        { n: 14, par: 4, yards: { Tips: 387, White: 361, Forward: 310 } },
        { n: 15, par: 4, yards: { Tips: 416, White: 390, Forward: 336 } },
        { n: 16, par: 3, yards: { Tips: 159, White: 138, Forward: 110 } },
        { n: 17, par: 5, yards: { Tips: 508, White: 480, Forward: 424 } },
        { n: 18, par: 4, yards: { Tips: 444, White: 412, Forward: 356 } }
      ]
    },
    {
      id: "oakridge-nine",
      name: "Oakridge Nine",
      holes: 9,
      par: 36,
      blurb: "A short nine through oaks, with a pond that guards the greens on 7 and 8.",
      tees: [
        { name: "White", rating: 35.2, slope: 118 },
        { name: "Forward", rating: 33.8, slope: 110 }
      ],
      holesData: [
        { n: 1, par: 4, yards: { White: 372, Forward: 324 } },
        { n: 2, par: 3, yards: { White: 158, Forward: 126 } },
        { n: 3, par: 5, yards: { White: 498, Forward: 442 } },
        { n: 4, par: 4, yards: { White: 401, Forward: 348 } },
        { n: 5, par: 4, yards: { White: 336, Forward: 290 } },
        { n: 6, par: 3, yards: { White: 181, Forward: 145 } },
        { n: 7, par: 4, yards: { White: 388, Forward: 332 } },
        { n: 8, par: 5, yards: { White: 512, Forward: 454 } },
        { n: 9, par: 4, yards: { White: 350, Forward: 306 } }
      ]
    },
    {
      id: "fox-creek",
      name: "Fox Creek",
      holes: 18,
      par: 70,
      blurb: "Tight tree lines and a creek that cuts across five fairways.",
      tees: [
        { name: "Tips", rating: 71.4, slope: 130 },
        { name: "White", rating: 69.1, slope: 122 },
        { name: "Forward", rating: 66.4, slope: 113 }
      ],
      holesData: [
        { n: 1, par: 4, yards: { Tips: 378, White: 354, Forward: 306 } },
        { n: 2, par: 4, yards: { Tips: 421, White: 395, Forward: 340 } },
        { n: 3, par: 3, yards: { Tips: 184, White: 162, Forward: 128 } },
        { n: 4, par: 4, yards: { Tips: 409, White: 382, Forward: 328 } },
        { n: 5, par: 5, yards: { Tips: 530, White: 502, Forward: 446 } },
        { n: 6, par: 3, yards: { Tips: 215, White: 188, Forward: 150 } },
        { n: 7, par: 4, yards: { Tips: 356, White: 332, Forward: 286 } },
        { n: 8, par: 4, yards: { Tips: 438, White: 410, Forward: 354 } },
        { n: 9, par: 4, yards: { Tips: 392, White: 368, Forward: 318 } },
        { n: 10, par: 4, yards: { Tips: 405, White: 379, Forward: 326 } },
        { n: 11, par: 3, yards: { Tips: 149, White: 128, Forward: 104 } },
        { n: 12, par: 4, yards: { Tips: 446, White: 418, Forward: 360 } },
        { n: 13, par: 5, yards: { Tips: 517, White: 489, Forward: 432 } },
        { n: 14, par: 4, yards: { Tips: 361, White: 338, Forward: 292 } },
        { n: 15, par: 3, yards: { Tips: 201, White: 176, Forward: 140 } },
        { n: 16, par: 4, yards: { Tips: 414, White: 388, Forward: 334 } },
        { n: 17, par: 4, yards: { Tips: 389, White: 364, Forward: 314 } },
        { n: 18, par: 4, yards: { Tips: 433, White: 405, Forward: 348 } }
      ]
    }
  ];

  function byId(id) {
    for (var i = 0; i < COURSES.length; i++) {
      if (COURSES[i].id === id) return COURSES[i];
    }
    return null;
  }

  function totalYards(course, teeName) {
    var sum = 0;
    course.holesData.forEach(function (h) {
      var y = h.yards && h.yards[teeName];
      if (typeof y === "number") sum += y;
    });
    return sum;
  }

  var api = { COURSES: COURSES, byId: byId, totalYards: totalYards };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GolfCourses = api;
})(typeof self !== "undefined" ? self : this);
