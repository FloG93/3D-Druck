// The automatic material system of a filament printer (four spools, after the
// classic Bambu Lab AMS) as an isometric exploded figure, written to
// Anatomie-AMS/index.html. Own drawing from the published description, no
// artwork of the maker.
//
// Units: 1 world unit = 1 mm, as in the printer figure. The housing is
// 366 x 284 mm, the spools are 1 kg spools of 200 mm.
//
// What it shows: four spools lie loose on two rollers each. A feeder per slot
// pushes its filament under the spools to the hub at the back; the hub joins
// the four paths into one, its motor is the second drive, and a small wheel at
// its outlet counts the millimetres that leave. A PTFE tube takes the filament
// to the buffer on the printer and on to the tool head, where a knife cuts it
// before every change.
//
// The model behind the readout: the colour change runs as the AMS does it
// (cut, pull back, hub free, push the new one to the hub, feed, detected, purge,
// feed assist). The odometer is the position of the filament tip along the
// drawn tube, in mm. The spool's rest is turned into its winding diameter, and
// one turn of the spool is L = pi * d.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../.claude/skills/anatomy/kit/iso-kit.mjs";
import * as G from "../../../.claude/skills/anatomy/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../../.claude/skills/anatomy/kit/tube.mjs";
import * as A from "../../../.claude/skills/anatomy/kit/audit.mjs";
import * as F from "../../../.claude/skills/explosionsfigur/figur-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, "..", "..");
const OUT = join(OUT_DIR, "index.html");

const W = 900;
const H = 800;

// --- Dimensions (mm) ------------------------------------------------------
// The AMS stands with its front (feeders) toward +y, its back (hub, outlet)
// toward -y. The right side wall is cut down to a rim, the lid is folded up.
const HOUSE = { x: -183, y: -142, w: 366, d: 284, r: 8 };
const FOOT = 10;          // feet 0..10
const FL = 34;            // top of the floor; the base below holds the board
const WT = 252;           // top of the walls
const SIDE_RIM = 100;     // the right wall, cut down
const WALL = 6;
const BACK = { y0: -142, y1: -130 };
const NOTCH = { x: 14, z1: FL + 40 };  // the outlet passes the back wall here
const PART_X = [-90, 0, 90];           // partitions between the slots
const PART_Z = [FL + 16, 150];          // they end above the feed tubes
const PART_Y = [-90, 100];             // clear of the hub at the back
const SLOT_X = [-135, -45, 45, 135];    // slot centres
const SLOT_HALF = 42;                   // free width of a slot 84
// Spools: 1 kg, 200 mm flange, 66 mm wide, winding between core and full.
const SPOOL = { R: 100, half: 33, flange: 4, core: 42, full: 90 };
const ROLL = { y: 62, z: FL + 22, r: 9 };
const SPOOL_CZ = ROLL.z + Math.sqrt((SPOOL.R + ROLL.r) ** 2 - ROLL.y ** 2);
// What the RFID tags say is left on each spool, 0..1. The winding is drawn to it.
const REST = [0.92, 0.55, 0.3, 0.74];
const FULL_M = 330;       // 1 kg PLA at 1.75 mm is about 330 m
const windOf = (rest) => Math.sqrt(SPOOL.core ** 2 + rest * (SPOOL.full ** 2 - SPOOL.core ** 2));
// Feeders at the front of each slot.
const FEED = { y0: 104, y1: 140, z1: FL + 46, half: 26 };
const FEED_IN = { y: 112, z: FEED.z1 };          // the filament enters at the top
const TUBE_Z = FL + 8;                           // feed tubes run under the rollers
const TUBE_R = 2;                                // PTFE 4 x 2 mm
// Hub at the back, centre.
const HUB = { x: -36, y: -128, w: 72, d: 32, r: 4 };
const HUB_Z = [FL, FL + 40];
const HUB_IN = [-27, -9, 9, 27];
const OUT_Z = FL + 20;
// Desiccant trays behind the rear rollers of slots 2 and 3, beside the hub.
const DRY_Z = [FL, FL + 30];
// The lid, folded up on two hinges at the top of the back wall.
const LID = { x: -183, y: -150, w: 366, d: 8, r: 2 };
const LID_Z = [WT - 6, WT + 230];
// A cut-out of the printer's back panel with the buffer and the tool head.
const PANEL = { x: 236, y: -172, w: 300, d: 12, r: 2 };
const PANEL_Z = [0, 330];
const BUF = { x: 272, y: -160, w: 46, d: 36, r: 4 };
const BUF_Z = [140, 260];
const BUF_X = BUF.x + BUF.w / 2, BUF_PY = -142;     // ports on the buffer's axis
const RAIL = { x: 372, y: -160, w: 160, d: 16, r: 2 };
const RAIL_Z = [272, 288];
const HEAD = { x: 420, y: -150, w: 64, d: 56, r: 6 };
const HEAD_Z = [196, 272];
const HEAD_X = HEAD.x + HEAD.w / 2, HEAD_Y = HEAD.y + HEAD.d / 2;
const BOARD = { x: -120, y: -96, w: 210, d: 150, r: 3 };

const P = k.fitProjection(
  [...k.boxCorners(HOUSE, 0, WT), ...k.boxCorners(LID, LID_Z[0], LID_Z[1]),
    ...k.boxCorners(PANEL, PANEL_Z[0], PANEL_Z[1]), ...k.boxCorners(HEAD, HEAD_Z[0], HEAD_Z[1])],
  W, H, { pad: 30, azimuth: 38, elevation: 34 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const alongX = (x, y, z) => G.frameAlong([x, y, z], [1, 0, 0]);
const r1 = (v) => Math.round(v * 10) / 10;

// --- Assemblies -----------------------------------------------------------
// Eleven assemblies, twelve legend entries: the odometer is too small to fly
// alone and leaves with the hub, but keeps its own number. The housing stays.
const PIECE_OF = {
  gehaeuse: "gehaeuse", drucker: "gehaeuse", rollen: "rollen", spulen: "spulen", vorschub: "vorschub",
  rfid: "rfid", verteiler: "verteiler", wegzaehler: "verteiler", trocken: "trocken",
  platine: "platine", schlauch: "schlauch", puffer: "puffer", kopf: "kopf",
};
const NUM_PIECE = { wegzaehler: "verteiler" };
const labelOf = (group) => (group === "wegzaehler" ? "wegzaehler" : group === "drucker" ? "drucker" : PIECE_OF[group]);

// Taking apart, outside first: tube off, head and buffer off the printer,
// spools out, then what sits in the housing, the board last. Closing runs
// backwards, so the AMS is built from the housing outwards.
const STAGGER = ["schlauch", "kopf", "puffer", "spulen", "rfid", "trocken", "rollen", "vorschub", "verteiler", "platine"];
const SPRING = { stagger: 0.16, stiffness: 52, damping: 13.6, substeps: 4 };
const OUT_GAP = 300, IN_GAP = 950;
// +x goes right and toward the viewer, +y left and toward the viewer, +z up
// and toward the viewer. `--wege` prints every path.
const MOVE = {
  gehaeuse: [0, 0, 0],
  spulen: [0, 0, 330],
  rollen: [0, 250, 170],
  vorschub: [0, 270, -20],
  rfid: [0, 140, 230],
  verteiler: [400, 120, -20],
  trocken: [0, 160, 200],
  platine: [60, 330, -90],
  schlauch: [-60, 40, 280],
  puffer: [0, 190, 30],
  kopf: [40, 210, 80],
};

const R = A.recorder(P);
const rec = R.solid;
let GROUP = "gehaeuse";
function put(at3, svg, shapes = [], extra = {}) {
  const { bias = 0, group = GROUP, name = group, ...rest } = extra;
  const piece = PIECE_OF[group];
  R.put({ name: R.nameFor(name), piece, label: labelOf(group), move: MOVE[piece], at: at3, pos: at3, bias, svg, shapes, group, ...rest });
}
const skin = (name, pts3, r = 0.35) => rec(A.tube(pts3, r, { name, limp: true, bundle: "skin" }));
const box = (plan, z0, z1, name, { tone = "mid", steps = 3, bevel = 0.6, extra = "", bias = 0, className, ground } = {}) =>
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2],
    S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, className }) + extra,
    [rec(A.slab(plan, z0, z1 - z0, { name, ...(ground ? { ground: true } : {}) }, steps))], { name, bias });

// --- Housing: feet, base, floor, walls, lid ---------------------------------
function housing() {
  GROUP = "gehaeuse";
  for (const [x, y] of k.corners(HOUSE, 26)) {
    put([x, y, FOOT / 2], S(k.cylinder(x, y, 12, 0, FOOT, P, 24), { tone: "lo" }),
      [rec(A.cylinder(x, y, 12, 0, FOOT, { name: "stand.amsfuss" }))], { name: "stand.amsfuss" });
  }
  // The base is a hollow tray: bottom plate, four walls, the floor on top.
  // The control board sits inside it.
  const inner = k.insetPlan(HOUSE, WALL);
  box({ ...HOUSE }, FOOT, FOOT + 3, "gehaeuse.boden", { tone: "lo", steps: 8, bevel: 0 });
  const sides = [
    { x: HOUSE.x, y: HOUSE.y, w: HOUSE.w, d: WALL, r: 1 },
    { x: HOUSE.x, y: HOUSE.y + HOUSE.d - WALL, w: HOUSE.w, d: WALL, r: 1 },
    { x: HOUSE.x, y: HOUSE.y + WALL, w: WALL, d: HOUSE.d - 2 * WALL, r: 1 },
    { x: HOUSE.x + HOUSE.w - WALL, y: HOUSE.y + WALL, w: WALL, d: HOUSE.d - 2 * WALL, r: 1 },
  ];
  sides.forEach((plan, i) => box(plan, FOOT + 3, FL - 4, "gehaeuse.sockel", { tone: "mid", steps: 2, bevel: 0.4, bias: i === 1 || i === 3 ? 0.3 : 0 }));
  put([0, 0, FL - 2], `<path class="iso-halo" d="${k.haloOf(HOUSE, 0, FL, P)}"/>`
    + S(k.slabOf(HOUSE, FL - 4, 4, P, 8, 0.8), { tone: "mid" }),
    [rec(A.slab(HOUSE, FL - 4, 4, { name: "gehaeuse.flur" }, 8))], { name: "gehaeuse.flur" });
  void inner;

  // Back wall in three pieces around the outlet notch.
  const bl = { x: HOUSE.x, y: BACK.y0, w: HOUSE.w / 2 - NOTCH.x, d: BACK.y1 - BACK.y0, r: 1 };
  const br = { x: NOTCH.x, y: BACK.y0, w: HOUSE.w / 2 - NOTCH.x, d: BACK.y1 - BACK.y0, r: 1 };
  const bt = { x: -NOTCH.x, y: BACK.y0, w: 2 * NOTCH.x, d: BACK.y1 - BACK.y0, r: 0.5 };
  box(bl, FL, WT, "gehaeuse.rueckwand", { tone: "mid", steps: 2, bevel: 0 });
  box(br, FL, WT, "gehaeuse.rueckwand", { tone: "mid", steps: 2, bevel: 0 });
  box(bt, NOTCH.z1, WT, "gehaeuse.rueckwand", { tone: "mid", steps: 1, bevel: 0 });
  // Left wall full height, right wall cut down to a rim.
  const lw = { x: HOUSE.x, y: BACK.y1, w: WALL, d: HOUSE.y + HOUSE.d - BACK.y1, r: 1 };
  const rw = { x: HOUSE.x + HOUSE.w - WALL, y: BACK.y1, w: WALL, d: HOUSE.y + HOUSE.d - BACK.y1, r: 1 };
  box(lw, FL, WT, "gehaeuse.wand", { tone: "mid", steps: 2, bevel: 0 });
  box(rw, FL, SIDE_RIM, "gehaeuse.rand", { tone: "mid", steps: 2, bevel: 0.4, bias: 0.4,
    extra: Ln(k.sideSeam(rw, SIDE_RIM - 8, P, 2), { tone: "faint" }) });
  // Partitions between the slots. They stand on two posts each and end above
  // the feed tubes, so the tubes pass under them.
  PART_X.forEach((cx) => {
    for (const y of [PART_Y[0], PART_Y[1] - 10]) {
      box({ x: cx - 3, y, w: 6, d: 10, r: 1 }, FL, PART_Z[0], "gehaeuse.pfosten", { tone: "lo", steps: 1, bevel: 0 });
    }
    const plan = { x: cx - 3, y: PART_Y[0], w: 6, d: PART_Y[1] - PART_Y[0], r: 1 };
    box(plan, PART_Z[0], PART_Z[1], "gehaeuse.trennwand", { tone: "mid", steps: 2, bevel: 0.3,
      extra: Ln(k.sideSeam(plan, PART_Z[1] - 10, P, 2), { tone: "faint" }) });
  });
  // The folded-up lid, standing on the back wall's top edge behind it.
  const lidFace = (y) => [[LID.x + 10, y, LID_Z[0] + 10], [LID.x + LID.w - 10, y, LID_Z[0] + 10], [LID.x + LID.w - 10, y, LID_Z[1] - 10], [LID.x + 10, y, LID_Z[1] - 10]];
  put([0, LID.y + LID.d / 2, (LID_Z[0] + LID_Z[1]) / 2],
    S(k.slabOf(LID, LID_Z[0], LID_Z[1] - LID_Z[0], P, 2, 0.6), { tone: "mid", className: "ams-glass" })
    + Ln(k.pathOf(lidFace(LID.y + LID.d).map(at), true), { tone: "faint" }),
    [rec(A.slab(LID, LID_Z[0], LID_Z[1] - LID_Z[0], { name: "gehaeuse.deckel" }, 2))], { name: "gehaeuse.deckel", bias: -0.5 });
  // The printer's back panel, a cut-out: it carries buffer and tool head.
  GROUP = "drucker";
  put([PANEL.x + PANEL.w / 2, PANEL.y + PANEL.d / 2, PANEL_Z[1] / 2],
    S(k.slabOf(PANEL, PANEL_Z[0], PANEL_Z[1] - PANEL_Z[0], P, 2, 0.6), { tone: "lo" })
    + Ln(k.sideSeam(PANEL, PANEL_Z[1] - 14, P, 2), { tone: "faint" }),
    [rec(A.slab(PANEL, PANEL_Z[0], PANEL_Z[1] - PANEL_Z[0], { name: "stand.rueckwand" }, 2))], { name: "stand.rueckwand", bias: -1 });
  put([RAIL.x + RAIL.w / 2, RAIL.y + RAIL.d / 2, (RAIL_Z[0] + RAIL_Z[1]) / 2],
    S(k.slabOf(RAIL, RAIL_Z[0], RAIL_Z[1] - RAIL_Z[0], P, 2, 0.4), { tone: "mid" })
    + Ln(k.sideSeam(RAIL, RAIL_Z[1] - 5, P, 2), { tone: "faint" }),
    [rec(A.slab(RAIL, RAIL_Z[0], RAIL_Z[1] - RAIL_Z[0], { name: "drucker.schiene" }, 2))], { name: "drucker.schiene" });
}

// --- Rollers ----------------------------------------------------------------
// Two per slot, across the slot, from partition to partition. The front one
// is the driven sleeve that winds the spool back.
function rollers() {
  GROUP = "rollen";
  SLOT_X.forEach((sx) => {
    for (const y of [-ROLL.y, ROLL.y]) {
      const RF = alongX(sx - SLOT_HALF, y, ROLL.z);
      const driven = y > 0;
      put([sx, y, ROLL.z], S(G.disc(0, 2 * SLOT_HALF, ROLL.r, RF, P), { tone: driven ? "lo" : "mid" })
        + (driven ? Ln(G.ribsOf(RF, 0, 2 * SLOT_HALF, ROLL.r, 14, P), { tone: "faint" }) : ""),
        [rec(A.disc(RF, 0, 2 * SLOT_HALF, ROLL.r, { name: "rollen.rolle" }))], { name: "rollen.rolle", bias: 0.2 });
    }
  });
}

// --- Spools -----------------------------------------------------------------
// Flanges and winding are three bodies, so the strand can leave between the
// flanges. The winding carries the slot's colour; six holes in the near
// flange show the spool turning (the page swaps them).
const MARK_PHASES = 24;
const holesAt = (sx, phase) => {
  const SF = alongX(sx, 0, SPOOL_CZ);
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a0 = phase + (i / 6) * 2 * Math.PI;
    const c = G.pointOf(SF, SPOOL.half, 64, a0);
    const pts = [];
    for (let j = 0; j < 12; j++) {
      const t = (j / 12) * 2 * Math.PI;
      pts.push(at([c[0], c[1] + Math.cos(t) * 8, c[2] + Math.sin(t) * 8]));
    }
    d += k.pathOf(pts, true);
  }
  return d;
};
// The tangent point on the winding toward the feeder inlet, on the lower side.
function strandStart(rw) {
  const dy = FEED_IN.y, dz = FEED_IN.z - SPOOL_CZ, dist = Math.hypot(dy, dz);
  const a = Math.atan2(dz, dy) - Math.acos(rw / dist);
  return [Math.cos(a) * rw, SPOOL_CZ + Math.sin(a) * rw];
}
function spools() {
  GROUP = "spulen";
  SLOT_X.forEach((sx, i) => {
    const SF = alongX(sx, 0, SPOOL_CZ);
    const rw = windOf(REST[i]);
    const { half, flange, R: SR } = SPOOL;
    put([sx - half + flange / 2, 0, SPOOL_CZ], S(G.disc(-half, -half + flange, SR, SF, P), { tone: "hi" }),
      [rec(A.disc(SF, -half, -half + flange, SR, { name: "spulen.flansch" }))], { name: "spulen.flansch" });
    const wind = [-20, -8, 4, 16].map((s) => G.arcOf(SF, s, rw, P, { steps: 40 })).join("");
    put([sx, 0, SPOOL_CZ], S(G.disc(-half + flange, half - flange, rw, SF, P), { tone: "mid", className: "ams-c" + i, inner: Ln(wind, { tone: "faint" }) }),
      [rec(A.disc(SF, -half + flange, half - flange, rw, { name: "spulen.wicklung" }))], { name: "spulen.wicklung", bias: 0.1 });
    put([sx + half - flange / 2, 0, SPOOL_CZ], S(G.disc(half - flange, half, SR, SF, P), { tone: "hi" })
      + Ln(G.circleOf(SF, half, 28, P, 28), { tone: "lo" })
      + Ln(G.circleOf(SF, half, SR - 6, P, 56), { tone: "faint" })
      + `<path class="ams-holes" data-holes="${i}" d="${holesAt(sx, 0)}"/>`,
      [rec(A.disc(SF, half - flange, half, SR, { name: "spulen.flansch" }))], { name: "spulen.flansch", bias: 0.2 });
    // the strand from the winding down to the feeder's inlet
    const [y0, z0] = strandStart(rw);
    const pts = [[sx, y0, z0], [sx, FEED_IN.y, FEED_IN.z]];
    const piece = tubePieces(pts, 0.9, P, { maxLength: 400 })[0];
    put([sx, (y0 + FEED_IN.y) / 2, (z0 + FEED_IN.z) / 2], `<g class="ams-c${i}">${tubeSvg(piece, { tone: "lo" })}</g>`,
      [skin("spulen.strang", pts, 0.9)], { name: "spulen.strang", bias: 0.3 });
  });
}

// --- Feeders ----------------------------------------------------------------
function feeders() {
  GROUP = "vorschub";
  SLOT_X.forEach((sx, i) => {
    const plan = { x: sx - FEED.half, y: FEED.y0, w: 2 * FEED.half, d: FEED.y1 - FEED.y0, r: 4 };
    const fy = FEED.y1;
    box(plan, FL, FEED.z1, "vorschub.k" + (i + 1), { tone: "mid", steps: 3, bevel: 0.6, bias: 0.4,
      extra: Ln(k.sideSeam(plan, FEED.z1 - 8, P, 3), { tone: "faint" })
        // inlet on top, the sensor's window on the front
        + Ln(k.ring(sx, FEED_IN.y, 3.5, FEED.z1, P, 16), { tone: "lo" })
        + Dots([at([sx - 14, fy, FL + 30])], { size: 0.9, tone: "lo" }) });
    // the drive gear on the outside of the near face
    const WF = alongX(sx + FEED.half, 124, FL + 24);
    put([sx + FEED.half + 3, 124, FL + 24], S(G.disc(0, 5, 11, WF, P), { tone: "hi" })
      + Ln(G.ribsOf(WF, 0.5, 4.5, 11, 16, P, { seams: true }), { tone: "lo" })
      + Ln(G.circleOf(WF, 5, 3.5, P, 14), { tone: "lo" }),
      [rec(A.disc(WF, 0, 5, 11, { name: "vorschub.rad" }))], { name: "vorschub.rad", bias: 0.6 });
  });
}

// --- RFID readers ---------------------------------------------------------
// Two boards, one on each outer partition, each reading the tags of two slots.
function rfid() {
  GROUP = "rfid";
  for (const cx of [PART_X[0], PART_X[2]]) {
    const plan = { x: cx + 3, y: 58, w: 2, d: 40, r: 0.5 };
    box(plan, FL + 40, FL + 80, "rfid.platine", { tone: "lo", steps: 1, bevel: 0,
      extra: Ln(k.pathOf([[cx + 5, 64, FL + 46], [cx + 5, 92, FL + 46], [cx + 5, 92, FL + 74], [cx + 5, 64, FL + 74]].map(at), true), { tone: "faint" }) });
  }
}

// --- Hub with motor and odometer, feed tubes ------------------------------
function hub() {
  GROUP = "verteiler";
  box(HUB, HUB_Z[0], HUB_Z[1], "verteiler.koerper", { tone: "mid", steps: 3, bevel: 0.6,
    extra: Ln(k.sideSeam(HUB, HUB_Z[1] - 8, P, 3), { tone: "faint" })
      // four sensors over the four inlets
      + Dots(HUB_IN.map((x) => at([x, HUB.y + HUB.d - 8, HUB_Z[1]])), { size: 0.9, tone: "lo" }) });
  put([18, -112, HUB_Z[1] + 11], S(k.cylinder(18, -112, 12, HUB_Z[1], 22, P, 28, 0.6), { tone: "lo" })
    + Ln(k.sideArc(18, -112, 12, HUB_Z[1] + 16, P, 20), { tone: "faint" }),
    [rec(A.cylinder(18, -112, 12, HUB_Z[1], 22, { name: "verteiler.motor" }))], { name: "verteiler.motor", bias: 0.3 });
  // the odometer: a small wheel on top of the hub, at the outlet
  GROUP = "wegzaehler";
  const OF = alongX(-24, -116, HUB_Z[1] + 7);
  put([-21, -116, HUB_Z[1] + 7], S(G.disc(0, 6, 7, OF, P), { tone: "hi" })
    + Ln(G.spokesOf(OF, 6, 1.5, 6, 4, P), { tone: "lo" }),
    [rec(A.disc(OF, 0, 6, 7, { name: "wegzaehler.rad" }))], { name: "wegzaehler.rad", bias: 0.4 });
  // feed tubes from each feeder under the rollers to the hub's front face
  GROUP = "verteiler";
  SLOT_X.forEach((sx, i) => {
    const route = G.fillet([[sx, FEED.y0, TUBE_Z], [sx, -30, TUBE_Z], [HUB_IN[i], -70, TUBE_Z], [HUB_IN[i], HUB.y + HUB.d, TUBE_Z]], 24, 7, { P, tube: TUBE_R });
    const name = "verteiler.rohr" + (i + 1);
    tubePieces(route, TUBE_R, P, { maxLength: 24 }).forEach((piece) =>
      put(piece.mid, `<g class="ams-c${i} ams-tube">${tubeSvg(piece, { tone: "lo" })}</g>`,
        [rec(A.tube(piece.points, TUBE_R, { name, owner: name, limp: true, bundle: "rohr" }))], { name, bias: 0.1 }));
    R.route(name, route, TUBE_R, { piece: "verteiler", move: MOVE.verteiler, free: [true, false], touch: ["vorschub.k" + (i + 1), "verteiler.koerper"] });
  });
}

// --- Desiccant and humidity sensor -----------------------------------------
function desiccant() {
  GROUP = "trocken";
  for (const x of [-84, 40]) {
    const plan = { x, y: -126, w: 44, d: 44, r: 4 };
    box(plan, DRY_Z[0], DRY_Z[1], "trocken.fach", { tone: "lo", steps: 3, bevel: 0.5,
      extra: Ln(k.planOutline(k.insetPlan(plan, 6), DRY_Z[1], P, 3), { tone: "faint" }) });
  }
  const hs = { x: -9, y: BACK.y1, w: 18, d: 5, r: 1 };
  box(hs, 150, 168, "trocken.sensor", { tone: "hi", steps: 1, bevel: 0 });
}

// --- Control board in the base -------------------------------------------------
function board() {
  GROUP = "platine";
  box(BOARD, FOOT + 3, FOOT + 5, "platine.platte", { tone: "lo", steps: 2, bevel: 0,
    extra: Ln(k.planOutline(k.insetPlan(BOARD, 8), FOOT + 5, P, 2), { tone: "faint" }) });
  // a few chips on it
  [[-90, -60, 30, 24], [-40, -20, 40, 30], [20, -70, 26, 26], [40, 10, 34, 18]].forEach(([x, y, w, d]) =>
    box({ x, y, w, d, r: 1 }, FOOT + 5, FOOT + 9, "platine.chip", { tone: "mid", steps: 1, bevel: 0 }));
}

// --- Buffer -------------------------------------------------------------------
// A box on the printer's back panel with a window: the slider on its spring
// shows how much filament is stored.
const SLIDER = { x0: BUF.x + 9, x1: BUF.x + BUF.w - 9, z: 186, h: 14, travel: 46 };
// The spring between the window's top and the slider, in screen space, so the
// page can stretch it as the slider moves: top, bottom, one side step.
const SPRING_2D = (() => {
  const fy = BUF.y + BUF.d;
  return { top: at([BUF_X, fy, BUF_Z[1] - 18]), bot: at([BUF_X, fy, SLIDER.z + SLIDER.h]), side: (() => { const a = at([0, 0, 0]), b = at([7, 0, 0]); return [b[0] - a[0], b[1] - a[1]]; })() };
})();
// Also used by the page, so it reads only its arguments.
function springD(shift, S2 = SPRING_2D) {
  const [tx, ty] = S2.top, bx = S2.bot[0] + shift[0] * 1, by = S2.bot[1] + (shift[1] ?? 0);
  const n = 8, f = (v) => Math.round(v * 10) / 10;
  let d = "M" + f(tx) + " " + f(ty);
  for (let j = 1; j < n; j++) {
    const t = j / n, sgn = j % 2 ? 1 : -1;
    d += "L" + f(tx + (bx - tx) * t + S2.side[0] * sgn) + " " + f(ty + (by - ty) * t + S2.side[1] * sgn);
  }
  return d + "L" + f(bx) + " " + f(by);
}
function buffer() {
  GROUP = "puffer";
  const fy = BUF.y + BUF.d;
  const win = [[BUF.x + 7, fy, BUF_Z[0] + 18], [BUF.x + BUF.w - 7, fy, BUF_Z[0] + 18], [BUF.x + BUF.w - 7, fy, BUF_Z[1] - 18], [BUF.x + 7, fy, BUF_Z[1] - 18]];
  const slider = [[SLIDER.x0, fy, SLIDER.z], [SLIDER.x1, fy, SLIDER.z], [SLIDER.x1, fy, SLIDER.z + SLIDER.h], [SLIDER.x0, fy, SLIDER.z + SLIDER.h]];
  box(BUF, BUF_Z[0], BUF_Z[1], "puffer.gehaeuse", { tone: "mid", steps: 3, bevel: 0.6,
    extra: `<path class="ams-window" d="${k.pathOf(win.map(at), true)}"/>`
      // the spring from the window's top down onto the slider
      + Ln(springD([0, 0]), { tone: "mid" }).replace("<path ", "<path data-spring=\"\" ")
      + `<g data-slider=""><path class="ams-slider" d="${k.pathOf(slider.map(at), true)}"/>`
      + Ln(k.pathOf(slider.map(at), true), { tone: "lo" }) + "</g>" });
  for (const [z0, z1] of [[BUF_Z[1], BUF_Z[1] + 8], [BUF_Z[0] - 8, BUF_Z[0]]]) {
    put([BUF_X, BUF_PY, (z0 + z1) / 2], S(k.cylinder(BUF_X, BUF_PY, 5, z0, z1 - z0, P, 20), { tone: "hi" }),
      [rec(A.cylinder(BUF_X, BUF_PY, 5, z0, z1 - z0, { name: "puffer.anschluss" }))], { name: "puffer.anschluss", bias: 0.2 });
  }
}

// --- Tool head cut-out with knife and sensor ----------------------------------
const KNIFE = { x0: HEAD.x + HEAD.w, y: -132, z: 232 };
function toolhead() {
  GROUP = "kopf";
  box(HEAD, HEAD_Z[0], HEAD_Z[1], "kopf.koerper", { tone: "mid", steps: 4, bevel: 0.8,
    extra: Ln(k.sideSeam(HEAD, HEAD_Z[1] - 10, P, 4), { tone: "faint" })
      + Ln(k.ring(HEAD_X, HEAD_Y, 4, HEAD_Z[1], P, 16), { tone: "lo" })
      // the filament sensor's magnet on the front face
      + Dots([at([HEAD_X - 14, HEAD.y + HEAD.d, 250])], { size: 1.1, tone: "lo" }) });
  // the knife lever on the right face; the page pushes it in for a cut
  const lever = { x: KNIFE.x0, y: KNIFE.y, w: 10, d: 18, r: 2 };
  put([KNIFE.x0 + 5, KNIFE.y + 9, KNIFE.z + 12], `<g data-knife="">`
    + S(k.slabOf(lever, KNIFE.z, 24, P, 2, 0.4), { tone: "hi" })
    + S(k.slabOf({ x: KNIFE.x0 + 10, y: KNIFE.y + 3, w: 6, d: 12, r: 2 }, KNIFE.z + 8, 8, P, 2, 0.3), { tone: "lo" }) + "</g>",
    [rec(A.slab(lever, KNIFE.z, 24, { name: "kopf.messer" }, 2)),
      rec(A.slab({ x: KNIFE.x0 + 10, y: KNIFE.y + 3, w: 6, d: 12, r: 2 }, KNIFE.z + 8, 8, { name: "kopf.messer.knopf" }, 2))],
    { name: "kopf.messer", bias: 0.3 });
  // hotend and nozzle under the head, the purge drops below it
  put([HEAD_X, HEAD_Y, HEAD_Z[0] - 10], S(k.cylinder(HEAD_X, HEAD_Y, 9, HEAD_Z[0] - 20, 20, P, 24), { tone: "lo" }),
    [rec(A.cylinder(HEAD_X, HEAD_Y, 9, HEAD_Z[0] - 20, 20, { name: "kopf.hotend" }))], { name: "kopf.hotend" });
  const NF = G.frameAlong([HEAD_X, HEAD_Y, HEAD_Z[0] - 20], [0, 0, -1]);
  put([HEAD_X, HEAD_Y, HEAD_Z[0] - 25], S(G.solidOf([[0, 6], [8, 2], [10, 1]], NF, P), { tone: "hi" }),
    [rec(A.solid(NF, [[0, 6], [8, 2], [10, 1]], { name: "kopf.duese" }))], { name: "kopf.duese", bias: 0.2 });
  // the purged plastic, shown during the purge (it drops into a chute, not drawn)
  const PZ = HEAD_Z[0] - 52;
  put([HEAD_X, HEAD_Y, PZ + 3], `<g class="ams-purge" data-purge="" opacity="0">` + S(k.cylinder(HEAD_X, HEAD_Y, 8, PZ, 6, P, 20), { tone: "mid" }) + "</g>",
    [rec(A.cylinder(HEAD_X, HEAD_Y, 8, PZ, 6, { name: "kopf.spuelgut", ground: true }))], { name: "kopf.spuelgut" });
}

// --- PTFE tube: hub -> buffer -> tool head ---------------------------------
// Its pieces carry their position along the way (data-u, mm from the hub), so
// the page can colour the part of the tube the filament fills.
const OUT_ROUTE = G.fillet([[0, HUB.y, OUT_Z], [0, -160, OUT_Z], [206, -160, OUT_Z], [206, -160, 290], [BUF_X, BUF_PY, 296], [BUF_X, BUF_PY, BUF_Z[1] + 8]], 30, 8, { P, tube: TUBE_R });
const HEAD_ROUTE = G.fillet([[BUF_X, BUF_PY, BUF_Z[0] - 8], [BUF_X, BUF_PY, 112], [370, -116, 112], [370, -116, 304], [HEAD_X, HEAD_Y, 304], [HEAD_X, HEAD_Y, HEAD_Z[1]]], 28, 8, { P, tube: TUBE_R });
const OUT_LEN = G.pathLength(OUT_ROUTE), HEAD_LEN = G.pathLength(HEAD_ROUTE);
const PATH_LEN = OUT_LEN + 60 + HEAD_LEN;   // through the buffer about 60 mm more
function ptfe() {
  GROUP = "schlauch";
  [[OUT_ROUTE, 0, "schlauch.ams", ["verteiler.koerper", "puffer.anschluss"]],
    [HEAD_ROUTE, OUT_LEN + 60, "schlauch.kopf", ["puffer.anschluss#2", "kopf.koerper"]]].forEach(([route, u0, name, touch]) => {
    let u = u0;
    tubePieces(route, TUBE_R, P, { maxLength: 20 }).forEach((piece) => {
      const len = G.pathLength(piece.points);
      put(piece.mid, `<g class="ams-tube" data-u="${Math.round(u + len / 2)}">${tubeSvg(piece, { tone: "lo" })}</g>`,
        [rec(A.tube(piece.points, TUBE_R, { name, owner: name, limp: true, bundle: "ptfe" }))], { name, bias: 0.5 });
      u += len;
    });
    R.route(name, route, TUBE_R, { piece: "schlauch", move: MOVE.schlauch, free: [true, true], touch });
  });
}

// --- Composition ----------------------------------------------------------
housing();
rollers();
spools();
feeders();
rfid();
hub();
desiccant();
board();
buffer();
toolhead();
ptfe();

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);

const svg = k.figureSvg({
  width: W,
  height: H,
  label:
    "Ein Mehrfarbsystem mit vier Spulen neben einem Ausschnitt der Druckerrückwand. Der Deckel ist hochgeklappt, die rechte Seitenwand "
    + "bis auf einen Rand abgenommen. Jede Spule liegt auf zwei Rollen; vorn sitzt je eine Vorschubeinheit mit Zahnrad. Hinten führt ein "
    + "PTFE-Schlauch aus dem Gehäuse zum Puffer an der Rückwand und weiter zum Werkzeugkopf mit Schneidmesser. Der Schlauch färbt sich in "
    + "der Farbe des Filaments, das gerade darin steckt; im Ruhezustand wechselt die Figur reihum die Farbe.",
  body: [R.items.map((it) => `<g data-g="${it.group}" data-piece="${it.piece}">${it.svg}</g>`).join("")],
});

// --- Legend and explanations --------------------------------------------
const LEGEND = [
  ["gehaeuse", "01", "Gehäuse", "Ein geschlossener Kasten mit Deckel und umlaufender Dichtung, damit die Spulen trocken und staubfrei bleiben. Hier ist der Deckel hochgeklappt und die rechte Seitenwand bis auf einen Rand abgenommen."],
  ["rollen", "02", "Spulenaufnahme", "Jede Spule liegt lose auf zwei Rollen, ohne Achse; so passt jede Spulengröße. Die vordere, geriffelte Rolle wird beim Zurückziehen angetrieben und wickelt das Filament wieder auf."],
  ["spulen", "03", "Spulen", "Vier Spulen zu 1 kg, 1,75 mm. Wie viel noch darauf ist, schätzt das AMS aus der Länge je Umdrehung: L = π · d, mit d als aktuellem Wickeldurchmesser."],
  ["vorschub", "04", "Vorschubeinheiten", "Je Platz eine: ein Motor mit Zahnrädern. Ein Sensor am Einlauf merkt, wenn Filament eingeführt wird; dann zieht die Einheit es selbst ein und schiebt es bis zum Verteiler. Beim Entladen dreht sie über die Rolle die Spule zurück."],
  ["rfid", "05", "RFID-Leser", "Zwei Platinen an den Trennwänden lesen die Etiketten an den Flanken der Originalspulen: Material, Farbe, Durchmesser. Jede liest zwei Plätze. Andere Spulen trägt man von Hand ein."],
  ["verteiler", "06", "Verteiler", "Führt die vier Wege zu einem zusammen. Vier Sensoren sehen, welcher Weg belegt ist; sein Motor ist der zweite Antrieb, der das Filament bis zum Drucker schiebt und wieder zurückzieht."],
  ["wegzaehler", "07", "Wegzähler", "Ein kleines Messrad am Auslauf des Verteilers. Es merkt, ob Filament das AMS verlassen hat, und zählt die Millimeter – das ist die Zahl in der Anzeige."],
  ["trocken", "08", "Trockenmittel", "Zwei Fächer mit Trockenmittel binden die Feuchte im geschlossenen Gehäuse. Ein Feuchtesensor an der Rückwand meldet, wann es getauscht werden muss."],
  ["platine", "09", "Steuerplatine", "Liegt im hohlen Sockel. Sie liest alle Sensoren und regelt danach die Motoren; mit dem Drucker ist sie über ein Kabel verbunden (nicht gezeichnet)."],
  ["schlauch", "10", "PTFE-Schlauch", "Führt das Filament hinten aus dem AMS zum Puffer und weiter zum Werkzeugkopf. In der Figur färbt er sich so weit, wie das Filament gerade darin steckt."],
  ["puffer", "11", "Puffer", "Sitzt hinten am Drucker. Ein Schieber auf einer Feder speichert ein kurzes Stück Filament; aus seiner Stellung weiß das AMS, ob es schneller oder langsamer nachschieben muss."],
  ["kopf", "12", "Werkzeugkopf mit Messer", "Ein Ausschnitt des Druckkopfs. Vor jedem Wechsel drückt der Kopf den Hebel an und das Messer schneidet das Filament knapp über dem Extruder ab; ein Sensor meldet, wenn neues Filament ankommt."],
];
const LEGEND_OF = Object.fromEntries(LEGEND.map(([key], i) => [key, i]));

// --- The figure's own live code -----------------------------------------
const STEPS = [
  ["Schneiden", 1.2],
  ["Zurückziehen", 0],
  ["Verteiler frei", 0.8],
  ["Einschieben", 1.2],
  ["Fördern", 0],
  ["Erkannt", 0.8],
  ["Spülen", 2.0],
  ["Drucken", 6.0],
];
const SPEED = 320;   // mm/s of the filament tip in the figure; the real AMS is slower
const FIGUR_LIVE = `
const HOLES = ${JSON.stringify(SLOT_X.map((sx) => Array.from({ length: MARK_PHASES }, (_, j) => holesAt(sx, (j / MARK_PHASES) * (Math.PI / 3)))))};
const REST = ${JSON.stringify(REST)}, FULL_M = ${FULL_M}, CORE = ${SPOOL.core}, FULLR = ${SPOOL.full};
const STEPS = ${JSON.stringify(STEPS)};
const PATH_LEN = ${Math.round(PATH_LEN)}, SPEED = ${SPEED};
const KNIFE_IN = ${JSON.stringify((() => { const o = at([0, 0, 0]), q = at([-6, 0, 0]); return [r1(q[0] - o[0]), r1(q[1] - o[1])]; })())};
const SLIDE = ${JSON.stringify((() => { const o = at([0, 0, 0]), q = at([0, 0, SLIDER.travel]); return [r1(q[0] - o[0]), r1(q[1] - o[1])]; })())};
const SPOOLS2D = ${JSON.stringify(SLOT_X.map((sx) => at([sx, 0, SPOOL_CZ]).map(r1)))};
const tubes = [...svg.querySelectorAll("[data-u]")].map((el) => ({ el, u: +el.dataset.u }));
const holes = [...svg.querySelectorAll("[data-holes]")];
const knife = svg.querySelector("[data-knife]");
const slider = svg.querySelector("[data-slider]");
const spring = svg.querySelector("[data-spring]");
const SPRING_2D = ${JSON.stringify(SPRING_2D)};
const springD = ${springD.toString()};
const purge = svg.querySelector("[data-purge]");
const rest = REST.slice();
const turn = [0, 0, 0, 0];

let slot = 0, next = 1, step = 7, timer = 0, tip = PATH_LEN, buf = 0.5, running = true, idle = 0, want = -1;
const de = (v, n) => v.toFixed(n).replace(".", ",");
const windR = (r) => Math.sqrt(CORE * CORE + r * (FULLR * FULLR - CORE * CORE));
// One turn of the spool moves pi * d of filament.
function spin(i, mm) { turn[i] += mm / (2 * Math.PI * windR(rest[i])); }

function figStep(dt, calm) {
  if (!running || calm) return false;
  timer += dt;
  const [, hold] = STEPS[step];
  if (step === 1) {          // pull back: tip runs to the hub, old spool winds up
    const d = Math.min(tip, SPEED * dt);
    tip -= d; spin(slot, -d);
    if (tip <= 0) advance();
  } else if (step === 3) {   // new feeder pushes to the hub
    spin(next, SPEED * dt * 0.15);
    if (timer >= hold) { slot = next; tip = 0; advance(); }
  } else if (step === 4) {   // hub motor feeds to the head
    const d = Math.min(PATH_LEN - tip, SPEED * dt);
    tip += d; spin(slot, d);
    if (tip >= PATH_LEN) advance();
  } else if (step === 7) {   // printing: feed assist, the buffer breathes
    const use = 8 * dt;      // mm/s drawn by the extruder, sped up
    spin(slot, use);
    rest[slot] = Math.max(0, rest[slot] - use / (FULL_M * 1000));
    buf = 0.5 + 0.35 * Math.sin(timer * 2.2);
    if (timer >= hold || want >= 0) { next = want >= 0 ? want : (slot + 1) % 4; want = -1; if (next === slot) { timer = 0; } else advance(); }
  } else if (timer >= hold) advance();
  return true;
}
function advance() { step = (step + 1) % STEPS.length; timer = 0; }

function figDraw() {
  const c = String(slot);
  for (const t of tubes) {
    const on = t.u <= tip;
    const v = on ? c : "";
    if (t.el.dataset.c !== v) t.el.dataset.c = v;
  }
  holes.forEach((el, i) => {
    const f = ((turn[i] % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) / (Math.PI / 3);
    el.setAttribute("d", HOLES[i][Math.floor(f * HOLES[i].length) % HOLES[i].length]);
  });
  const cut = step === 0 ? Math.sin(Math.min(1, timer / STEPS[0][1]) * Math.PI) : 0;
  knife.setAttribute("transform", "translate(" + (KNIFE_IN[0] * cut).toFixed(2) + " " + (KNIFE_IN[1] * cut).toFixed(2) + ")");
  const s = (step === 7 ? buf : 0.5) - 0.5;
  slider.setAttribute("transform", "translate(" + (SLIDE[0] * s).toFixed(2) + " " + (SLIDE[1] * s).toFixed(2) + ")");
  spring.setAttribute("d", springD([SLIDE[0] * s, SLIDE[1] * s], SPRING_2D));
  purge.setAttribute("opacity", step === 6 ? Math.min(1, timer / 0.6).toFixed(2) : "0");
  const shownSlot = step <= 2 ? slot : (step === 3 ? next : slot);
  const left = rest[shownSlot];
  const text = "Platz " + (shownSlot + 1) + " \\u00b7 " + (step + 1) + "/8 " + STEPS[step][0] + " \\u00b7 " + Math.round(tip) + " mm \\u00b7 Rest " + Math.round(left * 100) + " %";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuetext", "Platz " + (shownSlot + 1) + ", Schritt " + (step + 1) + " von 8: " + STEPS[step][0]
    + ", Wegz\\u00e4hler " + Math.round(tip) + " mm, Rest " + Math.round(left * 100) + " Prozent, etwa " + Math.round(left * FULL_M) + " m");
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

// A click on a spool asks for that colour; the change starts after the current one.
function ask(i) {
  if (held()) return;
  want = i;
  running = true;
  clearTimeout(idle);
  run();
}
stage.addEventListener("click", (ev) => {
  if (held()) return;
  const box = svg.getBoundingClientRect();
  const vb = svg.getAttribute("viewBox").split(" ").map(Number);
  const x = vb[0] + (ev.clientX - box.left) / box.width * vb[2], y = vb[1] + (ev.clientY - box.top) / box.height * vb[3];
  let best = -1, dist = 1e9;
  SPOOLS2D.forEach(([sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); if (d < dist) { dist = d; best = i; } });
  if (dist < 110) ask(best);
});
stage.addEventListener("keydown", (ev) => {
  if (ev.key >= "1" && ev.key <= "4") { ask(+ev.key - 1); ev.preventDefault(); }
});
`;

const SPOOL_COLOURS = {
  dark: ["#5b8fd9", "#4fae74", "#c65f9f", "#d9d3c4"],
  light: ["#2f63b0", "#2c7f4d", "#a33a7a", "#f2eee4"],
};
const colourCss = Object.entries(SPOOL_COLOURS).map(([theme, cs]) => cs.map((c, i) => {
  const sel = theme === "light" ? `.iso[data-theme="light"] ` : "";
  return `${sel}.ams-c${i}>.iso-fill,${sel}.ams-c${i}>.iso-top,${sel}.ams-c${i} .tb-body,${sel}[data-c="${i}"] .tb-body{fill:${c}}`
    + `${sel}.ams-c${i}>.iso-shade{fill:color-mix(in srgb,${c} 72%,#000)}`;
}).join("\n")).join("\n");
const AMS_CSS = `
.ams-glass>.iso-fill,.ams-glass>.iso-shade,.ams-glass>.iso-top{fill-opacity:.28}
.ams-tube .tb-body{fill-opacity:.55}
.ams-tube[data-c] .tb-body{fill-opacity:1}
.ams-holes{fill:color-mix(in srgb,var(--anatomy-shade-0) 70%,#000);stroke:none}
.ams-window{fill:color-mix(in srgb,var(--anatomy-shade-0) 55%,#000);stroke:var(--anatomy-lo);stroke-width:var(--anatomy-weight)}
.ams-slider{fill:var(--anatomy-top);stroke:var(--anatomy-lo);stroke-width:var(--anatomy-weight)}
${colourCss}
`;
const page = F.pageOf({
  P, W, H, R,
  move: MOVE, order: STAGGER, spring: SPRING, outGap: OUT_GAP, inGap: IN_GAP,
  ground: "gehaeuse",
  legend: LEGEND, legendOf: LEGEND_OF, pieceOf: PIECE_OF, numPiece: NUM_PIECE,
  svg,
  live: FIGUR_LIVE,
  pageTitle: "Wie ein Mehrfarbsystem (AMS) arbeitet",
  fig: "Abb. 3",
  title: "AMS: vier Spulen, ein Schlauch",
  hint: "Klick auf eine Spule wechselt die Farbe",
  readout: `Platz 1 · 8/8 Drucken · ${Math.round(PATH_LEN)} mm · Rest ${Math.round(REST[0] * 100)} %`,
  keys: [
    { mark: "lit", label: "Der Schlauch zeigt die Farbe des Filaments, das gerade darin steckt" },
    { mark: "raised", label: "Bewegt: Filament, Spulen, Messer und Puffer-Schieber" },
    { mark: "dim", label: "Deckel hochgeklappt, rechte Seitenwand abgenommen; vom Drucker nur Rückwand, Schiene und Kopf" },
  ],
  caption:
    "Die Anzeige: aktiver Platz · Schritt des Farbwechsels · Wegzähler · Rest auf der Spule. "
    + "Ein Wechsel läuft in acht Schritten: Das Messer schneidet das Filament am Kopf ab, der Verteiler zieht es zurück und die "
    + "Vorschubeinheit wickelt es auf, bis der Verteiler frei ist. Dann schiebt die neue Vorschubeinheit ihr Filament bis zum Verteiler, "
    + "dessen Motor es zum Kopf fördert; der Wegzähler zählt die Millimeter. Ein Sensor im Kopf meldet die Ankunft, die Düse spült die "
    + "alte Farbe heraus, und beim Drucken regelt der Puffer das Tempo. Den Rest schätzt das AMS aus der Länge je Spulenumdrehung, L = π · d. "
    + "In der Figur läuft das Filament schneller als in echt.",
  stageLabel: "AMS: Tasten 1 bis 4 wählen die Spule für den nächsten Farbwechsel",
  css: F.LINK_CSS + AMS_CSS,
  more: F.linkHtml("../Anatomie/", "\u2190 Zum ganzen Drucker: Abb. 1", "Dort steht das AMS neben dem Drucker: "),
  intro: "Wähle einen Eintrag: die zugehörigen Teile bleiben sichtbar, der Rest tritt zurück. Im Ruhezustand wechselt das AMS reihum die Farbe; ein Klick auf eine Spule wählt die nächste.",
});
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, page);
console.log("wrote", OUT, "-", R.items.length, "Teile, Weg", Math.round(PATH_LEN), "mm");
F.reports(R);

if (process.argv.includes("--wege")) {
  const o = k.iso([0, 0, 0], P), d0 = k.depthOf([0, 0, 0], P);
  for (const [id, m] of Object.entries(MOVE)) {
    const q = k.iso(m, P);
    console.log(id.padEnd(11), "dx", Math.round(q[0] - o[0]).toString().padStart(5), "dy", Math.round(q[1] - o[1]).toString().padStart(5),
      " Tiefe", Math.round(k.depthOf(m, P) - d0).toString().padStart(5),
      id === "gehaeuse" || k.depthOf(m, P) - d0 > 20 ? "" : "  <-- kein Vortrieb zum Betrachter");
  }
}

const AUDIT_CROWD = [];
const AUDIT_ALLOW = [["spulen.strang*", "vorschub.k*"]];
F.apartReport(A, R, P, { crowd: AUDIT_CROWD, allow: AUDIT_ALLOW });
A.auditOrExit(R, P, { crowd: AUDIT_CROWD, allow: AUDIT_ALLOW });
