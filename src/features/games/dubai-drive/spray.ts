// Water in the air: threads that tear into drops as they rise and fall.

export const sprayShader = /* glsl */ `
/**
 * How much water there is, 0 to 1. at runs around the jet and up along it;
 * fallen is how many metres the water has come down, which tears it apart.
 */
float spray(vec2 at, float fallen) {
  float speed = 2.2 + sqrt(max(fallen, 0.)) * 1.6, tear = clamp(fallen * .22, 0., 1.);
  vec4 a = noise4(vec2(at.x * 9., at.y * 1.7 + uTime * speed)), b = noise4(vec2(at.x * 23. + 5., at.y * 5.3 + uTime * speed * 1.9));
  return smoothstep(.36 + .16 * tear, .62 + .1 * tear, a.r * .55 + b.g * .45);
}
`;
