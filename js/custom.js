// Your own features go here, so the rest of the game can stay as it is.
//
// build() runs once, before the game opens. What it returns runs on every frame.
// Units are metres: x = east, z = south, y = up. toXZ(lat, lon) turns map coordinates into x and z.
//
// Handy pieces:
//   new Kit()     many boxes, posts and balls: kit.box(material, colour, width, height, depth, x, y, z, turn), then kit.done(scene)
//                 materials: white, stone, dark, alu, wood, matte, leaf, bulb (lights up at night), water
//   new Garden()  .palm(x, z)  .bush(x, y, z)  .bed(kit, x0, z0, x1, z1), then garden.done(scene)
//   fountain(scene, x, z, size)   paving(scene, [[x, z], …], colour)   lawn(scene, [[x, z], …])
//   board(scene, width, height, pixels, (c, w, h) => { … draw with canvas … }, x, y, z, turn)
//   addPost(x, z, radius)         makes something solid, so nobody walks through it
//   game.toast("Hello")           a short message
//   game.player                   null before the player enters; then .x .z .y .h (direction) .v (speed) .kind (vehicle or null)
//   game.spot(place)              the front door of a place: game.D.place.find((p) => p.n === "Library")
import { THREE, board, fitText } from "./kit.js";
import { toXZ, addPost, push, roadAt, buildingAt } from "./map.js";
import { Kit, Garden, fountain, paving, lawn } from "./buildings.js";

export async function build(game) {
  // Example: a welcome board beside the place where you start. Delete it, or change the words.
  const { scene, home, GAME } = game;
  // nothing (a tree, a lamp) may stand between you and the board
  const hidden = (p) => { for (let k = 0; k <= 1; k += .06) { const x = home.x - Math.sin(home.h) * 4.5, z = home.z + Math.cos(home.h) * 4.5; if (push({ x: x + (p.x - x) * k, z: z + (p.z - z) * k }, .9) > .01) return 1; } return 0; };
  const h = home.h, free = [4.2, -4.2, 3, -3, 2.2].map((s) => ({ x: home.x + Math.cos(h) * s + Math.sin(h) * 7, z: home.z + Math.sin(h) * s - Math.cos(h) * 7 })).filter((p) => !buildingAt(p.x, p.z) && !roadAt(p.x, p.z, 0, (e) => e.c < 8, 1.4)), side = free.find((p) => !hidden(p)) ?? free[0];
  if (side) {
    const kit = new Kit(), dx = Math.cos(h), dz = Math.sin(h);
    for (const s of [-1.3, 1.3]) { kit.cyl("alu", "#4b525c", .06, 2.3, side.x + dx * s, 1.15, side.z + dz * s); addPost(side.x + dx * s, side.z + dz * s, .12); }
    kit.box("dark", "#1d2735", 2.9, 1.1, .08, side.x, 1.75, side.z, -h); kit.done(scene);
    for (const [turn, out] of [[Math.PI - h, 1], [-h, -1]]) board(scene, 2.75, .95, 768, (c, w, h) => { c.fillStyle = "#12305c"; c.fillRect(0, 0, w, h); fitText(c, "WELCOME TO", w / 2, h * .28, h * .2, w * .8, "#ffd24a", 700, "center"); fitText(c, GAME.title.replace(/^Virtual /, ""), w / 2, h * .62, h * .34, w * .9, "#ffffff", 700, "center"); }, side.x + Math.sin(turn) * .06, 1.75, side.z + Math.cos(turn) * .06, turn, { glow: .9 });
  }

  // runs on every frame: dt = seconds since the last one, t = seconds since the start
  return (dt, t, me) => {};
}
