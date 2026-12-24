// Waves on the beaches. Swell that comes in from the open sea slows down over
// the sand, its crests draw together and turn parallel to the shore, break, and
// run up the beach as foam. All of it follows from the distance to the shore
// that the map stores, so the lines keep to every bay and spit.

/** Seconds from wave to wave; the short seas of the Gulf come in every 3 to 6. */
export const BEAT = 4.6;
/** Seconds a wave takes for the last `d` metres, over sand that falls by 1 in 30. */
export const travel = (d: number) => 3.5 * (Math.sqrt(d + 0.4) - 0.632);

export const surf = /* glsl */ `
/** Metres to the edge of the water where it is right now, below 0 on dry sand. */
float edge_ = 0.;
/** Foam from 0 to 1, how steeply the water rises towards the sea, wet sheen. */
float foam_ = 0., rise_ = 0., sheen_ = 0.;
/** Light and shade within the foam. */
float froth_ = 1.;
/** Size of one wave; no two are alike, nor is one the same all along. */
float sizeOf(float wave, vec4 along) {
  return (.4 + .6 * hash12(vec2(wave, 3.7))) * (.95 + .5 * sin(along.b * 9. + wave * 2.4));
}
/** Foam that covers this share of the water, as a net with holes. */
float netOf(float net, float share, float soft) { return smoothstep(1.02 - share - soft, 1.02 - share + soft, net) * min(share * 8., 1.); }
void surf(vec2 p, float shore, float beach, float open, float t, float px, vec4 near, vec4 fine) {
  // Stretches of 60 m each keep a little ahead of or behind their neighbours.
  vec4 along = noise4(p * .0165);
  float lag = along.a * 1.25 + near.g * .22 + (fine.b - .5) * .13, d = max(shore, 0.);
  float beat = t / ${BEAT} + lag, wave0 = floor(beat), f0 = beat - wave0, size0 = sizeOf(wave0, along);
  // Up the sand in a second and a half, slower on the way back.
  float run = smoothstep(0., .3, f0) * (1. - smoothstep(.32, 1., f0)) * (.9 + 2.7 * size0) * beach;
  edge_ = shore + run + (near.r - .5) * 1.1 * beach;
  float soft = max(px, .03);
  sheen_ = smoothstep(-2.6, 0., edge_) * smoothstep(.16, .36, f0) * (1. - .55 * f0);
  float net = texture2D(uWaves, p * .31 + vec2(t * .011, near.r * .4)).a * .6 + texture2D(uWaves, p.yx * .83 - vec2(near.b * .3, t * .017)).a * .4;
  froth_ = .62 + .55 * net + .25 * (fine.r - .5);
  float thread = .09 + .5 * smoothstep(.05, 1., px), close_ = smoothstep(2.6, .7, px);
  if (beach > .02 && d < 44.) {
    float ph = beat + 3.5 * (sqrt(d + .4) - .632) / ${BEAT}, wave = floor(ph), f = ph - wave, tail = 1. - f;
    float size = sizeOf(wave, along) * smoothstep(44., 17., d) * smoothstep(-.3, 1.8, shore);
    // Metres behind the front of this wave; the next one is long_ metres away.
    float long_ = ${BEAT} * sqrt(d + .4) / 1.75, back = f * long_;
    float breaks = 3.5 + 8.5 * size + (near.b - .5) * 5., broke = smoothstep(breaks + 1.3, breaks - 1.1, d);
    float steep = max(mix(1.25, .33, smoothstep(24., 8., d)), px * .9), up = exp(-back / steep);
    float lip = smoothstep(0., .07 + soft, back - (net - .4) * .3 * close_);
    rise_ = size * .4 * (up * lip / steep - (1. - up) * 1.6 / long_) * tail * close_ * beach;
    // A white roller in front, behind it a net that thins out and tears.
    float share = max(exp(-back / (.3 + 1.1 * size)) * 1.1, .62 * tail * tail * smoothstep(.1, .6, size));
    foam_ = broke * lip * mix(.16 * tail, netOf(net, share, thread), close_);
    // The crest whitens in places before all of it falls over.
    foam_ = max(foam_, smoothstep(breaks + 5., breaks, d) * lip * netOf(net, exp(-back * 2.4) * smoothstep(.45, .62, near.a), thread) * close_);
  }
  // The rim of the water: thick while it climbs, thin when it turns back.
  float climb = .3 + .75 * smoothstep(0., .07, f0) * (1. - smoothstep(.2, .85, f0));
  foam_ = max(foam_, smoothstep(-soft, soft, edge_) * netOf(net, climb * exp(-max(edge_, 0.) / (.25 + .8 * climb)), thread)) * beach;
  // Rocks, walls and jetties throw the waves back: slapping water, a white rim.
  float hit = pow(.5 + .5 * sin(t * 1.9 + along.a * 21. + near.r * 5.), 3.), wide = mix(.3, 2.4, open) * (.35 + .65 * hit);
  foam_ = max(foam_, (1. - beach) * step(0., shore) * netOf(net, exp(-d / wide) * mix(.3, .95, open) * (.45 + .55 * hit), thread) * close_);
}
`;
