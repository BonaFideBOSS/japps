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
  // Cavalli Tower: topped out in 2025, a yellow crane beside the tower as in its model
  ["luffer", -12440, 11714, 0, 286, 46, 239, 262, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Diamondz by Danube, Jumeirah Lakes Towers: street photographs of December 2026: yellow turntables, pale jibs with a row of white lamps
  ["luffer", -13459.4, 14720, 20, 41.5, 58, 118, 33, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13463, 14774, 20, 43.6, 52, 62, 35, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -13452, 14787, 20, 46.6, 52, 162, 35, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", -13470, 14752.4, 30, 39, 40, 75, 32, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  // Viewz by Danube, Jumeirah Lakes Towers: street photographs of December 2026
  ["luffer", -13487.3, 14538.4, 33, 197.2, 42, 18, 180, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13452.4, 14498.7, 33, 204, 42, 78, 180, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  // Marriott Residences, Jumeirah Lakes Towers: dark red crane beside the raw tower, street photographs of December 2026
  ["luffer", -13265.2, 14478, 0, 172, 45, 330, 158, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  // Uptown Dubai, Mercer House and the offices beside it: street photographs of December 2026
  ["luffer", -13594.7, 15012, 111.5, 138.5, 56, 232, 125, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13615.7, 15001, 13, 117.5, 60, 262, 112, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["level", -13464.3, 15166.5, 76.5, 98.5, 36, 100, 82, 0, 2, "#a9adaf", "#c98a1c", "#a9adaf"],
  ["luffer", -13505, 15148, 0, 88, 48, 118, 77, 0, 2, "#b9a56a", "#c98a1c", "#b9b39f"],
  ["luffer", -13547.3, 15164, 51.7, 65.7, 50, 62, 56, 0, 2, "#8d3a34", "#8d3a34", "#a9adaf"],
  // The Alba, Palm Jumeirah: two red and white cranes as in its model; dug out and closed off, street pictures of February 2023, building site in OpenStreetMap in December 2026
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
  ["luffer", -12614.6, 12062.6, 0, 285, 44, 205, 262, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Residences, Al Habtoor Grand: one white luffing crane, propsearch.ae picture of February 2026
  ["luffer", -13540.4, 12160.2, 250, 264, 42, 60, 254, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Palm Beach Towers, tower 3: a hoist and a crane at its side, propsearch.ae picture of September 2026
  ["luffer", -12018.3, 10642.9, 0, 228, 40, 40, 212, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  ["hoist", -12018.9, 10689.5, 0, 207, 1, 150, 207, 0, 0.65, "#b9b9b4", "#c8632a", "#b9b9b4"],
  // AVA at Palm Jumeirah: one small crane on the roof, propsearch.ae picture of May 2026
  ["luffer", -12452.3, 10401.0, 103, 113, 26, 120, 107, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
  // Orla Infinity, Palm Jumeirah: yellow luffing cranes, propsearch.ae pictures of May 2026
  ["luffer", -16429, 8346, 0, 48, 40, 230, 32, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -16487, 8340, 0, 43, 36, 60, 32, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // The Flower, Palm Jumeirah: two yellow luffing cranes, propsearch.ae pictures of May 2026
  ["luffer", -13196, 9939, 0, 44, 44, 200, 16, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", -13226, 9913, 0, 34, 40, 60, 16, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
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
  ["luffer", 502, 856, 0, 86, 46, 300, 66, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 552, 884, 0, 56, 42, 80, 33, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Canal Heights and Canal Crown by DAMAC: orange and yellow cranes, propsearch.ae pictures of October 2026
  ["luffer", 432.1, 1499.4, 89, 113, 42, 330, 93, 0, 2, "#c9742c", "#c9742c", "#c9a08a"],
  ["level", 410.9, 1503.0, 0, 116, 48, 250, 93, 0, 2, "#c9742c", "#c9742c", "#d2803a"],
  ["luffer", 523.2, 1486.0, 89, 111, 38, 120, 93, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 594.8, 1681.7, 83, 105, 40, 60, 87, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  // Altitude by DAMAC: bare floors with a crane, OpenStreetMap and shadows of December 2026
  ["luffer", 682.5, 1653.8, 31, 48, 40, 200, 35, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Enara by OMNIYAT: blue masts with yellow machine decks over a floodlit pit, propsearch.ae picture of November 2026
  ["luffer", 1284, 604, -6.6, 46, 48, 300, 2, -5.8, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["luffer", 1322, 600, -6.6, 40, 44, 40, 2, -5.8, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["luffer", 1302, 632, -6.6, 36, 44, 170, 2, -5.8, 2, "#3f5ea0", "#d6a02a", "#3f5ea0"],
  ["level", 1258, 626, 0, 52, 50, 250, 2, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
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
  ["luffer", 744, -3044.5, 0, 72, 46, 320, 50, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 776, -3019, 0, 84, 50, 250, 50, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 826, -2988, -9.2, 52, 46, 60, 0, -8.4, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Janu Dubai: one yellow luffing crane in the pit, propsearch.ae picture of December 2026
  ["luffer", 616, -1392, -9, 44, 44, 200, -2, -8.2, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // DIFC Heights Tower: yellow cranes in the pit, propsearch.ae picture of December 2026
  ["luffer", 342, -1440, -12, 46, 46, 30, -4, -11.2, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 308, -1444, -12, 38, 44, 250, -4, -11.2, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Eden House Za'abeel: two yellow cranes in the pit, propsearch.ae picture of December 2026
  ["luffer", 922, -1668, -6, 56, 46, 330, 0, -5.2, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 952, -1640, -6, 42, 44, 130, 0, -5.2, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Carlyle Residences: yellow masts with pale jibs, propsearch.ae picture of December 2026
  ["luffer", 463, -1481, 0, 68, 46, 310, 43, 0, 2, "#d39a24", "#d39a24", "#b9b6ab"],
  ["luffer", 497, -1450, 0, 60, 44, 100, 43, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The Offices at Water Gardens: a tall yellow luffing crane at the street, propsearch.ae picture of December 2026
  ["luffer", 409, -1557, 0, 76, 46, 40, 54, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Four Seasons Private Residences DIFC: yellow cranes before the curved front, propsearch.ae picture of December 2026
  ["luffer", 499.6, -1549, 0, 64, 46, 330, 45, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  ["luffer", 543.3, -1525, 0, 70, 46, 90, 45, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // Immersive Tower, DIFC: one small crane on the roof, propsearch.ae picture of December 2026
  ["luffer", 687.6, -1480.8, 177, 188, 26, 210, 181, 0, 2, "#d6a02a", "#d6a02a", "#cfa23c"],
  // The F1fth by Object 1, Jumeirah Village Circle: two cranes with level jibs on the roof, propsearch.ae pictures of the site of May 2026
  ["flat", -6771, 14095, 121, 145, 48, 272, 124, 0, 2, "#3a6ea8", "#3a6ea8", "#3a6ea8"],
  ["flat", -6793, 14081, 121, 135, 42, 142, 124, 0, 2, "#c9c7bd", "#c9c7bd", "#c4c2b8"],
];

/** Floodlit places after dark: x, z, height above the street, radius. */
// biome-ignore format: few numbers, many places
export const FLOODS: readonly (readonly [number, number, number, number])[] = [[-12547, 11946, 0, 27], [-12501, 11940, 127, 9], [-12489, 11924, 0, 27], [-12512, 11938, 140, 10], [-13628, 11038, 0, 27], [-13646, 11012, 184, 18], [-13722, 11094, 0, 27], [-13720, 11080, 158, 15], [-13760, 11176, 0, 27], [-13778, 11150, 176, 15], [-13812, 11202, 0, 27], [-13838, 11232, 161, 15], [-13176, 11938, 0, 27], [-13198, 11948, 230, 15], [-13130, 11910, 0, 27], [-13112, 11856, 199, 12], [-13088, 11858, 0, 27], [-13142, 11888, 199, 12], [-13186, 11510, 0, 27], [-13208, 11524, 190, 15], [-13135, 11556, 0, 27], [-13157, 11570, 190, 17], [-13083, 11603, 0, 27], [-13105, 11617, 190, 17], [-13012, 11730, 0, 27], [-13010, 11704, 113, 15], [-12944, 11730, 0, 27], [-12962, 11748, 105, 15], [-13364, 11424, 0, 27], [-13378, 11370, 28, 22], [-13552, 11260, 0, 27], [-13498, 11266, 28, 21], [-13916, 11398, 0, 27], [-13862, 11392, 0, 27], [-12364, 12032, 0, 27], [-12326, 12026, 67, 13], [-12316, 12066, 0, 27], [-12370, 12064, 67, 15], [-12440, 11714, 0, 27], [-12430, 11708, 262, 12], [-13459, 14720, 20, 27], [-13457, 14734, 33, 19], [-13463, 14774, 20, 27], [-13465, 14784, 35, 21], [-13433, 14500, 180, 17], [-13458, 14553, 180, 18], [-13265, 14478, 0, 27], [-13243, 14496, 158, 18], [-13601, 15014, 125, 12], [-13616, 15001, 13, 27], [-13598, 15031, 112, 9], [-13462, 15172, 82, 21], [-13505, 15148, 0, 27], [-13549, 15166, 56, 21], [-13644, 6312, 0, 27], [-13556, 6316, 0, 27], [-16387, 8161, 0, 27], [-16373, 8195, 62, 19], [-16363, 8243, 0, 27], [-16365, 10177, 0, 27], [-16319, 10191, 46, 22], [-16291, 10227, 0, 27], [-13003, 9541, 0, 27], [-12989, 9527, 137, 14], [-12931, 9559, 0, 27], [-12961, 9557, 47, 22], [-15185, 13682, 0, 27], [-15163, 13672, 194, 13], [-15141, 13660, 0, 27], [-15159, 13662, 194, 13], [-15182, 13804, 0, 27], [-15160, 13794, 163, 13], [-15138, 13782, 0, 27], [-15156, 13784, 163, 13], [-12604, 12049, 446, 18], [-12615, 12063, 0, 27], [-13526, 12178, 254, 12], [-12018, 10643, 0, 27], [-12036, 10661, 212, 22], [-12442, 10399, 107, 9], [-16429, 8346, 0, 27], [-16459, 8352, 32, 22], [-16487, 8340, 0, 27], [-13196, 9939, 0, 27], [-13226, 9913, 0, 27], [1870, 1131, 0, 27], [1888, 1130, 225, 15], [1882, 1141, 225, 15], [-103, 1738, 123, 15], [-138, 1742, 123, 17], [-36, 1672, 123, 14], [-212, 1681, 0, 27], [-186, 1675, 123, 14], [-189, 844, 52, 17], [-202, 832, 0, 27], [-2213, 1694, 156, 21], [-2196, 1711, 0, 27], [-368, 237, 67, 17], [-747, 10, 279, 15], [-742, 104, 0, 27], [-768, 96, 0, 27], [806, 536, 0, 27], [826, 552, 0, 27], [800, 560, 0, 27], [836, 570, 0, 27], [838, 556, 26, 9], [578, 974, 0, 27], [502, 856, 0, 27], [488, 846, 66, 15], [552, 884, 0, 27], [526, 870, 33, 19], [430, 1493, 93, 15], [411, 1503, 0, 27], [525, 1484, 93, 14], [597, 1680, 87, 14], [680, 1652, 35, 15], [1284, 604, -7, 27], [1322, 600, -7, 27], [1302, 632, -7, 27], [1258, 626, 0, 27], [1555, 686, 0, 27], [1577, 712, 33, 15], [1586, 727, 0, 27], [1479, 785, 0, 27], [1482, 803, 41, 17], [917, 364, 0, 27], [-254, 835, 0, 27], [-248, 821, 36, 14], [-402, 712, 0, 27], [-418, 732, 0, 27], [744, -3044, 0, 27], [738, -3062, 50, 14], [776, -3019, 0, 27], [722, -3045, 50, 17], [826, -2988, -9, 27], [616, -1392, -9, 27], [342, -1440, -12, 27], [308, -1444, -12, 27], [922, -1668, -6, 27], [952, -1640, -6, 27], [463, -1481, 0, 27], [517, -1531, 43, 21], [497, -1450, 0, 27], [475, -1456, 43, 21], [409, -1557, 0, 27], [439, -1555, 54, 22], [500, -1549, 0, 27], [543, -1525, 0, 27], [686, -1487, 181, 21], [-6789, 14089, 124, 22]];

/** Where welders work on raw floors: x, z, height above the street. */
// biome-ignore format: few numbers, many places
export const WELDS: readonly (readonly [number, number, number])[] = [[-12513.0, 11958.6, 109.5], [-12533.0, 11925.4, 113.2], [-12525.6, 11954.0, 113.2], [-13652.6, 11028.0, 162.8], [-13630.0, 11005.4, 173.9], [-13726.6, 11064.0, 147.9], [-13712.0, 11090.6, 151.6], [-13763.4, 11146.0, 154.8], [-13778.0, 11135.4, 158.5], [-13775.4, 11164.0, 158.3], [-13210.0, 11958.6, 212.5], [-13206.0, 11937.4, 219.9], [-13132.0, 11894.6, 181.5], [-13172.0, 11910.6, 196.3], [-13120.6, 11868.0, 177.8], [-13120.6, 11856.0, 188.9], [-13185.8, 11528.5, 172.5], [-13193.8, 11512.5, 179.9], [-13173.4, 11559.5, 172.5], [-13134.8, 11570.1, 172.5], [-13116.7, 11631.8, 179.9], [-13084.7, 11623.8, 183.6], [-13036.6, 11684.0, 110.3], [-13010.0, 11685.4, 99.2], [-12984.6, 11748.0, 91.2], [-12898.0, 11685.4, 83.8], [-13330.0, 11440.6, 21.6], [-13347.4, 11378.0, 21.6], [-13538.0, 11256.6, 21.6], [-13564.6, 11234.0, 21.6], [-12352.6, 12018.0, 53.2], [-12330.0, 12060.6, 56.9], [-12338.0, 12066.6, 56.9], [-12430.0, 11693.4, 248.2], [-13434.8, 14730.0, 15.5], [-13441.4, 14744.6, 11.8], [-13449.0, 14769.4, 28.6], [-13469.0, 14814.6, 13.8], [-13459.4, 14805.0, 21.2], [-13484.6, 14769.0, 28.6], [-13478.6, 14730.4, 25.6], [-13465.3, 14563.0, 177.3], [-13461.3, 14529.8, 162.5], [-13431.8, 14484.7, 173.6], [-13414.4, 14498.1, 173.6], [-13224.6, 14488.0, 140.5], [-13247.2, 14518.6, 140.5], [-13621.7, 15004.4, 101.9], [-13591.1, 15035.0, 90.8], [-13486.3, 15191.1, 60.8], [-13496.9, 15160.5, 75.6], [-13497.6, 15178.0, 66.9], [-13571.9, 15162.0, 34.8], [-13553.3, 15143.4, 45.9], [-16405.0, 8148.4, 44.5], [-16389.0, 8205.6, 48.2], [-16346.4, 8205.0, 44.5], [-16377.0, 8211.6, 48.2], [-16343.0, 10176.4, 28.5], [-16321.0, 10219.6, 39.6], [-16286.4, 10193.0, 24.8], [-12981.0, 9516.4, 123.2], [-13007.6, 9523.0, 130.6], [-12921.0, 9587.6, 36.9], [-12961.0, 9530.4, 40.6], [-15169.8, 13656.5, 187.6], [-15185.8, 13696.5, 176.5], [-15173.4, 13670.3, 180.2], [-15164.2, 13829.1, 145.5], [-15182.8, 13818.5, 152.9], [-15174.4, 13800.3, 141.8], [-15147.8, 13794.9, 141.8], [-12584.0, 12038.5, 428.5], [-13519.8, 12170.2, 247.6], [-13515.8, 12186.2, 236.5], [-12064.3, 10663.5, 205.6], [-12032.3, 10691.5, 190.8], [-16436.4, 8312.0, 25.6], [-16440.4, 8376.0, 14.5], [-16479.6, 8330.0, 14.5], [-16473.0, 8307.4, 21.9], [1880.3, 1118.9, 222.3], [1888.3, 1156.1, 218.6], [1881.7, 1163.3, 218.6], [-167.4, 1748.6, 101.8], [-155.4, 1752.6, 120.3], [-218.0, 1720.4, 101.8], [-226.0, 1699.2, 105.5], [-52.2, 1678.6, 112.9], [-166.5, 1664.0, 105.5], [-174.5, 1681.2, 120.3], [-201.4, 862.7, 49.3], [-185.4, 825.5, 45.6], [-173.7, 846.0, 38.2], [-184.3, 864.6, 34.5], [-2258.0, 1773.9, 134.8], [-2256.6, 1719.3, 149.6], [-2244.1, 1705.4, 134.8], [-374.7, 212.6, 64.3], [-382.7, 220.6, 49.5], [-766.0, 10.3, 265.2], [-767.4, 20.9, 276.3], [842.6, 562.0, 19.6], [797.4, 546.0, 12.2], [806.0, 556.6, 8.5], [814.0, 548.6, 8.5], [842.0, 549.4, 8.5], [574.1, 980.0, 260.8], [548.9, 956.0, 268.2], [498.6, 834.0, 55.9], [504.0, 844.6, 63.3], [538.0, 851.4, 15.5], [519.4, 890.0, 30.3], [415.5, 1501.4, 71.8], [432.7, 1509.4, 75.5], [428.9, 1478.4, 82.9], [525.2, 1465.4, 90.3], [600.8, 1690.3, 80.6], [578.2, 1683.7, 73.2], [696.5, 1649.2, 32.3], [680.5, 1670.4, 32.3], [1558.0, 687.6, 11.8], [1592.6, 701.0, 22.9], [1565.8, 749.3, 19.2], [1579.0, 693.3, 30.3], [1458.9, 811.1, 19.8], [1489.5, 817.7, 23.5], [1498.5, 783.7, 23.5], [-258.9, 829.4, 18.5], [-236.3, 810.8, 33.3], [-260.4, 804.9, 29.6], [-228.4, 820.9, 29.6], [730.0, -3027.9, 28.8], [718.0, -3057.1, 39.9], [750.0, -3058.4, 47.3], [487.6, -1439.0, 36.6], [453.0, -1457.6, 29.2], [452.4, -1444.0, 25.5], [467.0, -1433.4, 40.3], [408.4, -1531.0, 51.3], [424.4, -1575.0, 43.9], [501.6, -1516.4, 38.6], [509.3, -1484.4, 23.8], [517.3, -1508.4, 38.6], [689.6, -1513.4, 174.6], [709.6, -1489.4, 163.5], [-6805.0, 14107.6, 121.3], [-6770.4, 14073.0, 102.8], [-6807.0, 14052.4, 113.9], [-6764.4, 14095.0, 121.3], [455.5, -1463, 31], [509, -1462, 20], [474, -1417, 8.6], [404, -1540, 42], [462, -1577, 17], [437, -1512, 29.5], [497, -1542, 34.4], [549, -1536, 16], [712, -3038, 39], [742, -3069, 9], [722, -3074, 24], [486, 828, 51], [471, 846, 30], [551, 880, 24], [520, 850, 13], [1301, 607, -3.2], [636, -1398, -4.5], [331, -1438, -5], [-16437, 8350, 21], [-16481, 8340, 10], [-13212, 9929, 13], [-12694, 13299, 2.4]];
