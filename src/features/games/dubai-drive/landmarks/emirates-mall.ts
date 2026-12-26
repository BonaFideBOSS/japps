// The Mall of the Emirates, Ski Dubai and the two hotels that grow out of it.
import { HOTELS } from "./emirates-hotels";
import { NORTH } from "./emirates-mall-north";
import { SOUTH } from "./emirates-mall-south";
import { SKI } from "./ski-dubai";

export const emiratesMall = [SOUTH, ...NORTH, SKI, ...HOTELS];
