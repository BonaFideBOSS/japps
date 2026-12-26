export interface Pose {
  x: number;
  z: number;
  /** Metres above the ground. */
  altitude: number;
  /** Degrees: 0 looks north, 90 east. */
  heading: number;
  /** Degrees above the horizon. */
  pitch: number;
}

export interface Landmark {
  id: string;
  name: string;
  /** World position of the subject. */
  x: number;
  z: number;
  /** Subject height, used to aim and to place its label. */
  height: number;
  /** Viewing distance and the direction the camera looks. */
  distance: number;
  heading: number;
  altitude: number;
}

// x is east and z is south of the Burj Khalifa, in metres.
export const landmarks: readonly Landmark[] = [
  {
    id: "burj-khalifa",
    name: "Burj Khalifa",
    x: 0,
    z: 0,
    height: 828,
    distance: 1250,
    heading: 340,
    altitude: 260,
  },
  {
    id: "burj-al-arab",
    name: "Burj Al Arab",
    x: -8986,
    z: 6175,
    height: 321,
    distance: 620,
    heading: 300,
    altitude: 120,
  },
  {
    id: "palm-jumeirah",
    name: "Palm Jumeirah",
    x: -14100,
    z: 8700,
    height: 0,
    distance: 5200,
    heading: 325,
    altitude: 3300,
  },
  {
    id: "marina",
    name: "Dubai Marina",
    x: -13000,
    z: 12500,
    height: 300,
    distance: 1700,
    heading: 35,
    altitude: 420,
  },
  {
    id: "museum",
    name: "Museum of the Future",
    x: 748,
    z: -2433,
    height: 77,
    distance: 230,
    heading: 120,
    altitude: 45,
  },
  {
    id: "frame",
    name: "Dubai Frame",
    x: 2618,
    z: -4244,
    height: 150,
    distance: 420,
    heading: 215,
    altitude: 70,
  },
  {
    id: "ain-dubai",
    name: "Ain Dubai",
    x: -15192,
    z: 12963,
    height: 250,
    distance: 620,
    heading: 330,
    altitude: 110,
  },
  {
    id: "atlantis",
    name: "Atlantis, The Palm",
    x: -15862,
    z: 7384,
    height: 100,
    distance: 520,
    heading: 320,
    altitude: 90,
  },
  {
    id: "creek",
    name: "Dubai Creek and Al Fahidi",
    x: 2300,
    z: -7500,
    height: 10,
    distance: 900,
    heading: 60,
    altitude: 260,
  },
  {
    id: "airport",
    name: "Dubai International Airport",
    x: 9000,
    z: -5900,
    height: 10,
    distance: 2600,
    heading: 20,
    altitude: 750,
  },
  {
    id: "sheikh-zayed-road",
    name: "Sheikh Zayed Road",
    x: 200,
    z: -1650,
    height: 100,
    distance: 900,
    heading: 40,
    altitude: 60,
  },
  {
    id: "difc",
    name: "DIFC and Emirates Towers",
    x: 830,
    z: -2150,
    height: 309,
    distance: 900,
    heading: 30,
    altitude: 200,
  },
  {
    id: "jbr",
    name: "Jumeirah Beach Residence",
    x: -14200,
    z: 12950,
    height: 130,
    distance: 900,
    heading: 140,
    altitude: 130,
  },
  {
    id: "expo",
    name: "Expo City and Al Wasl Dome",
    x: -12486,
    z: 26170,
    height: 67,
    distance: 520,
    heading: 340,
    altitude: 170,
  },
  {
    id: "global-village",
    name: "Global Village",
    x: 3300,
    z: 14200,
    height: 10,
    distance: 900,
    heading: 0,
    altitude: 350,
  },
  {
    id: "world-islands",
    name: "The World Islands",
    x: -10500,
    z: -3000,
    height: 0,
    distance: 5500,
    heading: 340,
    altitude: 3500,
  },
  {
    id: "jebel-ali",
    name: "Jebel Ali Port",
    x: -23000,
    z: 20500,
    height: 10,
    distance: 4200,
    heading: 330,
    altitude: 1500,
  },
  {
    id: "solar-park",
    name: "Mohammed bin Rashid Solar Park",
    x: 11500,
    z: 49500,
    height: 5,
    distance: 3500,
    heading: 180,
    altitude: 1200,
  },
  {
    id: "hatta",
    name: "Hatta",
    x: 86000,
    z: 44000,
    height: 10,
    distance: 3500,
    heading: 130,
    altitude: 900,
  },
  {
    id: "emirate",
    name: "The whole emirate",
    x: 2000,
    z: 20000,
    height: 0,
    distance: 52000,
    heading: 0,
    altitude: 52000,
  },
];

export function viewOf(place: Landmark): Pose {
  const a = (place.heading * Math.PI) / 180;
  const aim = place.height * 0.45;
  return {
    x: place.x - Math.sin(a) * place.distance,
    z: place.z + Math.cos(a) * place.distance,
    altitude: place.altitude,
    heading: place.heading,
    pitch: (Math.atan2(aim - place.altitude, place.distance) * 180) / Math.PI,
  };
}

const LIMIT = 120000;

/** Read a shared view such as "#at=25.19715,55.27438,300,340,-10". */
export function parseView(hash: string) {
  const match = /^#at=([-\d.,]+)$/.exec(hash);
  if (!match) return null;
  const [lat, lon, altitude, heading, pitch] = match[1].split(",").map(Number);
  if (
    ![lat, lon, altitude, heading, pitch].every(Number.isFinite) ||
    lat < 24 ||
    lat > 26 ||
    lon < 54 ||
    lon > 57 ||
    altitude < 0 ||
    altitude > LIMIT
  )
    return null;
  return {
    lat,
    lon,
    altitude,
    heading: ((heading % 360) + 360) % 360,
    pitch: Math.max(-89, Math.min(89, pitch)),
  };
}
