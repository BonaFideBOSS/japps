import assert from "node:assert/strict";
import { after, test } from "node:test";
import { leave, workbench } from "../scripts/dubai-map/workbench.mjs";

const { areaOf, inTheWay, STREET } = await import(
  "../scripts/dubai-map/onroad.mjs"
);
const { yard } = await workbench();
after(leave);

/** Square metres of streets on which models with such a name stand, by model. */
function blocked(name) {
  const list = {};
  let models = 0;
  yard.places().forEach((place, id) => {
    if (!place.name.startsWith(name)) return;
    models++;
    const tall = inTheWay(yard, id).filter(
      ({ road, high }) => road.kind <= STREET && high > 0.25,
    );
    if (tall.length) list[place.name] = areaOf(tall);
  });
  assert.ok(models > 0, `no model is called ${name}`);
  return list;
}

test("the squares before the clusters of JLT leave the streets free", () => {
  // Those of Clusters H and I once lay on First Al Khail Street, where it climbs.
  assert.deepEqual(blocked("JLT gate"), {});
});
