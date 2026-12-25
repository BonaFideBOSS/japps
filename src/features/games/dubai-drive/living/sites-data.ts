// Cranes and hoists of Dubai's building sites as they stood in December 2026.
// Every site is known from dated pictures or notices, named above its lines; made
// by hand from them, so a new picture changes a line here. Places are exact where a
// site was measured for its model; elsewhere the side of the tower follows the
// picture and the spot along that side is a guess, as are most bearings.

/** Kind, x, z, foot, turntable, jib, bearing of the yard, floor, yard, mast, colours. */
export type Row = readonly [
  "level" | "flat" | "luffer" | "hoist",
  ...[number, number, number, number, number, number, number, number, number],
  string,
  string,
  string,
];

// biome-ignore format: one machine on each line
export const SITES: readonly Row[] = [
  // Six Senses Residences, Dubai Marina: three yellow cranes, core ahead of the slabs, propsearch.ae picture of September 2026
  ["luffer", -12547, 11946, 0, 175, 45, 130, 127, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -12489, 11924, 0, 161, 45, 291, 127, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -12514, 11932, 138, 168, 42, 40, 140, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["hoist", -12497, 11962, 0, 122, 1, 160, 122, 0, 0.65, "#b9b9b4", "#d2a02c", "#b9b9b4"],
  // Seapoint, Emaar Beachfront: blue masts with red and white heads, picture of September 2025; frames still raw on 13 December 2026
  ["luffer", -13628, 11038, 0, 214, 46, 124, 184, 0, 2, "#4a6a9c", "#b5473a", "#d9d5cc"],
  ["luffer", -13722, 11094, 0, 190, 46, 300, 158, 0, 2, "#4a6a9c", "#b5473a", "#d9d5cc"],
  // Address Residences The Bayview: blue mast, white and red jibs, picture of September 2025; raw on 13 December 2026
  ["luffer", -13760, 11176, 0, 206, 46, 228, 176, 0, 2, "#4a6a9c", "#b5473a", "#d9d5cc"],
  ["luffer", -13812, 11202, 0, 188, 44, 22, 161, 0, 2, "#4a6a9c", "#b5473a", "#d9d5cc"],
  // Sobha Seahaven: white and red cranes, picture of November 2025
  ["luffer", -13176, 11938, 0, 262, 46, 113, 230, 0, 2, "#dcdad3", "#b5473a", "#dcdad3"],
  ["luffer", -13130, 11910, 0, 230, 44, 308, 199, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  ["luffer", -13088, 11858, 0, 228, 44, 216, 199, 0, 2, "#dcdad3", "#b5473a", "#dcdad3"],
  // DAMAC Bay by Cavalli: yellow luffing cranes, picture of November 2025; frames at 185 m on 13 December 2026
  ["luffer", -13186.4, 11510.5, 0, 218, 48, 316, 190, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13135.4, 11556.1, 0, 224, 48, 201, 190, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13082.7, 11603.2, 0, 216, 48, 155, 190, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // DAMAC Bay 2 by Cavalli: one luffing crane on the core, one yellow beside it, picture of November 2025
  ["luffer", -13012, 11730, 0, 146, 42, 159, 113, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["luffer", -12944, 11730, 0, 140, 42, 313, 105, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Dubai Harbour, blocks beside the bridge: dark red luffing crane, picture of November 2025
  ["luffer", -13364, 11424, 0, 48, 46, 130, 28, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  ["luffer", -13552, 11260, 0, 52, 46, 313, 28, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  ["flat", -13916, 11398, 0, 42, 40, 153, 17, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["flat", -13862, 11392, 0, 48, 40, 342, 17, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Franck Muller Vanguard: two level jibs over the roof, propsearch.ae picture of September 2026
  ["flat", -12364, 12032, 0, 104, 44, 142, 67, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["flat", -12316, 12066, 0, 92, 44, 296, 67, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Cavalli Tower: yellow crane beside the tower, as built in its model
  ["luffer", -12440, 11714, 0, 286, 46, 239, 262, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Diamondz by Danube, Jumeirah Lakes Towers: photographs of 24 December 2026: yellow turntables, pale jibs with a row of white lamps
  ["luffer", -13459.4, 14720, 20, 41.5, 58, 118, 33, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13463, 14774, 20, 43.6, 52, 62, 35, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -13452, 14787, 20, 46.6, 52, 162, 35, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13470, 14752.4, 30, 39, 40, 75, 32, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  // Viewz by Danube, Jumeirah Lakes Towers: photographs of 24 December 2026
  ["luffer", -13487.3, 14538.4, 33, 197.2, 42, 18, 180, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13452.4, 14498.7, 33, 204, 42, 78, 180, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  // Marriott Residences, Jumeirah Lakes Towers: dark red crane beside the raw tower, photographs of 24 December 2026
  ["luffer", -13265.2, 14478, 0, 172, 45, 330, 158, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  // Uptown Dubai, Mercer House and the offices beside it: photographs of 24 December 2026
  ["luffer", -13594.7, 15012, 111.5, 138.5, 56, 232, 125, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13615.7, 15001, 13, 117.5, 60, 262, 112, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["level", -13464.3, 15166.5, 76.5, 98.5, 36, 100, 82, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13505, 15148, 0, 88, 48, 118, 77, 0, 2, "#b9a56a", "#c98a1c", "#b9b39f"],
  ["luffer", -13547.3, 15164, 51.7, 65.7, 50, 62, 56, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  // The Alba, Palm Jumeirah: two red and white cranes, as built in its model
  ["flat", -13644, 6312, 0, 48, 44, 40, 33, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  ["flat", -13556, 6316, 0, 54, 44, 285, 33, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  // Orla, Dorchester Collection, Palm Jumeirah: two green and white cranes with level jibs, propsearch.ae picture of May 2026
  ["flat", -16387, 8161, 0, 82, 50, 60, 62, 0, 2, "#cdd6c9", "#7fa38c", "#cdd6c9"],
  ["flat", -16363, 8243, 0, 74, 46, 200, 62, 0, 2, "#cdd6c9", "#7fa38c", "#cdd6c9"],
  // SLS Residences The Palm: two red and white cranes, propsearch.ae picture of May 2026
  ["flat", -16365, 10177, 0, 66, 44, 110, 46, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  ["flat", -16291, 10227, 0, 60, 40, 300, 46, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  // Como Residences, Palm Jumeirah: white and red cranes, propsearch.ae picture of May 2026; about 135 m high on 13 December 2026
  ["luffer", -13003, 9541, 0, 158, 46, 80, 137, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["luffer", -12931, 9559, 0, 78, 46, 250, 47, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  // Bluewaters Bay: four luffing cranes, white, green and red, propsearch.ae picture of March 2026; frame complete on 13 December 2026
  ["luffer", -15185.2, 13682.5, 0, 214, 44, 175, 194, 0, 2, "#cdd6c9", "#7fa38c", "#cdd6c9"],
  ["luffer", -15140.8, 13660.3, 0, 205.9, 44, 54, 194, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  ["luffer", -15182.2, 13804.5, 0, 184, 42, 66, 163, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["luffer", -15137.8, 13782.3, 0, 176, 42, 306, 163, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Franck Muller Aeternitas: one luffing crane on the roof and a yellow one up its side, propsearch.ae picture of September 2026
  ["luffer", -12602.0, 12047.1, 442, 460, 34, 300, 446, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -12614.6, 12062.6, 0, 285, 44, 205, 446, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Residences, Al Habtoor Grand: one white luffing crane, propsearch.ae picture of February 2026
  ["luffer", -13540.4, 12160.2, 250, 264, 42, 60, 254, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Palm Beach Towers, tower 3: a hoist and a crane at its side, propsearch.ae picture of September 2026
  ["luffer", -12018.3, 10642.9, 0, 228, 40, 40, 212, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["hoist", -12018.9, 10689.5, 0, 207, 1, 150, 207, 0, 0.65, "#b9b9b4", "#c8632a", "#b9b9b4"],
  // AVA at Palm Jumeirah: one small crane on the roof, propsearch.ae picture of May 2026
  ["luffer", -12452.3, 10401.0, 103, 113, 26, 120, 107, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Orla Infinity, Palm Jumeirah: yellow luffing cranes, propsearch.ae pictures of May 2026
  ["luffer", -16429, 8346, 0, 46, 40, 230, 26, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -16461, 8366, 0, 41, 36, 60, 26, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // The Flower, Palm Jumeirah: two yellow luffing cranes, propsearch.ae pictures of May 2026
  ["luffer", -13196, 9948, 0, 44, 44, 200, 14, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -13232, 9930, 0, 34, 40, 60, 14, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Olaia Residences, Palm Jumeirah: one tall crane beside the pit, propsearch.ae pictures of May 2026
  ["luffer", -13188, 9674, 0, 52, 46, 310, 8, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Burj Binghatti: luffing crane and hoists on both sides, propsearch.ae picture of January 2026; about 340 m high on 23 December 2026
  ["luffer", 1870.3, 1131.5, 0, 246, 45, 300, 225, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 1887.7, 1142.7, 221, 240, 38, 120, 225, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["hoist", 1901.5, 1133.7, 0, 220, 1, 75, 220, 0, 0.65, "#b9b9b4", "#c8632a", "#b9b9b4"],
  ["hoist", 1864.0, 1143.7, 0, 220, 1, 255, 220, 0, 0.65, "#b9b9b4", "#c8632a", "#b9b9b4"],
  // Binghatti Skyrise: cranes on every tower, propsearch.ae picture of November 2026
  ["luffer", -137.4, 1740.0, 119, 148, 40, 350, 123, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -192.0, 1687.8, 119, 150, 40, 250, 123, 0, 2, "#b5473a", "#b5473a", "#dcdad3"],
  ["luffer", -42.2, 1674.0, 119, 146, 38, 100, 123, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  ["level", -212.5, 1680.6, 0, 154, 52, 290, 123, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Binghatti Skyblade: two hoists and a crane, all yellow, propsearch.ae picture of November 2026
  ["luffer", -187.4, 846.1, 48, 65, 40, 140, 52, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -202.3, 832.0, 0, 67, 40, 320, 52, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["hoist", -197.4, 865.2, 0, 47, 1, 200, 47, 0, 0.65, "#b9b9b4", "#d2a02c", "#b9b9b4"],
  ["hoist", -174.0, 832.3, 0, 47, 1, 50, 47, 0, 0.65, "#b9b9b4", "#d2a02c", "#b9b9b4"],
  // Safa Two by de Grisogono: a large grey crane on top and a yellow one at the side, propsearch.ae picture of August 2026
  ["luffer", -2266.6, 1747.9, 152, 175, 50, 60, 156, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["luffer", -2195.5, 1711.4, 0, 165, 36, 110, 156, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The St. Regis Residences, Downtown: one crane left, propsearch.ae picture of October 2026
  ["luffer", -362.1, 238.6, 63, 78, 36, 250, 67, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // SRG Tower: one crane on top, propsearch.ae picture of December 2026
  ["luffer", -749.4, 12.3, 275, 290, 36, 40, 279, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["hoist", -764.5, 3.6, 0, 274, 1, 300, 274, 0, 0.65, "#b9b9b4", "#5d6366", "#b9b9b4"],
  // Address Grand Downtown: two yellow cranes over the first floors of the core, propsearch.ae picture of December 2026
  ["luffer", -742, 104, 0, 58, 44, 230, 24, 0, 2, "#d6a02a", "#d6a02a", "#9a4a4e"],
  ["luffer", -768, 96, 0, 47, 40, 40, 24, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Rixos Financial Center Road: four yellow luffing cranes over the cores, propsearch.ae picture of December 2026
  ["luffer", 806, 536, 0, 62, 46, 320, 26, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 826, 552, 0, 54, 44, 140, 26, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 800, 560, 0, 47, 42, 230, 26, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 836, 570, 0, 42, 40, 60, 26, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Mercedes-Benz Places by Binghatti: one tall yellow crane beside the crown, propsearch.ae picture of October 2026
  ["luffer", 577.5, 974.0, 0, 325, 44, 110, 282, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Baccarat Hotel and Residences: yellow masts with pale jibs on both towers, propsearch.ae picture of October 2026
  ["luffer", 498, 846, 0, 62, 46, 300, 20, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 546.3, 856.8, 0, 44, 42, 60, 19, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Canal Heights and Canal Crown by DAMAC: orange and yellow cranes, propsearch.ae pictures of October 2026
  ["luffer", 432.1, 1499.4, 89, 113, 42, 330, 93, 0, 2, "#c9742c", "#c9742c", "#c9a08a"],
  ["level", 410.9, 1503.0, 0, 116, 48, 250, 93, 0, 2, "#c9742c", "#c9742c", "#d2803a"],
  ["luffer", 523.2, 1486.0, 89, 111, 38, 120, 93, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 594.8, 1681.7, 83, 105, 40, 60, 87, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Altitude by DAMAC: bare floors with a crane, OpenStreetMap and shadows of December 2026
  ["luffer", 682.5, 1653.8, 31, 48, 40, 200, 35, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Enara by OMNIYAT: blue masts with yellow machine decks over a floodlit pit, propsearch.ae picture of November 2026
  ["luffer", 1290, 606, 0, 46, 48, 300, 6, 0, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["luffer", 1322, 596, 0, 40, 44, 40, 6, 0, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["luffer", 1304, 642, 0, 36, 44, 170, 6, 0, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["level", 1262, 632, 0, 52, 50, 250, 6, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Vela Viento by OMNIYAT: two yellow luffing cranes, propsearch.ae picture of January 2026
  ["luffer", 1554.6, 685.6, 0, 58, 44, 330, 33, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 1586.4, 727.3, 0, 64, 46, 120, 33, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Vela by OMNIYAT: two luffing cranes at the front, propsearch.ae picture of January 2026
  ["luffer", 1479.5, 785.1, 0, 68, 44, 350, 41, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 1488.5, 804.3, 37, 60, 38, 200, 41, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Sofitel Residences Downtown: a yellow luffing crane behind green nets, propsearch.ae picture of December 2026
  ["luffer", 916.8, 364.3, 0, 29, 40, 60, 12, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Fairmont Residences Solara Tower: a tall yellow crane in front and a second one behind, propsearch.ae picture of November 2026
  ["luffer", -254.3, 835.4, 0, 65, 44, 200, 36, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -245.0, 814.9, 32, 49, 40, 340, 36, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // 25h Heimat: yellow luffing cranes over the first floors, propsearch.ae picture of October 2026
  ["luffer", -402, 712, 0, 48, 44, 30, 12, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -418, 732, 0, 38, 40, 210, 12, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Burj Azizi: three yellow luffing cranes round the car park block, propsearch.ae picture of December 2026
  ["luffer", 842, -2968, 0, 72, 46, 320, 48, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 822, -3002, 0, 58, 46, 60, 48, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 866, -2992, 0, 84, 50, 250, 48, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Janu Dubai: one yellow luffing crane in the pit, propsearch.ae picture of December 2026
  ["luffer", 620, -1384, 0, 44, 44, 200, 2, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // DIFC Heights Tower: yellow cranes in the pit, propsearch.ae picture of December 2026
  ["luffer", 330, -1424, 0, 48, 46, 30, 2, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 306, -1444, 0, 40, 44, 250, 2, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Eden House Za'abeel: two yellow cranes in the pit, propsearch.ae picture of December 2026
  ["luffer", 918, -1658, 0, 58, 46, 330, 3, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 938, -1640, 0, 44, 44, 130, 3, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Carlyle Residences: yellow masts with pale jibs, propsearch.ae picture of December 2026
  ["luffer", 462, -1478, 0, 66, 46, 310, 40, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 488, -1466, 0, 58, 44, 100, 40, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Offices at Water Gardens: a tall yellow luffing crane at the street, propsearch.ae picture of December 2026
  ["luffer", 430, -1592, 0, 72, 46, 40, 50, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Four Seasons Private Residences DIFC: yellow cranes before the curved front, propsearch.ae picture of December 2026
  ["luffer", 506, -1552, 0, 60, 46, 330, 38, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 532, -1538, 0, 66, 46, 90, 38, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Immersive Tower, DIFC: one small crane on the roof, propsearch.ae picture of December 2026
  ["luffer", 687.6, -1480.8, 177, 188, 26, 210, 181, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The F1fth by Object 1, Jumeirah Village Circle: two cranes with level jibs on the roof, as described in scripts/dubai-map/towers/jvc.json
  ["flat", -6771, 14095, 121, 145, 48, 272, 124, 0, 2, "#3a6ea8", "#3a6ea8", "#3a6ea8"],
  ["flat", -6793, 14081, 121, 135, 42, 142, 124, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
];

/** Floodlit places after dark: x, z, height above the street, radius. */
// biome-ignore format: few numbers, many places
export const FLOODS: readonly (readonly [number, number, number, number])[] = [[-12547, 11946, 0, 27], [-12501, 11940, 127, 9], [-12489, 11924, 0, 27], [-12512, 11938, 140, 10], [-13628, 11038, 0, 27], [-13646, 11012, 184, 18], [-13722, 11094, 0, 27], [-13720, 11080, 158, 15], [-13760, 11176, 0, 27], [-13778, 11150, 176, 15], [-13812, 11202, 0, 27], [-13838, 11232, 161, 15], [-13176, 11938, 0, 27], [-13198, 11948, 230, 15], [-13130, 11910, 0, 27], [-13112, 11856, 199, 12], [-13088, 11858, 0, 27], [-13142, 11888, 199, 12], [-13186, 11510, 0, 27], [-13208, 11524, 190, 15], [-13135, 11556, 0, 27], [-13157, 11570, 190, 17], [-13083, 11603, 0, 27], [-13105, 11617, 190, 17], [-13012, 11730, 0, 27], [-13010, 11704, 113, 15], [-12944, 11730, 0, 27], [-12962, 11748, 105, 15], [-13364, 11424, 0, 27], [-13378, 11370, 28, 22], [-13552, 11260, 0, 27], [-13498, 11266, 28, 21], [-13916, 11398, 0, 27], [-13862, 11392, 0, 27], [-12364, 12032, 0, 27], [-12326, 12026, 67, 13], [-12316, 12066, 0, 27], [-12370, 12064, 67, 15], [-12440, 11714, 0, 27], [-12430, 11708, 262, 12], [-13459, 14720, 20, 27], [-13457, 14734, 33, 19], [-13463, 14774, 20, 27], [-13465, 14784, 35, 21], [-13433, 14500, 180, 17], [-13458, 14553, 180, 18], [-13265, 14478, 0, 27], [-13243, 14496, 158, 18], [-13601, 15014, 125, 12], [-13616, 15001, 13, 27], [-13598, 15031, 112, 9], [-13462, 15172, 82, 21], [-13505, 15148, 0, 27], [-13549, 15166, 56, 21], [-13644, 6312, 0, 27], [-13556, 6316, 0, 27], [-16387, 8161, 0, 27], [-16373, 8195, 62, 19], [-16363, 8243, 0, 27], [-16365, 10177, 0, 27], [-16319, 10191, 46, 22], [-16291, 10227, 0, 27], [-13003, 9541, 0, 27], [-12989, 9527, 137, 14], [-12931, 9559, 0, 27], [-12961, 9557, 47, 22], [-15185, 13682, 0, 27], [-15163, 13672, 194, 13], [-15141, 13660, 0, 27], [-15159, 13662, 194, 13], [-15182, 13804, 0, 27], [-15160, 13794, 163, 13], [-15138, 13782, 0, 27], [-15156, 13784, 163, 13], [-12604, 12049, 446, 18], [-12615, 12063, 0, 27], [-13526, 12178, 254, 12], [-12018, 10643, 0, 27], [-12036, 10661, 212, 22], [-12442, 10399, 107, 9], [-16429, 8346, 0, 27], [-16461, 8366, 0, 27], [-13196, 9948, 0, 27], [-13232, 9930, 0, 27], [-13188, 9674, 0, 27], [1870, 1131, 0, 27], [1888, 1130, 225, 15], [1882, 1141, 225, 15], [-103, 1738, 123, 15], [-138, 1742, 123, 17], [-36, 1672, 123, 14], [-212, 1681, 0, 27], [-186, 1675, 123, 14], [-189, 844, 52, 17], [-202, 832, 0, 27], [-2213, 1694, 156, 21], [-2196, 1711, 0, 27], [-368, 237, 67, 17], [-747, 10, 279, 15], [-742, 104, 0, 27], [-768, 96, 0, 27], [806, 536, 0, 27], [826, 552, 0, 27], [800, 560, 0, 27], [836, 570, 0, 27], [578, 974, 0, 27], [498, 846, 0, 27], [546, 857, 0, 27], [430, 1493, 93, 15], [411, 1503, 0, 27], [525, 1484, 93, 14], [597, 1680, 87, 14], [680, 1652, 35, 15], [1290, 606, 0, 27], [1322, 596, 0, 27], [1304, 642, 0, 27], [1262, 632, 0, 27], [1555, 686, 0, 27], [1577, 712, 33, 15], [1586, 727, 0, 27], [1479, 785, 0, 27], [1482, 803, 41, 17], [917, 364, 0, 27], [-254, 835, 0, 27], [-248, 821, 36, 14], [-402, 712, 0, 27], [-418, 732, 0, 27], [842, -2968, 0, 27], [822, -3002, 0, 27], [866, -2992, 0, 27], [620, -1384, 0, 27], [330, -1424, 0, 27], [306, -1444, 0, 27], [918, -1658, 0, 27], [938, -1640, 0, 27], [462, -1478, 0, 27], [488, -1466, 0, 27], [430, -1592, 0, 27], [436, -1646, 50, 12], [506, -1552, 0, 27], [532, -1538, 0, 27], [686, -1487, 181, 21], [-6789, 14089, 124, 22]];
