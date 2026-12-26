// The Myriad, a student residence in Dubai International Academic City: seven
// linked blocks round courtyards, with a rooftop pool over the entrance.
import { Model } from "./coat";
import { Netting } from "./diac-kit";
import { blocks } from "./myriad-blocks";
import { signs } from "./myriad-signs";
import { yards } from "./myriad-yards";

export function myriad() {
  const m = new Model(420);
  const net = new Netting();
  blocks(m);
  yards(m, net);
  const names = signs(m);
  const group = m.build();
  group.add(net.build(), names);
  return group;
}
