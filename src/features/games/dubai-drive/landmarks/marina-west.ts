// The west bank of Dubai Marina, between the canal and the street of the tram,
// from Dorra Bay in the south to Al Habtoor Business Tower in the north, and
// the six Dubai Marina Towers by the north basin.
import { bluewatersBay } from "./bluewaters-bay";
import { marinaBay } from "./marina-west-bay";
import { marinaCorner } from "./marina-west-fattan";
import { type Spot, spot } from "./marina-west-kit";
import { marinaPair } from "./marina-west-pair";
import { marinaShores, parkIsland } from "./marina-west-park";
import { marinaPromenade } from "./marina-west-promenade";
import { marinaQuays } from "./marina-west-quays";
import { sixTowersNorth, sixTowersSouth } from "./marina-west-six";
import { southEnd, sparkleTowers } from "./marina-west-south";
import { tramStreetNorth, tramStreetSouth } from "./marina-west-street";
import { marinaWharf } from "./marina-west-wharf";

export const marinaWest: Spot[] = [
  spot("Dorra Bay to The Sea Residence", [-1000, 720], southEnd),
  spot("Sparkle Towers", [-782, 688], sparkleTowers),
  spot("Marina Wharf and The Point", [-700, 575], marinaWharf),
  spot("Marina Promenade", [-620, 340], marinaPromenade),
  spot("Marina Quays and Al Sahab", [-350, 170], marinaQuays),
  spot("Bay Central and its neighbours", [-60, -200], marinaBay),
  spot("Park Island", [235, -455], parkIsland),
  spot("Marina Shores", [420, -550], marinaShores),
  spot("Trident Grand Residence to Barcelo", [195, -600], tramStreetSouth),
  spot(
    "Royal Oceanic to Al Habtoor Business Tower",
    [262, -750],
    tramStreetNorth,
  ),
  spot("Al Mass, Fairooz and Murjan Tower", [945, -860], sixTowersNorth),
  spot("Al Mesk, Anbar and Al Yass Tower", [935, -675], sixTowersSouth),
  ...[...marinaCorner, marinaPair, bluewatersBay].map(
    ({ name, build, at }): Spot => [name, build, at],
  ),
];
