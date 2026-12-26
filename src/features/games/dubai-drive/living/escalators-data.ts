// Escalators in the open air. The Walk at Jumeirah Beach Residence: two climb between
// the swelling walls of Bahar, one beside the corner tower of Rimal; and one goes down
// beside each stair of the footbridge over four streets in the Marina. All of them are
// in the models made after street photographs, from which their ends are measured.

/** Lower end and upper end, width, 1 up or -1 down, and where the model stands. */
export type Escalator = readonly [
  lowX: number,
  lowY: number,
  lowZ: number,
  highX: number,
  highY: number,
  highZ: number,
  wide: number,
  way: 1 | -1,
  groundX: number,
  groundZ: number,
];

export const ESCALATORS: readonly Escalator[] = [
  // Bahar.
  [-14132.7, 0.05, 13213.15, -14116.5, 7.2, 13213.15, 0.84, 1, -14090, 13170],
  [-14132.7, 0.05, 13214.45, -14116.5, 7.2, 13214.45, 0.84, -1, -14090, 13170],
  // Rimal.
  [-14165.27, 0, 13243.31, -14165.61, 7.2, 13257.71, 1.1, 1, -14190, 13266],
  // Footbridge in the Marina.
  [-13976.48, 0.22, 13316.43, -13994.65, 7.22, 13328.75, 1.2, 1, -13991, 13363],
  [-14049.39, 0.22, 13374.88, -14028.64, 7.22, 13356.24, 1.2, 1, -13991, 13363],
  [-13943.26, 0.22, 13392.82, -13957.21, 7.22, 13380.09, 1.2, 1, -13991, 13363],
  [-13959.73, 0.22, 13408.39, -13971.76, 7.22, 13394.84, 1.2, 1, -13991, 13363],
];
