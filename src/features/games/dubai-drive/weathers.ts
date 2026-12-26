// The kinds of weather to choose from; what they do is told in weather.ts.
export type Weather = "clear" | "fog" | "rain" | "dust" | "summer";
export const weathers: readonly { id: Weather; name: string }[] = [
  { id: "clear", name: "Clear" },
  { id: "fog", name: "Morning fog" },
  { id: "rain", name: "Rain" },
  { id: "dust", name: "Dust storm" },
  { id: "summer", name: "Summer haze" },
];
