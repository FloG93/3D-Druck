// The hotend of a filament printer as an isometric exploded figure: the second
// level of the printer tile ("Wie ein XY-Drucker arbeitet"), written to
// Anatomie/Hotend/index.html.
//
// The build is the common all-metal hotend after the V6 principle: a finned
// heatsink with a groove mount, a heatbreak with a thin neck, an aluminium
// heater block with a heater cartridge and a thermistor, a brass M6 nozzle,
// a push-fit collet holding the PTFE tube, and a 30 mm fan on a duct.
//
// Units: 1 world unit = 0.1 mm. The kit is tuned for about one unit per screen
// pixel (bevels, dots, hairlines); a hotend is 9 cm tall, so millimetres would
// draw every detail ten times too coarse. Every dimension below is written in
// tenths of a millimetre with the millimetre value in the comment.
//
// The model behind the readout: the filament is the piston. What goes in at
// the top as 1.75 mm filament comes out at the bottom as the same volume:
//   Q = pi * (1.75 / 2)^2 * v      [mm^3/s]
// Through a 0.4 mm nozzle and laid as a 0.45 x 0.2 mm line that sets the exit
// speed and the print speed, and melting PLA costs about 0.44 J per mm^3.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../.claude/skills/anatomy/kit/iso-kit.mjs";
import * as G from "../../../.claude/skills/anatomy/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../../.claude/skills/anatomy/kit/tube.mjs";
import * as A from "../../../.claude/skills/anatomy/kit/audit.mjs";
import * as F from "../../../.claude/skills/explosionsfigur/figur-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, "..", "..", "Hotend");
const OUT = join(OUT_DIR, "index.html");

const W = 900;
const H = 800;

// --- Dimensions (0.1 mm) -------------------------------------------------
// The axis of filament, heatbreak and nozzle is x = y = 0, z up.
const STRAND = [0, 40];            // the extruded strand under the nozzle, 0.4 mm
const NOZ = {
  land: [40, 44], landR: 5,        // tip land, 1.0 mm across
  cone: [44, 66], coneR: 32,       // cone up to the hex
  hex: [66, 96], hexAF: 70,        // hex 7 mm across flats, 3 mm high
  collar: [96, 101], threadR: 30,  // M6 collar in the 0.5 mm gap under the block
  thread: [101, 160],              // M6 thread inside the block (hidden at rest)
};
// The nozzle sits near the block's front end (+y), so it hangs in view under
// it; heater and thermistor are behind it toward -y.
const BLOCK = { x: -80, y: -165, w: 160, d: 210, r: 6 };   // 16 x 21 mm
const BLOCK_Z = [101, 216];                                 // 11.5 mm tall
const HEATER = { y: -110, z: 158, r: 30, face: 80, tip: 110, back: -90 };   // 6 x 20 mm
const THERM = { y: -55, z: 150, r: 15, face: 80, tip: 100, back: -60 };     // 3 mm cartridge
// Heatbreak: lower thread in the block, 2.1 mm of thin neck in view, upper
// thread in the heatsink.
const HB = { lo: 160, neck: [216, 237], neckR: 14, hi: 380, lowR: 30, upR: 35 };
// Heatsink: eleven fins of 1 mm with 1 mm between them, 22.3 mm across, then
// the groove mount: collar 16 mm, groove 12 mm x 6 mm, top collar 16 mm.
const SINK_Z0 = 237;
const FIN_R = 111.5, CORE_R = 45, FINS = 11;
const GROOVE = { lower: [457, 487], groove: [487, 547], upper: [547, 584], r: 80, gr: 60 };
const SINK_TOP = 584;
// Push-fit collet on top of the heatsink, its sleeve inside the bore.
const COLLET = { body: [584, 596], bodyR: 35, flange: [596, 612], flangeR: 50, sleeve: 530, sleeveR: 30 };
// PTFE tube 4 x 2 mm, down to the top of the heatbreak inside the heatsink.
const PTFE = { lo: 380, rest: 612, hi: 800, rOut: 20, rIn: 10 };
// Filament 1.75 mm. Solid down to 24 mm over the tip; below that it is melt.
const FIL = { r: 8.75, lo: 240, rest: 800, hi: 920 };
const MELT_TOP = 240;
// Fan duct and 30 x 30 x 10 mm fan behind the heatsink, centred on the fins.
const FAN_Z = [192, 492], FAN_C = 342;
const DUCT = { x: -200, y: -150, w: 88.4, d: 300, r: 6 };
const FAN = { x: -300, y: -150, w: 100, d: 300, r: 12 };

// Model numbers (mm, s).
const FIL_D = 1.75, NOZ_D = 0.4, LINE_W = 0.45, LINE_H = 0.2;
const J_PER_MM3 = 0.44;           // PLA: 1.24 g/cm^3 x (1.8 J/gK x 190 K + ~10 J/g)
const HEATER_W = 40;
const Q_MAX = 11;                 // mm^3/s, a usual figure for this class of hotend with PLA
const FEED0 = 3;                  // mm/s at rest

const P = k.fitProjection(
  [
    ...k.boxCorners(BLOCK, BLOCK_Z[0], BLOCK_Z[1]), ...k.boxCorners(FAN, FAN_Z[0], FAN_Z[1]),
    [FIN_R, 0, SINK_Z0], [-FIN_R, 0, SINK_Z0], [0, FIN_R, SINK_Z0], [0, -FIN_R, SINK_Z0],
    [FIN_R, 0, 447], [-FIN_R, 0, 447], [0, FIN_R, 447], [0, -FIN_R, 447],
    [0, 0, STRAND[0]], [0, 0, FIL.hi], [400, 140, 60], [400, 30, 40],
  ],
  W, H, { pad: 30, azimuth: 38, elevation: 34 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const upAt = (x, y, z = 0) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const alongX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const AX = upAt(0, 0);
const f1 = (v) => Math.round(v * 10) / 10;

// --- Assemblies -----------------------------------------------------------
// Ten assemblies, eleven legend entries: the melt is the lower end of the
// filament and leaves with it, but has its own number. The heatsink stays put:
// it is what the printhead holds the hotend by.
const PIECE_OF = {
  filament: "filament", schmelze: "filament", ptfe: "ptfe", kupplung: "kupplung",
  kuehler: "kuehler", luefter: "luefter", heatbreak: "heatbreak", block: "block",
  patrone: "patrone", thermistor: "thermistor", duese: "duese",
};
const NUM_PIECE = { schmelze: "filament" };
const labelOf = (group) => (group === "schmelze" ? "schmelze" : PIECE_OF[group]);

// Taking apart, outside first, the way it is done on the bench: filament out,
// tube and collet out, fan off, the two sensors out of the block, nozzle out,
// block off, heatbreak out of the heatsink. Closing runs backwards, so the
// hotend is built from the heatsink outwards and the filament goes in last.
const STAGGER = ["filament", "ptfe", "kupplung", "luefter", "thermistor", "patrone", "duese", "block", "heatbreak"];
const SPRING = { stagger: 0.16, stiffness: 52, damping: 13.6, substeps: 4 };
const OUT_GAP = 300, IN_GAP = 950;
// +x goes right and toward the viewer, +y left and toward the viewer, +z up
// and toward the viewer. Everything that leaves downward gets +x/+y as well,
// or it would sink behind its neighbour. `--wege` prints every path.
const MOVE = {
  kuehler: [0, 0, 0],
  filament: [470, 0, 500],
  ptfe: [0, 330, 520],
  kupplung: [0, 110, 360],
  luefter: [-40, 470, 120],
  thermistor: [520, 250, -330],
  patrone: [560, 110, -200],
  duese: [120, 330, -560],
  block: [250, 230, -360],
  heatbreak: [40, 190, -230],
};

// Parts whose rest view is only a stub of a longer body: the clip opens along
// the axis as the assembly leaves, so the whole part shows once it is out.
// lo/hi/r: [at rest, fully apart]. The clip moves with the assembly.
const SLEEVES = [];
function sleeve(id, piece, F0, lo, hi, r) {
  SLEEVES.push({ id, piece, F: F0, lo, hi, r });
  return `<clipPath id="${id}"><path data-sleeve="${id}" d="${hullClip(F0, lo[0], hi[0], r[0], P, k.iso)}"/></clipPath>`;
}
// The hull of a cylinder between s = lo and s = hi on frame F, in screen space.
// Also used by the page, so it takes iso and P as arguments.
function hullClip(F0, lo, hi, r, P0, isoOf) {
  const pts = [];
  for (const s of [lo, hi]) {
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * 2 * Math.PI, c = Math.cos(t) * r, n = Math.sin(t) * r;
      pts.push(isoOf([0, 1, 2].map((j) => F0.o[j] + F0.a[j] * s + F0.u[j] * c + F0.v[j] * n), P0));
    }
  }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const p of pts) { while (lower.length > 1 && cr(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length > 1 && cr(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const h = lower.slice(0, -1).concat(upper.slice(0, -1));
  return "M" + h.map((p) => (Math.round(p[0] * 10) / 10) + " " + (Math.round(p[1] * 10) / 10)).join("L") + "Z";
}
const clipped = (id, svg) => `<g clip-path="url(#${id})">${svg}</g>`;

const R = A.recorder(P);
const rec = R.solid;
let GROUP = "kuehler";
function put(at3, svg, shapes = [], extra = {}) {
  const { bias = 0, group = GROUP, name = group, ...rest } = extra;
  const piece = PIECE_OF[group];
  R.put({ name: R.nameFor(name), piece, label: labelOf(group), move: MOVE[piece], at: at3, pos: at3, bias, svg, shapes, group, ...rest });
}
const skin = (name, pts3, r = 0.35) => rec(A.tube(pts3, r, { name, limp: true, bundle: "skin" }));
const arcRing = (fr, s, r) => { const pts = []; for (let i = 0; i <= 28; i++) pts.push(G.pointOf(fr, s, r, (i / 28) * 2 * Math.PI)); return pts; };
const ring3 = (plan, z, steps = 8) => { const r = k.roundedPlan(plan, steps).map(([x, y]) => [x, y, z]); return [...r, r[0]]; };
const hexOf = (af) => Array.from({ length: 6 }, (_, i) => { const t = (i / 6) * 2 * Math.PI + Math.PI / 6; const r = af / 2 / Math.cos(Math.PI / 6); return [Math.cos(t) * r, Math.sin(t) * r]; });
// Thread flanks: rings close together along a turned surface, ending on the limb.
const threadLines = (fr, s0, s1, r, pitch) => { const out = []; for (let s = s0 + pitch / 2; s < s1; s += pitch) out.push(G.arcOf(fr, s, r, P)); return out.join(""); };

// --- Heatsink: fins, core, groove mount ----------------------------------
// Fins and core are separate discs stacked on the axis, so nothing wraps
// anything: each fin sits on the core segment under it.
function heatsink() {
  GROUP = "kuehler";
  for (let i = 0; i < FINS; i++) {
    const z0 = SINK_Z0 + 20 * i, z1 = z0 + 10;
    put([0, 0, (z0 + z1) / 2], S(G.disc(z0, z1, FIN_R, AX, P, { bevel: 0.4 }), { tone: "mid" }),
      // The lowest fin carries the hotend: the printhead holds the heatsink by
      // its groove (not drawn), so this whole assembly is the ground.
      [rec(A.disc(AX, z0, z1, FIN_R, { name: "kuehler.rippe", owner: "kuehler", ground: true }))], { name: "kuehler.rippe" });
    put([0, 0, z1 + 5], S(G.disc(z1, z1 + 10, CORE_R, AX, P, { rims: "none" }), { tone: "lo" }),
      [rec(A.disc(AX, z1, z1 + 10, CORE_R, { name: "kuehler.kern", owner: "kuehler", ground: true }))], { name: "kuehler.kern" });
  }
  const [l0, l1] = GROOVE.lower, [g0, g1] = GROOVE.groove, [u0, u1] = GROOVE.upper;
  put([0, 0, (l0 + l1) / 2], S(G.disc(l0, l1, GROOVE.r, AX, P, { bevel: 0.4 }), { tone: "mid" }),
    [rec(A.disc(AX, l0, l1, GROOVE.r, { name: "kuehler.bund", owner: "kuehler", ground: true }))], { name: "kuehler.bund" });
  put([0, 0, (g0 + g1) / 2], S(G.disc(g0, g1, GROOVE.gr, AX, P, { rims: "none" }), { tone: "lo" })
    + Ln(G.arcOf(AX, g0 + 8, GROOVE.gr, P), { tone: "faint" }),
    [rec(A.disc(AX, g0, g1, GROOVE.gr, { name: "kuehler.rille", owner: "kuehler", ground: true }))], { name: "kuehler.rille" });
  put([0, 0, (u0 + u1) / 2], S(G.disc(u0, u1, GROOVE.r, AX, P, { bevel: 0.5 }), { tone: "mid" })
    + Ln(G.arcOf(AX, u1 - 6, GROOVE.r, P), { tone: "faint" })
    + Ln(k.ring(0, 0, 60, u1, P, 48), { tone: "faint" })
    // the bore the collet sits in
    + Ln(k.ring(0, 0, COLLET.sleeveR, u1, P, 32), { tone: "lo" }),
    [rec(A.disc(AX, u0, u1, GROOVE.r, { name: "kuehler.kopf", owner: "kuehler", ground: true }))], { name: "kuehler.kopf" });
}

// --- Fan and duct ---------------------------------------------------------
// The fan sits behind the heatsink and blows through the fins toward the
// viewer. In front it would cover the heater block and the heatbreak's neck,
// the two parts the figure is about. Seen from here are its frame side and top
// with the two flanges of the frame.
function fan() {
  GROUP = "luefter";
  const OWN = "luefter";
  put([DUCT.x + DUCT.w / 2, 0, FAN_C],
    S(k.slabOf(DUCT, FAN_Z[0] + 20, FAN_Z[1] - FAN_Z[0] - 40, P, 6, 0.6), { tone: "lo" })
    + Ln(k.sideSeam(DUCT, FAN_Z[1] - 40, P, 6), { tone: "faint" }),
    [rec(A.slab(DUCT, FAN_Z[0] + 20, FAN_Z[1] - FAN_Z[0] - 40, { name: "luefter.kanal", owner: OWN }, 6))], { name: "luefter.kanal" });
  const y1 = FAN.y + FAN.d;
  const flanges = [FAN.x + 22, FAN.x + FAN.w - 22];
  put([FAN.x + FAN.w / 2, 0, FAN_C],
    S(k.slabOf(FAN, FAN_Z[0], FAN_Z[1] - FAN_Z[0], P, 8, 0.8), { tone: "mid" })
    // the two square flanges of the frame, on its side and over its top
    + Ln(flanges.map((x) => k.segment([x, y1, FAN_Z[0]], [x, y1, FAN_Z[1]], P)
      + k.lineOnTop([x, FAN.y], [x, y1], FAN_Z[1], P)).join(""), { tone: "faint" })
    // the hub's cable leaves through a notch in the frame
    + Ln(k.ring(FAN.x + FAN.w / 2, 0, 16, FAN_Z[1], P, 20), { tone: "lo" }),
    [rec(A.slab(FAN, FAN_Z[0], FAN_Z[1] - FAN_Z[0], { name: "luefter.rahmen", owner: OWN }, 8))], { name: "luefter.rahmen" });
}

// --- Heatbreak --------------------------------------------------------------
function heatbreak() {
  GROUP = "heatbreak";
  const prof = [[HB.lo, HB.lowR - 4], [HB.lo + 3, HB.lowR], [210, HB.lowR], [214, HB.neckR],
    [240, HB.neckR], [244, HB.upR], [HB.hi - 4, HB.upR], [HB.hi, HB.upR - 4]];
  const body = S(G.solidOf(prof, AX, P), { tone: "hi" })
    + Ln(threadLines(AX, HB.lo + 4, 208, HB.lowR, 10), { tone: "faint" })
    + Ln(threadLines(AX, 246, HB.hi - 6, HB.upR, 10), { tone: "faint" })
    // the 2 mm bore the filament runs through
    + Ln(k.ring(0, 0, 10, HB.hi, P, 24), { tone: "lo" });
  const [n0, n1] = HB.neck;
  put([0, 0, (n0 + n1) / 2],
    sleeve("clip-heatbreak", "heatbreak", AX, [n0, HB.lo - 1], [n1, HB.hi + 1], [HB.neckR + 0.6, HB.upR + 1])
    + clipped("clip-heatbreak", body),
    [rec(A.disc(AX, n0, n1, HB.neckR, { name: "heatbreak.hals" }))], { name: "heatbreak.hals" });
}

// --- Heater block, clamp screw, grub screw -------------------------------
function block() {
  GROUP = "block";
  const OWN = "block";
  const [z0, z1] = BLOCK_Z;
  put([0, BLOCK.y + BLOCK.d / 2, (z0 + z1) / 2],
    S(k.slabOf(BLOCK, z0, z1 - z0, P, 6, 0.8), { tone: "mid" })
    // the threaded hole the heatbreak sits in
    + Ln(k.ring(0, 0, HB.lowR, z1, P, 40), { tone: "lo" }),
    [rec(A.slab(BLOCK, z0, z1 - z0, { name: "block.koerper", owner: OWN }, 6))], { name: "block.koerper" });
  // clamp screw over the slit: an M3 socket head on the top face
  const cs = upAt(-40, -140);
  put([-40, -140, z1 + 13], S(G.disc(z1, z1 + 26, 26, cs, P, { bevel: 0.4 }), { tone: "hi" })
    + Ln(k.onTop(hexOf(26).map(([x, y]) => [-40 + x, -140 + y]), z1 + 26, P, true), { tone: "lo" }),
    [rec(A.disc(cs, z1, z1 + 26, 26, { name: "block.klemmschraube" }))], { name: "block.klemmschraube" });
  // grub screw over the thermistor bore, flush with the top face
  put([-30, THERM.y, z1], Ln(k.ring(-30, THERM.y, 15, z1, P, 24), { tone: "lo" })
    + Ln(k.onTop(hexOf(15).map(([x, y]) => [-30 + x, THERM.y + y]), z1, P, true), { tone: "faint" }),
    [skin("block.madenschraube", arcRing(upAt(-30, THERM.y), z1, 15))], { name: "block.madenschraube", bias: 0.3 });
}

// --- Heater cartridge and thermistor, each with its cable and connector --
// Each sticks out of the block's front face; the rest of its length is inside
// and shows once it is pulled out.
function cartridge(group, spec, tone, cableR, route, conn, names) {
  GROUP = group;
  const fr = alongX(0, spec.y, spec.z);
  const prof = [[spec.back, spec.r - 3], [spec.back + 3, spec.r], [spec.tip - 4, spec.r], [spec.tip, spec.r - 4]];
  put([(spec.face + spec.tip) / 2, spec.y, spec.z],
    sleeve("clip-" + group, group, fr, [spec.face, spec.back - 1], [spec.tip + 1, spec.tip + 1], [spec.r + 0.6, spec.r + 1])
    + clipped("clip-" + group, S(G.solidOf(prof, fr, P), { tone })
      + Ln(G.arcOf(fr, spec.tip - 10, spec.r, P), { tone: "faint" })),
    [rec(A.disc(fr, spec.face, spec.tip, spec.r, { name: names.body, owner: group }))], { name: names.body });
  // the cable, stiff in its glass-fibre sleeve, so it carries its connector
  const pts = G.fillet(route, 40, 7, { P, tube: cableR });
  tubePieces(pts, cableR, P, { maxLength: 30 }).forEach((piece) =>
    put(piece.mid, tubeSvg(piece, { tone: "lo" }),
      [rec(A.tube(piece.points, cableR, { name: names.cable, owner: names.cable, bundle: group }))], { bias: 0.6, name: names.cable }));
  R.route(names.cable, pts, cableR, { owner: names.cable, piece: group, move: MOVE[group], touch: [names.body, names.conn] });
  // connector shell on the far end, with the latch on its top
  const [cz0, cz1] = conn.z;
  put([conn.plan.x + conn.plan.w / 2, conn.plan.y + conn.plan.d / 2, (cz0 + cz1) / 2],
    S(k.slabOf(conn.plan, cz0, cz1 - cz0, P, 3, 0.5), { tone: "mid" })
    + Ln(k.sideSeam(conn.plan, cz1 - 8, P, 3), { tone: "faint" })
    + Ln(k.planOutline(k.insetPlan(conn.plan, 10), cz1, P, 3), { tone: "faint" }),
    [rec(A.slab(conn.plan, cz0, cz1 - cz0, { name: names.conn, owner: group }, 3))], { name: names.conn });
}

// --- Nozzle -------------------------------------------------------------
function nozzle() {
  GROUP = "duese";
  const [h0, h1] = NOZ.hex;
  put([0, 0, (NOZ.land[0] + NOZ.cone[1]) / 2],
    S(G.solidOf([[NOZ.land[0], NOZ.landR], [NOZ.land[1], NOZ.landR], [NOZ.cone[1], NOZ.coneR]], AX, P), { tone: "hi" }),
    [rec(A.solid(AX, [[NOZ.land[0], NOZ.landR], [NOZ.land[1], NOZ.landR], [NOZ.cone[1], NOZ.coneR]], { name: "duese.spitze", owner: "duese" }))],
    { name: "duese.spitze" });
  put([0, 0, (h0 + h1) / 2], S(G.prismOf(AX, hexOf(NOZ.hexAF), h0, h1, P), { tone: "hi" })
    + Ln(k.ring(0, 0, 22, h1, P, 32), { tone: "faint" }),
    [rec(A.prism(AX, hexOf(NOZ.hexAF), h0, h1, { name: "duese.sechskant", owner: "duese" }))], { name: "duese.sechskant" });
  const [c0, c1] = NOZ.collar;
  put([0, 0, (c0 + c1) / 2],
    sleeve("clip-duese", "duese", AX, [c0, c0], [c1, NOZ.thread[1] + 1], [NOZ.threadR + 0.6, NOZ.threadR + 1])
    + clipped("clip-duese", S(G.disc(c0, NOZ.thread[1], NOZ.threadR, AX, P), { tone: "hi" })
      + Ln(threadLines(AX, NOZ.thread[0] + 2, NOZ.thread[1] - 3, NOZ.threadR, 10), { tone: "faint" })
      + Ln(k.ring(0, 0, 10, NOZ.thread[1], P, 24), { tone: "lo" })),
    [rec(A.disc(AX, c0, c1, NOZ.threadR, { name: "duese.gewinde", owner: "duese" }))], { name: "duese.gewinde" });
}

// --- Collet and PTFE tube --------------------------------------------------
function collet() {
  GROUP = "kupplung";
  const [b0, b1] = COLLET.body, [f0, f1] = COLLET.flange;
  // The body with the collet's slotted sleeve under it: the sleeve is inside
  // the heatsink at rest and shows once the collet is pulled out.
  put([0, 0, (b0 + b1) / 2],
    sleeve("clip-spannzange", "kupplung", AX, [b0, COLLET.sleeve - 1], [b0, b0], [0, COLLET.sleeveR + 1])
    + clipped("clip-spannzange", S(G.disc(COLLET.sleeve, b0, COLLET.sleeveR, AX, P, { rims: "first" }), { tone: "mid" })
      + Ln(G.ribsOf(AX, COLLET.sleeve + 4, b0 - 4, COLLET.sleeveR, 6, P), { tone: "faint" }))
    + S(G.disc(b0, b1, COLLET.bodyR, AX, P), { tone: "mid" }),
    [rec(A.disc(AX, b0, b1, COLLET.bodyR, { name: "kupplung.koerper", owner: "kupplung" }))], { name: "kupplung.koerper" });
  put([0, 0, (f0 + f1) / 2], S(G.ringBand(f0, f1, PTFE.rOut, COLLET.flangeR, AX, P, { bevel: 0.5 }), { tone: "hi" })
    + Ln(G.arcOf(AX, f0 + 5, COLLET.flangeR, P), { tone: "faint" }),
    [rec(A.ring(AX, f0, f1, PTFE.rOut, COLLET.flangeR, { name: "kupplung.ring", owner: "kupplung" }))], { name: "kupplung.ring" });
}

function ptfe() {
  GROUP = "ptfe";
  const body = S(G.ringBand(PTFE.lo, PTFE.hi, PTFE.rIn, PTFE.rOut, AX, P), { tone: "hi" })
    + Ln(G.circleOf(AX, PTFE.hi, PTFE.rIn, P, 24), { tone: "lo" });
  put([0, 0, (PTFE.rest + PTFE.hi) / 2],
    sleeve("clip-ptfe", "ptfe", AX, [PTFE.rest, PTFE.lo - 1], [PTFE.hi + 1, PTFE.hi + 1], [PTFE.rOut + 0.6, PTFE.rOut + 1])
    + clipped("clip-ptfe", body),
    [rec(A.disc(AX, PTFE.rest, PTFE.hi, PTFE.rOut, { name: "ptfe.schlauch" }))], { name: "ptfe.schlauch" });
}

// --- Filament and melt ----------------------------------------------------
// Rings on the filament mark how far it has been pushed; the page moves them.
const MARK_GAP = 50, MARK_PHASES = 16;
function marksAt(offset) {
  const out = [];
  for (let z = FIL.lo + 10 + offset; z < FIL.hi - 4; z += MARK_GAP) out.push(G.arcOf(AX, z, FIL.r, P));
  return out.join("");
}
function filament() {
  GROUP = "filament";
  put([0, 0, (FIL.rest + FIL.hi) / 2],
    sleeve("clip-filament", "filament", AX, [FIL.rest, FIL.lo], [FIL.hi + 1, FIL.hi + 1], [FIL.r + 0.6, FIL.r + 1])
    + clipped("clip-filament", S(G.disc(FIL.lo, FIL.hi, FIL.r, AX, P, { bevel: 0.3 }), { tone: "lit" })
      + `<path data-marks="" class="iso-line" data-tone="mid" d="${marksAt(0)}"/>`),
    // the extruder above (not drawn) holds the filament
    [rec(A.disc(AX, FIL.rest, FIL.hi, FIL.r, { name: "filament.draht", ground: true }))], { name: "filament.draht" });
  // The melt: what is liquid in the block and the nozzle, down through the
  // 0.4 mm bore and out as the strand. Only the strand is in view at rest.
  GROUP = "schmelze";
  const prof = [[STRAND[0], 2], [46, 2], [70, 10], [MELT_TOP - 10, 10], [MELT_TOP, FIL.r]];
  put([0, 0, (STRAND[0] + STRAND[1]) / 2],
    sleeve("clip-schmelze", "filament", AX, [STRAND[0] - 1, STRAND[0] - 1], [STRAND[1], MELT_TOP], [2.6, 11])
    + clipped("clip-schmelze", S(G.solidOf(prof, AX, P), { tone: "hi" })),
    [rec(A.disc(AX, STRAND[0], STRAND[1], 2, { name: "schmelze.strang", owner: "schmelze" }))], { name: "schmelze.strang" });
}

// --- Composition ----------------------------------------------------------
heatsink();
fan();
heatbreak();
block();
cartridge("patrone", HEATER, "mid", 9,
  [[HEATER.tip, HEATER.y, HEATER.z], [200, HEATER.y, HEATER.z], [250, HEATER.y, 90], [330, HEATER.y, 90]],
  { plan: { x: 330, y: HEATER.y - 30, w: 64, d: 60, r: 4 }, z: [65, 115] },
  { body: "patrone.huelse", cable: "patrone.kabel", conn: "patrone.stecker" });
cartridge("thermistor", THERM, "hi", 6,
  [[THERM.tip, THERM.y, THERM.z], [190, THERM.y, THERM.z], [240, THERM.y, 60], [330, THERM.y, 60]],
  { plan: { x: 330, y: THERM.y - 22, w: 50, d: 44, r: 4 }, z: [40, 80] },
  { body: "thermistor.huelse", cable: "thermistor.kabel", conn: "thermistor.stecker" });
nozzle();
collet();
ptfe();
filament();

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const svg = k.figureSvg({
  width: W,
  height: H,
  label:
    "Ein Hotend eines Filamentdruckers, ohne Silikonsocke. Oben läuft das 1,75-mm-Filament aus einem PTFE-Schlauch, "
    + "der in einer Spannzange auf dem Kühlkörper steckt. Der Kühlkörper hat elf Rippen; rechts sitzt ein 30-mm-Lüfter auf "
    + "einem Luftkanal. Darunter trennt der dünne Hals des Heatbreaks den kalten vom heißen Teil. Im Aluminium-Heizblock "
    + "stecken von vorn die Heizpatrone und der Thermistor mit ihren Kabeln; unten ist die Messingdüse eingeschraubt, aus der "
    + "ein dünner Strang Schmelze kommt. Die Anzeige rechnet aus dem Vorschub des Filaments den Volumenstrom.",
  body: [R.items.map((it) => `<g data-g="${it.group}" data-piece="${it.piece}">${it.svg}</g>`).join("")],
});

// --- Legend and explanations --------------------------------------------
// The order follows the filament: in at the top, out at the nozzle.
const LEGEND = [
  ["filament", "01", "Filament", "1,75 mm Kunststoffdraht, hier PLA. Der Extruder darüber (nicht gezeichnet) schiebt ihn nach unten – das feste Filament ist zugleich der Kolben, der die Schmelze aus der Düse drückt."],
  ["ptfe", "02", "PTFE-Schlauch", "Ein Schlauch aus Teflon, 4 mm außen und 2 mm innen. Er reicht durch den Kühlkörper bis auf den Heatbreak, damit das Filament auf dem ganzen Weg geführt ist und sich nirgends stauchen kann."],
  ["kupplung", "03", "Spannzange", "Hält den Schlauch: ihre Zähne beißen ins PTFE, sobald es nach oben gezogen wird. Drückt man den Ring hinunter, gibt sie ihn frei."],
  ["kuehler", "04", "Kühlkörper", "Elf Aluminiumrippen geben die Wärme, die durch den Heatbreak nach oben kriecht, an die Luft ab. So bleibt das Filament hier fest. An der Rille oben hält der Druckkopf das ganze Hotend."],
  ["luefter", "05", "Lüfter", "Bläst ständig quer durch die Rippen, auch in Druckpausen. Fällt er aus, wird das Filament schon im Kühlkörper weich, quillt auf und klemmt fest – das nennt man Heat Creep."],
  ["heatbreak", "06", "Heatbreak", "Das Rohr zwischen heiß und kalt. Am Hals misst es außen nur 2,8 mm, die Wand ist Zehntelmillimeter dünn: wenig Querschnitt, wenig Wärmeleitung. Auf wenigen Millimetern fällt die Temperatur von rund 210 °C auf die des Kühlkörpers."],
  ["block", "07", "Heizblock", "Ein Aluminiumblock, 16 × 21 × 11,5 mm. Er speichert die Wärme der Patrone und gibt sie gleichmäßig an die Schmelzzone. Düse und Heatbreak stoßen in ihm gegeneinander, damit keine Schmelze ins Gewinde läuft."],
  ["patrone", "08", "Heizpatrone", "Ein Heizwiderstand in einer Stahlhülse, 6 × 20 mm, hier mit 40 W angenommen. Die Klemmschraube über dem Schlitz hält sie fest, damit die Wärme gut in den Block geht."],
  ["thermistor", "09", "Thermistor", "Ein Widerstand, der mit der Temperatur kleiner wird (NTC). Aus seinem Wert rechnet die Steuerung die Temperatur des Blocks und schaltet danach die Heizpatrone – das ist ein Regelkreis."],
  ["duese", "10", "Düse", "Messing, Gewinde M6, Schlüsselweite 7 mm. Innen verengt sich die 2-mm-Bohrung auf 0,4 mm. Die flache Spitze streicht die frische Bahn glatt."],
  ["schmelze", "11", "Schmelze", "Im Block und in der Düse ist das PLA flüssig, rund 210 °C. Weil oben festes Filament nachdrückt, kommt unten genau so viel Volumen heraus, wie oben hineingeht – nur durch ein 19-mal kleineres Loch."],
];
const LEGEND_OF = {
  filament: 0, ptfe: 1, kupplung: 2, kuehler: 3, luefter: 4, heatbreak: 5,
  block: 6, patrone: 7, thermistor: 8, duese: 9, schmelze: 10,
};

// --- The figure's own live code -----------------------------------------
// The feed rate is the one control. Every number in the readout comes from it
// and the three diameters: filament, nozzle bore, printed line.
const FIGUR_LIVE = `
const SLEEVES = ${JSON.stringify(SLEEVES)};
const hullClip = ${hullClip.toString()};
const MARKS = ${JSON.stringify(Array.from({ length: MARK_PHASES }, (_, i) => marksAt((i / MARK_PHASES) * MARK_GAP)))};
const MARK_GAP = ${MARK_GAP}, PER_MM = 10;
const FIL_D = ${FIL_D}, NOZ_D = ${NOZ_D}, LINE_W = ${LINE_W}, LINE_H = ${LINE_H};
const J_PER_MM3 = ${J_PER_MM3}, HEATER_W = ${HEATER_W}, Q_MAX = ${Q_MAX};
const marks = svg.querySelector("[data-marks]");
const clips = SLEEVES.map((s) => ({ s, el: svg.querySelector('[data-sleeve="' + s.id + '"]'), t: 0 }));

let feed = ${FEED0}, shown = ${FEED0}, push = 0, running = true, idle = 0;
const de = (v, n) => v.toFixed(n).replace(".", ",");
// Volume in = volume out: Q = A(filament) * v.
const flowOf = (v) => Math.PI * (FIL_D / 2) ** 2 * v;

function figDraw() {
  // the stubs open into whole parts as their assembly leaves
  for (const c of clips) {
    const p = spr[c.s.piece];
    const t = clamp(((p ? p.x : 0) - 0.25) / 0.6, 0, 1);
    if (Math.abs(t - c.t) < 1e-3) continue;
    c.t = t;
    const e = t * t * (3 - 2 * t);
    const mix = (a) => a[0] + (a[1] - a[0]) * e;
    c.el.setAttribute("d", hullClip(c.s.F, mix(c.s.lo), mix(c.s.hi), mix(c.s.r), P, iso));
  }
  marks.setAttribute("d", MARKS[Math.floor(((push % MARK_GAP) + MARK_GAP) % MARK_GAP / MARK_GAP * MARKS.length) % MARKS.length]);
  const v = Math.round(shown * 2) / 2;
  const q = flowOf(v);
  const out = q / (Math.PI * (NOZ_D / 2) ** 2);
  const line = q / (LINE_W * LINE_H);
  // Short enough for a phone: the caption says what each number is.
  const text = de(v, 1) + " mm/s \\u00b7 " + de(q, 1) + " mm\\u00b3/s \\u00b7 "
    + (q > Q_MAX ? "zu schnell" : "Bahn " + Math.round(line) + " mm/s \\u00b7 " + de(q * J_PER_MM3, 1) + " W");
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuetext", "Vorschub " + de(v, 1) + " mm/s, Volumenstrom " + de(q, 1) + " mm\\u00b3/s, Austritt aus der D\\u00fcse "
    + Math.round(out) + " mm/s, Druckgeschwindigkeit " + Math.round(line) + " mm/s" + (q > Q_MAX ? ", zu schnell" : ", Schmelzleistung " + de(q * J_PER_MM3, 1) + " W"));
}

function figStep(dt, calm) {
  const ease = calm ? 1 : 1 - Math.exp(-dt / 0.2);
  shown += (feed - shown) * ease;
  if (Math.abs(feed - shown) < 0.01) shown = feed;
  if (running && !calm) {
    // the filament moves at its true speed: 1 mm is 10 units
    push -= dt * shown * PER_MM;
  }
  return (running && !calm) || shown !== feed;
}

function figHold(on, picked) { running = !on && !picked; }
function figPause(seconds) {
  running = false;
  clearTimeout(idle);
  idle = setTimeout(() => {
    if (Object.values(spr).every((q) => q.x < 0.02 && q.target === 0)) running = true;
    run();
  }, seconds * 1000);
}

function pick(v) {
  if (held()) return;
  feed = clamp(Math.round(v * 2) / 2, 0.5, 8);
  running = true;
  clearTimeout(idle);
  run();
}
stage.addEventListener("pointermove", (ev) => {
  const box = svg.getBoundingClientRect();
  // higher on the drawing is faster, as if pushing harder from above
  pick(0.5 + (1 - (ev.clientY - box.top) / box.height) * 8.4 - 0.6);
});
stage.addEventListener("keydown", (ev) => {
  const map = { ArrowUp: 0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowLeft: -0.5 };
  if (ev.key === "Home") { pick(${FEED0}); ev.preventDefault(); return; }
  if (!(ev.key in map)) return;
  ev.preventDefault();
  pick(feed + map[ev.key]);
});
`;

const q0 = Math.PI * (FIL_D / 2) ** 2 * FEED0;
const de = (v, n) => v.toFixed(n).replace(".", ",");
const page = F.pageOf({
  P, W, H, R,
  move: MOVE, order: STAGGER, spring: SPRING, outGap: OUT_GAP, inGap: IN_GAP,
  ground: "kuehler",
  legend: LEGEND, legendOf: LEGEND_OF, pieceOf: PIECE_OF, numPiece: NUM_PIECE,
  svg,
  live: FIGUR_LIVE,
  pageTitle: "Wie ein Hotend arbeitet",
  fig: "Abb. 2",
  title: "Hotend: aus Draht wird Schmelze",
  hint: "Zeiger oben schiebt schneller",
  readout: `${de(FEED0, 1)} mm/s · ${de(q0, 1)} mm³/s · Bahn ${Math.round(q0 / (LINE_W * LINE_H))} mm/s · ${de(q0 * J_PER_MM3, 1)} W`,
  keys: [
    { mark: "lit", label: "Das Filament: fest bis in den Heatbreak, darunter flüssig" },
    { mark: "raised", label: "Bewegt: das Filament, in echter Geschwindigkeit" },
    { mark: "dim", label: "Ohne Silikonsocke; Extruder und Halter am Druckkopf sind nicht gezeichnet" },
  ],
  caption:
    "Die Anzeige: Vorschub des Filaments · Volumenstrom · Druckgeschwindigkeit · Heizleistung fürs Schmelzen. "
    + "Ein Hotend ist eine Kolbenpumpe: festes Filament schiebt flüssigen Kunststoff durch eine 0,4-mm-Düse. Was oben "
    + "hineingeht, kommt unten heraus: Q = π · (1,75 mm / 2)² · v. Bei 3 mm/s sind das 7,2 mm³/s – als Bahn von "
    + "0,45 × 0,2 mm reicht das für 80 mm/s. Das Schmelzen kostet dabei rund 0,44 J je mm³ PLA, also etwa 3 W; den Rest "
    + "der 40 W braucht der Block, um die Wärme zu ersetzen, die er an Luft und Kühlkörper verliert. Über etwa 11 mm³/s "
    + "schmilzt das Filament in diesem Hotend nicht mehr ganz durch (angenommen, die Angaben streuen).",
  stageLabel: "Hotend: Pfeiltasten ändern den Vorschub des Filaments",
  // One level up: back to the whole printer.
  css: F.LINK_CSS,
  more: F.linkHtml("../", "\u2190 Zurück zum ganzen Drucker: Abb. 1", "Eine Ebene höher: "),
  intro: "Wähle einen Eintrag: die zugehörigen Teile bleiben sichtbar, der Rest tritt zurück. Der Zeiger stellt den Vorschub des Filaments ein, die Anzeige rechnet daraus Volumenstrom, Druckgeschwindigkeit und Heizleistung.",
});
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, page);
console.log("wrote", OUT, "-", R.items.length, "Teile");
F.reports(R);

if (process.argv.includes("--modell")) {
  for (const v of [0.5, 1, 2, 3, 4, 5, 6, 8]) {
    const q = Math.PI * (FIL_D / 2) ** 2 * v;
    console.log("v", v.toFixed(1).padStart(4), "mm/s  Q", q.toFixed(2).padStart(6), "mm3/s  Duese",
      (q / (Math.PI * (NOZ_D / 2) ** 2)).toFixed(0).padStart(4), "mm/s  Bahn", (q / (LINE_W * LINE_H)).toFixed(0).padStart(4),
      "mm/s  Schmelzen", (q * J_PER_MM3).toFixed(1), "W", q > Q_MAX ? " zu schnell" : "");
  }
}

if (process.argv.includes("--wege")) {
  const o = k.iso([0, 0, 0], P), d0 = k.depthOf([0, 0, 0], P);
  for (const [id, m] of Object.entries(MOVE)) {
    const q = k.iso(m, P);
    console.log(id.padEnd(11), "dx", Math.round(q[0] - o[0]).toString().padStart(5), "dy", Math.round(q[1] - o[1]).toString().padStart(5),
      " Tiefe", Math.round(k.depthOf(m, P) - d0).toString().padStart(5),
      id === "kuehler" || k.depthOf(m, P) - d0 > 20 ? "" : "  <-- kein Vortrieb zum Betrachter");
  }
}

const AUDIT_CROWD = [];
const AUDIT_ALLOW = [["patrone.*", "patrone.*"], ["thermistor.*", "thermistor.*"]];
F.apartReport(A, R, P, { crowd: AUDIT_CROWD, allow: AUDIT_ALLOW });
A.auditOrExit(R, P, { crowd: AUDIT_CROWD, allow: AUDIT_ALLOW });
void f1; void at; void Dots; void ring3;
