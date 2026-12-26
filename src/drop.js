/* The robot comes out of the sky and lands in the street with a bang. After the last district it goes up again the same way.
   Only sums in here, no pictures: where the eye is at any moment, and how thick the clouds are around it. main.js draws it.
   FULL: the first landing on this device, from above the clouds. SHORT: every later one, out of the clouds and down. SETTLE: on one knee in the dust, then up. RISE: how long the way up takes. In seconds. */
export const FULL = 6.4, SHORT = 2.4, SETTLE = 1.45, RISE = 4.6, SPEED = 104;
export const ease = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k)); const hill = (v, a, b, c, d) => ease((v - a) / (b - a)) * (1 - ease((v - c) / (d - c)));
/* the way down. s: seconds until the feet touch the ground, below 0 after that. from: the eye when it stands in the street: y and z, and tip, how steeply it looks (below 0 is down).
   Up above the clouds it looks ahead, then down at the city, and ahead again as the ground comes. The view never tips so far that it shows the empty ground behind the robot */
export function fall(s, from) {
  if (s > 0) { const h = SPEED * s, near = ease(h / 150), up = ease((s - 3.3) / 1.6); return { y: from.y + h, z: from.z + 24 * s, /* the horizon stands in the upper half of the picture up there, however steeply this street is looked at */ tip: (from.tip - 0.82 * near) * (1 - up) - 0.13 * up, roll: 0.085 * Math.sin(s * 1.9 + 0.4) * ease(s / 1.3), shake: 0.16 + 0.26 * up, /* white for a moment only, while the clouds make way for the city */ cloud: hill(s, 1.95, 2.7, 3.05, 4) } }
  const t = -s, knee = t < 0.09 ? t / 0.09 : 1 - ease((t - 0.4) / (SETTLE - 0.45)); return { y: from.y - 3 * knee, z: from.z, tip: from.tip - 0.13 * knee, roll: 0, shake: 1.5 * Math.exp(-t * 4.2), cloud: 0 } }
/* the way up, t seconds after the trigger: the engines light, then it goes faster and faster. It keeps looking at what it leaves behind until the clouds come */
export function rise(t, from) { const u = Math.max(0, t - 0.75), h = 17 * u * u, near = ease(h / 120), up = ease((t - 3) / 1.5); return { y: from.y + h, z: from.z + 5 * u, tip: from.tip - 0.2 * near * (1 - up) + (-0.22 - from.tip) * up, roll: 0.05 * Math.sin(u * 1.7) * ease(u / 1.2), shake: 0.55 * ease(t / 0.5) * (1 - 0.6 * ease((t - 1.2) / 1.5)), cloud: ease((t - 3.35) / 0.95) } }
/* how far the haze lets the eye see at height h: near the ground as it is on this street (near, far), high up far enough to show the city below */
export const haze = (h, near = 60, far = 260) => { const k = ease((h - 14) / 90); return [near + (150 - near) * k, far + (590 - far) * k] };
/* the lines on the card are read at these moments, in seconds after the start of the long way down, and of the way up */
export const READ = { down: [0.6, 1.3, 2, 3, 3.9], up: [1, 1.5, 2, 2.6, 3.2] };
