// Which scenes get decor (props laid over the picture), and where. Scenes with no entry here offer
// no decor. This is configured by us; users only pick a decor type by name. It is separate from
// weather (sceneEffects.js) and layers over any weather.
//
// Decor only suits static scenes: positions are in 0-1 coordinates of the video frame, so they
// stay put only while the camera does.
//
// aspect   video aspect ratio, default 16/9
// offer    decor type ids (see decorTypes) this scene offers, in display order
// labels   per offered decor type id, the short name shown for this scene's set ("Holiday" rather than "Christmas" when the set has Hanukkah props)
// grade    { saturate, brightness, contrast, sepia, tint } (tint '#rrggbb': light colour multiplied over the prop) applied to every prop image of the scene (not the glows)
// items    per decor type, the props to draw:
//     id      label, also the React key
//     asset   id in decorAssets.js
//     at      [x, y] centre of the prop in frame coordinates
//     width   fraction of the frame width
//     rotate  degrees clockwise, default 0
//     skew    degrees the prop's horizontals slope (negative rises to the right), so it lies on a wall seen at an angle; default 0
//     flip    mirror horizontally, default false
//     squash  vertical scale (above 0) of the prop's own height, so a disc lies flat on a floor seen at a low angle, or a wrap stretches to fill an upright; default 1
//     grade   same keys as the scene grade, overriding it field by field for this prop
//     glow    0-1 strength of the prop's bulb glows, default 1
//     glowSize  bulb glow diameter as a fraction of the prop's width, overriding the asset's; bigger for small distant props
//     clip    [[x, y], ...] polygon in frame coordinates; the prop and its glows show only inside it
// pixieDust  per decor type id, { band: [top, bottom] }: a sparkle flies across the frame now and then, staying between those 0-1 heights; omit for none
import { getDecorAsset } from './decorAssets';

export const decorTypes = {
  christmasMagic: { label: 'Christmas Magic' },
  christmasMagic2: { label: 'Christmas Magic 2' },
  disneyChristmasMagic: { label: 'Disney Christmas Magic' },
  disneyChristmasMagic2: { label: 'Disney Christmas Magic 2' },
};

// Above the ottoman's top edge, with the hearth slab's left end cut out
const CHALET_NOOK = [[0.615, 0], [0.744, 0], [0.744, 0.752], [0.708, 0.752], [0.708, 0.776], [0.615, 0.776]];
const CHALET_LEFT_WINDOW = [[0.006, 0.477], [0.073, 0.477], [0.073, 0.743], [0.006, 0.743]];
// The three tall lower panes of the chalet's centre window, above the sofa back
const CHALET_LEFT_PANE = [[0.36, 0.407], [0.406, 0.407], [0.406, 0.664], [0.36, 0.664]];
const CHALET_CENTRE_PANE = [[0.434, 0.407], [0.535, 0.407], [0.535, 0.664], [0.434, 0.664]];
const CHALET_RIGHT_PANE = [[0.5635, 0.407], [0.6125, 0.407], [0.6125, 0.664], [0.5635, 0.664]];
// Props outside the glass sit in the dark snow, dimmer and greyer than the room
const CHALET_OUTSIDE_SHADE = { brightness: 0.55, saturate: 0.7, tint: '#c4d0ea' };
// Lights up the bare trunks behind each lower pane
const CHALET_TRUNK_LIGHTS = [
  { id: 'trunk-lights-left', asset: 'lightsStraight', at: [0.374, 0.525], width: 0.1, rotate: 90, glow: 0.6, clip: CHALET_LEFT_PANE, grade: CHALET_OUTSIDE_SHADE },
  { id: 'trunk-lights-centre', asset: 'lightsStraight', at: [0.465, 0.525], width: 0.1, rotate: 90, glow: 0.6, clip: CHALET_CENTRE_PANE, grade: CHALET_OUTSIDE_SHADE },
  { id: 'trunk-lights-right', asset: 'lightsStraight', at: [0.5775, 0.525], width: 0.1, rotate: 90, glow: 0.6, clip: CHALET_RIGHT_PANE, grade: CHALET_OUTSIDE_SHADE },
];
// Just above the mantel beam's top front edge, which rises to the right, so garlands sit on it and drape a little over the face
const CHALET_MANTEL_LINE = { from: [0.732, 0.514], to: [0.964, 0.476] };
// The chalet's corner tree stands behind the sofa back
const CHALET_CORNER_BEHIND_SOFA = [[-0.1, 0], [0.4, 0], [0.4, 0.7], [0.3, 0.711], [0.25, 0.744], [0.1625, 0.81], [0.06, 0.9], [-0.1, 0.89]];
// Front glass of the cabin, above the sill and left of the corner post, minus the stove
const CABIN_GLASS = [[0.345, 0], [0.925, 0], [0.925, 0.552], [0.84, 0.552], [0.84, 0.795], [0.345, 0.672]];
// Along the left window's sloped top rail, then down the corner post
const CABIN_WINDOW_LIGHTS = [
  { id: 'rail-lights-left', asset: 'lightsStraight', at: [0.1375, 0.1205], width: 0.115, skew: 13, glow: 0.6 },
  { id: 'rail-lights-right', asset: 'lightsStraight', at: [0.2525, 0.1685], width: 0.115, skew: 13, glow: 0.6 },
  { id: 'post-lights-top', asset: 'lightsStraight', at: [0.3255, 0.27], width: 0.09, rotate: 90, glow: 0.6 },
  { id: 'post-lights-mid', asset: 'lightsStraight', at: [0.3255, 0.43], width: 0.09, rotate: 90, glow: 0.6 },
  { id: 'post-lights-bottom', asset: 'lightsStraight', at: [0.3255, 0.59], width: 0.09, rotate: 90, glow: 0.6 },
];
// Standing on the front sill, bases a little forward of where it meets the glass
// The grade dims the flames with the wax, so each gets a flame-sized glow to read as lit
const CABIN_WINDOW_CANDLES = [
  { id: 'window-candle-left', asset: 'windowCandle', at: [0.5, 0.6784], width: 0.018, glowSize: 0.9 },
  { id: 'window-candle-mid', asset: 'windowCandle', at: [0.63, 0.7114], width: 0.018, glowSize: 0.9 },
  { id: 'window-candle-right', asset: 'windowCandle', at: [0.76, 0.7434], width: 0.018, glowSize: 0.9 },
];
// Back glass of the Jazz cabin above the sofa back
const JAZZ_BACK_GLASS = [[0.52, 0], [1, 0], [1, 0.495], [0.52, 0.495]];
// Left glass between the corner posts, below the beam garland
const JAZZ_LEFT_GLASS = [[0.392, 0.255], [0.474, 0.255], [0.474, 0.62], [0.392, 0.62]];
// The near floor in front of the Jazz table sits in the table's shadow
const JAZZ_NEAR_FLOOR_SHADE = { brightness: 0.44 };
// The Snowy tree's gifts sit on the shadowed floor left of the hearth
const SNOWY_TREE_FLOOR_SHADE = { brightness: 0.32 };
// Far-left glass between the corner post and the flue, minus the fire hood
// Everything above and left of the near sofa's knit throw and pillows at the bottom right
const JAZZ2_BEHIND_NEAR_SOFA = [
  [0.5, 0], [1, 0], [1, 0.66], [0.964, 0.685], [0.925, 0.725], [0.869, 0.78], [0.8125, 0.85], [0.7956, 0.93], [0.79, 1], [0.5, 1],
];
// The hearth lip's left end minus the three floor candles in front of it
const JAZZ_HEARTH_LIP_BEHIND_CANDLES = [
  [0, 0.6], [0.2, 0.6], [0.2, 0.8], [0.1005, 0.8], [0.1005, 0.7649], [0.098, 0.7613], [0.08875, 0.7596],
  [0.0875, 0.7467], [0.0855, 0.7378], [0.08325, 0.7467], [0.0825, 0.7596], [0.0745, 0.7613], [0.072, 0.7649],
  [0.072, 0.8], [0.0625, 0.8], [0.0625, 0.7689], [0.06, 0.7649], [0.05375, 0.7631], [0.0525, 0.7489],
  [0.05025, 0.74], [0.048, 0.7489], [0.047, 0.7631], [0.03375, 0.764], [0.0305, 0.7676], [0.03, 0.7689],
  [0.03, 0.8], [0.0138, 0.8], [0.0138, 0.765], [0, 0.765],
];
// Everything but the fire's flue, cut out as a slit down to the hood
const JAZZ_ALL_BUT_FLUE = [[0, 0], [0.2455, 0], [0.2455, 0.41], [0.3165, 0.41], [0.3165, 0], [1, 0], [1, 1], [0, 1]];
const JAZZ_FAR_LEFT_GLASS = [[0.05, 0.255], [0.247, 0.255], [0.247, 0.41], [0.194, 0.41], [0.194, 0.65], [0.05, 0.65]];
// Lower glass of the big window under the sloped beam, minus the mullion (a slit), the lamp and the armchair back
const SNOWY_WINDOW = [[0.715, 0.226], [0.817, 0.19], [0.817, 0.515], [0.839, 0.515], [0.839, 0.183], [1, 0.126], [1, 0.42], [0.93, 0.42], [0.93, 0.52], [0.817, 0.52], [0.817, 0.59], [0.715, 0.59]];
// The sofa blanket is in front of the rug
const SNOWY_RUG = [[0.3, 0.7], [0.55, 0.7], [0.55, 0.905], [0.3, 0.905]];
// Everything except each hearth lantern's cap and body, which stand in front of the mantel
const SNOWY_LEFT_LANTERN = [[0.34, 0.4], [0.44, 0.4], [0.44, 0.6], [0.411, 0.6], [0.411, 0.557], [0.398, 0.528], [0.397, 0.515], [0.383, 0.515], [0.381, 0.528], [0.369, 0.557], [0.369, 0.6], [0.34, 0.6]];
const SNOWY_RIGHT_LANTERN = [[0.59, 0.4], [0.69, 0.4], [0.69, 0.6], [0.667, 0.6], [0.667, 0.55], [0.661, 0.533], [0.657, 0.507], [0.651, 0.507], [0.647, 0.533], [0.634, 0.55], [0.634, 0.6], [0.59, 0.6]];
// Everything except the near sofa arm, traced along its silhouette
// Outline of the clump of pines below the S-curved river wall, stopping at the stone pillar in front of it
const VELARIS_RIVER_PINES = [
  [0.3675, 0.88], [0.3538, 0.831], [0.355, 0.8066], [0.3675, 0.791], [0.3825, 0.7866], [0.3938, 0.7813], [0.405, 0.7902],
  [0.4113, 0.7689], [0.42, 0.751], [0.4288, 0.7355], [0.4338, 0.7289], [0.44, 0.74], [0.4463, 0.7333], [0.4538, 0.7155],
  [0.4625, 0.7289], [0.4725, 0.7466], [0.4825, 0.7689], [0.485, 0.7866], [0.475, 0.8], [0.46, 0.8044], [0.4588, 0.8666],
  [0.41, 0.8666], [0.41, 0.88],
];
// Every bare pine in the Velaris town, far to near; slim ones take the narrow wrap, bushy ones the wide, a clump the speckle
const VELARIS_PINES = [
  { id: 'pine-left-bank', shape: 'narrow', at: [0.209, 0.63], width: 0.022 },
  { id: 'pine-mid-far', shape: 'narrow', at: [0.58, 0.566], width: 0.027 },
  { id: 'pine-rail-mid', shape: 'wide', at: [0.7, 0.574], width: 0.032 },
  // Leans right at the top, and far enough away to want smaller bulbs
  { id: 'pine-bridge', shape: 'narrow', at: [0.446, 0.59], width: 0.038, rotate: 4.5, glowSize: 0.1 },
  { id: 'pine-door', shape: 'narrow', at: [0.7875, 0.537], width: 0.06 },
  { id: 'pine-under-terrace', shape: 'narrow', at: [0.56, 0.765], width: 0.024 },
  // Speckled through the clump of pines below the river wall, which a single cone wrap can't follow
  { id: 'pines-river-wall', shape: 'clump', at: [0.42, 0.798], width: 0.131, glowSize: 0.055, glow: 0.8, clip: VELARIS_RIVER_PINES },
  { id: 'pine-by-steps', shape: 'narrow', at: [0.714, 0.91], width: 0.06 },
];
// The pines are small in frame, so bulbs are drawn about twice the usual size to read as lights
const velarisPineLights = (wraps) => VELARIS_PINES.map(({ shape, ...pine }) => ({ glowSize: 0.15, ...pine, asset: wraps[shape] }));
// Six straight strands on the dark timber of the library's pointed window arch, chord by chord
const VELARIS_ARCH_LIGHTS = [
  { id: 'arch-lights-1', asset: 'lightsLineWarm', at: [0.169, 0.2045], width: 0.071, rotate: -80, glow: 0.8 },
  { id: 'arch-lights-2', asset: 'lightsLineWarm', at: [0.195, 0.1045], width: 0.058, rotate: -46.5, glow: 0.8 },
  { id: 'arch-lights-3', asset: 'lightsLineWarm', at: [0.2625, 0.0515], width: 0.097, rotate: -10.4, glow: 0.8 },
  { id: 'arch-lights-4', asset: 'lightsLineWarm', at: [0.355, 0.049], width: 0.091, rotate: 9.2, glow: 0.8 },
  { id: 'arch-lights-5', asset: 'lightsLineWarm', at: [0.42, 0.102], width: 0.06, rotate: 48.4, glow: 0.8 },
  { id: 'arch-lights-6', asset: 'lightsLineWarm', at: [0.45, 0.2045], width: 0.073, rotate: 74, glow: 0.8 },
];
// Above both sofas and the floor gap between them: the far sofa's blanketed back and left arm, then the left sofa's
// back, arm and pillow, all of which stand in front of a tree placed against the big window
const VELARIS_BEHIND_SOFAS = [
  [0.1, 0], [0.5, 0], [0.5, 0.6822], [0.425, 0.6822], [0.41, 0.6857], [0.4, 0.6822], [0.385, 0.6742], [0.3675, 0.6768],
  [0.3613, 0.68], [0.355, 0.7044], [0.3513, 0.7088], [0.3513, 0.8], [0.27, 0.8], [0.27, 0.746], [0.265, 0.732],
  [0.24, 0.723], [0.22, 0.714], [0.2175, 0.697], [0.195, 0.664], [0.175, 0.666], [0.1675, 0.683], [0.14, 0.682], [0.1, 0.688],
];
// Outline of the painted garland along the mantel shelf, with its drop round the centre ornament
const NIGHT_COURT_GARLAND = [
  [0.1333, 0.344], [0.158, 0.332], [0.185, 0.348], [0.221, 0.348], [0.2615, 0.356], [0.302, 0.36], [0.329, 0.364], [0.3605, 0.372],
  [0.3605, 0.388], [0.32, 0.392], [0.284, 0.392], [0.257, 0.4], [0.248, 0.432], [0.2323, 0.432], [0.2255, 0.4], [0.194, 0.388],
  [0.1625, 0.38], [0.1355, 0.368],
];
// Speckled through the painted garland rather than doubling it with a garland prop; two offset scatters for density
const nightCourtMantelLights = (asset) => [
  { id: 'mantel-lights-a', asset, at: [0.247, 0.382], width: 0.24, glow: 0.8, clip: NIGHT_COURT_GARLAND },
  { id: 'mantel-lights-b', asset, at: [0.254, 0.395], width: 0.24, glow: 0.8, clip: NIGHT_COURT_GARLAND },
];
// The corner between sideboard and window, cutting out the sideboard and its lantern, the sofa arm and the chair back
const NIGHT_COURT_CORNER = [
  [0.44, 0.3], [0.6, 0.3], [0.6, 0.502], [0.548, 0.502], [0.548, 0.5875], [0.5338, 0.59], [0.5173, 0.594],
  [0.5103, 0.617], [0.5103, 0.7], [0.4904, 0.7], [0.4904, 0.544], [0.4927, 0.544], [0.4927, 0.4646],
  [0.4787, 0.4646], [0.4787, 0.544], [0.44, 0.544],
];
// The three snowy firs seen through the Victorian library's windows; bulbs grow with nearness
const victorianWindowTreeLights = (asset) => [
  {
    id: 'window-tree-far', asset, at: [0.5995, 0.545], width: 0.038, glowSize: 0.16,
    clip: [[0.584, 0.44], [0.617, 0.44], [0.617, 0.64], [0.584, 0.64]],
  },
  // The window pillar hides this fir's right edge
  {
    id: 'window-tree-mid', asset, at: [0.729, 0.5], width: 0.054, glowSize: 0.14,
    clip: [[0.7055, 0.39], [0.7425, 0.39], [0.7425, 0.62], [0.7055, 0.62]],
  },
  // Glass only: slits cut out the two mullions, and the corner cut skips the sill candle
  {
    id: 'window-tree-near', asset, at: [0.833, 0.455], width: 0.092, glowSize: 0.1,
    clip: [
      [0.793, 0.29], [0.8225, 0.29], [0.8225, 0.65], [0.828, 0.65], [0.828, 0.29],
      [0.8452, 0.29], [0.8452, 0.65], [0.849, 0.65], [0.849, 0.29], [0.88, 0.29],
      [0.88, 0.55], [0.868, 0.55], [0.868, 0.655], [0.793, 0.655],
    ],
  },
];
// The lightsStraight image ends in a curl over its last 6%, which is clipped off so strands join seamlessly
const STRAND_VISIBLE = 0.94;
// Straight strips (light strands, garlands) laid end to end along a line in a 16:9 frame, reading as one unbroken run
const stripRun = ({ id, asset, visible, from: [x0, y0], to: [x1, y1], count, glow, grade }) => {
  const step = (x1 - x0) / count;
  const width = step / visible;
  const slope = (y1 - y0) / (x1 - x0);
  const skew = (Math.atan((slope * 9) / 16) * 180) / Math.PI;
  return Array.from({ length: count }, (_, index) => {
    const left = x0 + step * index;
    const x = left + width / 2;
    const y = y0 + slope * (x - x0);
    return {
      id: `${id}-${index + 1}`, asset, at: [x, y], width, skew, glow, grade,
      clip: [[left - width / 2, y - width], [left + step, y - width], [left + step, y + width], [left - width / 2, y + width]],
    };
  });
};
const lightsRun = (options) => stripRun({ asset: 'lightsStraight', visible: STRAND_VISIBLE, ...options });
// Outline of the foreground tree's frosted boughs hanging in from the top left of the Narnia lamp-post scene
const NARNIA_BOUGHS = [
  [0, 0.043], [0.072, 0.014], [0.16, 0.028], [0.192, 0.085], [0.208, 0.142], [0.24, 0.199], [0.28, 0.242], [0.312, 0.299],
  [0.308, 0.341], [0.28, 0.341], [0.264, 0.356], [0.276, 0.412], [0.304, 0.469], [0.304, 0.54], [0.28, 0.54], [0.256, 0.483],
  [0.224, 0.427], [0.2, 0.455], [0.196, 0.583], [0.176, 0.597], [0.152, 0.526], [0.136, 0.483], [0.088, 0.469], [0.048, 0.455],
  [0.024, 0.483], [0, 0.498],
];
// A wrap asset stretched to run from top to bottom of an upright (a spindle, a post, a trunk) at its own width
const uprightWrap = ({ id, asset, x, top, bottom, width, ...rest }) => {
  const fullHeight = (width * (16 / 9)) / getDecorAsset(asset).aspect;
  return { id, asset, at: [x, (top + bottom) / 2], width, squash: (bottom - top) / fullHeight, ...rest };
};
// Spiral segments stacked up a trunk, each stretched a little so the stack fills it from top to bottom.
// pitch is the gap between turns in trunk widths; a wide near trunk wants tighter turns
const trunkSpiral = ({ id, x, top, bottom, width, pitch = 1, ...rest }) => {
  const segmentHeight = (pitch * width * (16 / 9)) / getDecorAsset('trunkSpiralWarm').aspect;
  const count = Math.max(1, Math.round((bottom - top) / segmentHeight));
  const step = (bottom - top) / count;
  return Array.from({ length: count }, (_, index) => uprightWrap({
    id: `${id}-${index + 1}`, asset: 'trunkSpiralWarm', x, top: top + index * step, bottom: top + (index + 1) * step, width, ...rest,
  }));
};
const SPINDLE_WIDTH = 0.005;
// One wrap per spindle x, stretched from the rail line down to the base line
const spindleWraps = ({ id, asset, xs, rail, base }) => {
  const yAt = ([[ax, ay], [bx, by]], x) => ay + ((by - ay) * (x - ax)) / (bx - ax);
  return xs.map((x, index) => uprightWrap({ id: `${id}-${index + 1}`, asset, x, top: yAt(rail, x), bottom: yAt(base, x), width: SPINDLE_WIDTH }));
};

// Strips wound along a rail (a banister, a handrail) in a 16:9 frame: turned to each edge rather than skewed, since a
// wrapped rail looks the same from any side, so it holds on steep stairs. Each edge gets strips about stripLength long
const railRun = ({ id, asset, visible, points, stripLength, glow, grade }) => points.slice(1).flatMap(([bx, by], edge) => {
  const [ax, ay] = points[edge];
  const run = bx - ax;
  const rise = ((by - ay) * 9) / 16;
  const length = Math.hypot(run, rise);
  const count = Math.max(1, Math.round(length / stripLength));
  const step = length / count;
  const width = step / visible;
  const along = (distance, across) => [
    ax + (run * distance - rise * across) / length,
    ay + (((rise * distance + run * across) / length) * 16) / 9,
  ];
  return Array.from({ length: count }, (_, index) => {
    const start = step * index;
    return {
      id: `${id}-${edge + 1}-${index + 1}`,
      asset,
      at: along(start + width / 2, 0),
      width,
      rotate: (Math.atan2(rise, run) * 180) / Math.PI,
      glow,
      grade,
      clip: [along(start - width / 2, -width), along(start + step, -width), along(start + step, width), along(start - width / 2, width)],
    };
  });
});
// Each straight edge of a polyline in a 16:9 frame: its start, its run and drop, its length in frame widths and its angle
const pathEdges = (points) => points.slice(1).map(([bx, by], edge) => {
  const [ax, ay] = points[edge];
  const run = bx - ax;
  const rise = ((by - ay) * 9) / 16;
  return { ax, ay, run, drop: by - ay, length: Math.hypot(run, rise), rotate: (Math.atan2(rise, run) * 180) / Math.PI };
});
// Bulbs along a traced polyline in a 16:9 frame, about `spacing` apart, each glow `bulbWidth` wide
const bulbPath = ({ id, points, spacing, bulbWidth, asset = 'lightsLineColour' }) => pathEdges(points).flatMap(({ ax, ay, run, drop, length, rotate }, edge) => {
  const count = Math.max(1, Math.round(length / (getDecorAsset(asset).bulbs.length * spacing)));
  const width = length / count;
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    return {
      id: `${id}-${edge + 1}-${index + 1}`, asset, at: [ax + run * t, ay + drop * t], width, rotate, glowSize: bulbWidth / width,
    };
  });
});
// Cable thickness in frame heights, about a pixel at 1080p
const WIRE_THICKNESS = 0.0011;
// The cable along a polyline, one wire piece per edge, a touch long so the joins don't gap
const wirePath = ({ id, points }) => pathEdges(points).map(({ ax, ay, run, drop, length, rotate }, edge) => {
  const width = length * 1.03;
  return {
    id: `${id}-wire-${edge + 1}`, asset: 'strandWire', at: [ax + run / 2, ay + drop / 2], width, rotate,
    squash: WIRE_THICKNESS / ((width * (16 / 9)) / getDecorAsset('strandWire').aspect),
  };
});
// A strand hung between two anchors, drooping `sag` below the straight line at its middle, its cable drawn under the bulbs
const hungStrand = ({ id, from: [ax, ay], to: [bx, by], sag, ...rest }) => {
  const points = Array.from({ length: 7 }, (_, index) => {
    const t = index / 6;
    return [ax + (bx - ax) * t, ay + (by - ay) * t + sag * 4 * t * (1 - t)];
  });
  return [...wirePath({ id, points }), ...bulbPath({ id, points, ...rest })];
};
// Fanned across the river from the top of the left bank's near lamp post to the S-curved wall's cap opposite
const velarisRiverStrands = (asset) => [[0.437, 0.626, 0.04], [0.436, 0.66, 0.045], [0.445, 0.693, 0.05]].flatMap(([x, y, sag], index) => hungStrand({
  id: `river-strand-${index + 1}`, asset, from: [0.172, 0.598], to: [x, y], sag, spacing: 0.006, bulbWidth: 0.005,
}));
// The garland images' jagged ends take up about this much of their width
const GARLAND_VISIBLE = 0.96;
// Where each swag image's hanging ends sit: the share of its width between them, and how far down the image
const DRAPE_HOOKS = { span: 0.94, depth: 0.03 };
const BAUBLE_SWAG_HOOKS = { span: 0.92, depth: 0.065 };
const BOW_SWAG_HOOKS = { span: 0.81, depth: 0.1 };
// One swag per pane, hooked on each mullion; edges are the jambs and mullion centres, left to right.
// hangY is the hook height at the first edge, and slope tilts the hook line in a 16:9 frame
const paneSwags = ({
  id, edges, hangY, squash = 0.5, glow, asset = 'lightsDrape', hooks = DRAPE_HOOKS, slope = 0, grade, clip,
}) => edges.slice(1).map((right, index) => {
  const left = edges[index];
  const x = (left + right) / 2;
  const width = (right - left) / hooks.span;
  const height = (width * (16 / 9) * squash) / getDecorAsset(asset).aspect;
  return {
    id: `${id}-${index + 1}`,
    asset,
    at: [x, hangY + slope * (x - edges[0]) + height * (0.5 - hooks.depth)],
    width,
    squash,
    skew: (Math.atan((slope * 9) / 16) * 180) / Math.PI,
    glow,
    grade,
    clip,
  };
});
// The Jazz hearth lip garland; its first strip passes behind the floor candles, so their clip replaces its seam clip up to the seam
const [jazzHearthFirst, ...jazzHearthRest] = stripRun({
  id: 'hearth-garland', asset: 'garlandStraight', visible: GARLAND_VISIBLE, from: [0.0108, 0.7666], to: [0.4395, 0.6714], count: 3,
});
const jazzHearthSeam = jazzHearthFirst.clip[1][0];
const jazzHearthGarland = [
  { ...jazzHearthFirst, clip: JAZZ_HEARTH_LIP_BEHIND_CANDLES.map(([x, y]) => [Math.min(x, jazzHearthSeam), y]) },
  ...jazzHearthRest,
];
// The Snowy near stair's handrail, its short rise to the landing, and the balcony's top rail
const SNOWY_RAILS = [[[0.107, 0.395], [0.168, 0.127]], [[0.179, 0.093], [0.232, 0.033]], [[0.2448, 0.03], [0.384, 0.0635]]];
const snowyRailWrap = (options) => SNOWY_RAILS.flatMap((points, rail) => railRun({ ...options, id: `${options.id}-${rail + 1}`, points, stripLength: 0.09 }));
// The Snowy mantel's top front edge, and the sloped beam across the big window
const SNOWY_MANTEL_LINE = { from: [0.335, 0.385], to: [0.6575, 0.388] };
const SNOWY_WINDOW_BEAM = { from: [0.69, 0.215], to: [1, 0.068] };
// The bookshop mantel beam's top front edge, level across its front face
const BOOKSHOP_MANTEL_LINE = { from: [0.607, 0.483], to: [0.804, 0.484] };
const bookshopMantelGarland = (asset) => stripRun({ id: 'mantel', asset, visible: GARLAND_VISIBLE, ...BOOKSHOP_MANTEL_LINE, count: 3 });
const BOOKSHOP_MANTEL_LIGHTS = lightsRun({ id: 'mantel-lights', ...BOOKSHOP_MANTEL_LINE, count: 2, glow: 0.6 });
// Hung from the top of the beam's front face, under the garland; free to hang in front of the fire
// A stocking whose top hangs at hangY
const hungStocking = ({ id, asset, x, hangY, width, grade }) => (
  { id, asset, at: [x, hangY + (width * (16 / 9)) / getDecorAsset(asset).aspect / 2], width, grade });
// Across the mantel's front face between its corbels, a pair either side of the centre ornament, hung just under the
// garland, whose lower edge falls to the right
const nightCourtStockings = (stockings) => stockings.map(({ id, asset, grade }, index) => {
  const x = [0.165, 0.2, 0.278, 0.313][index];
  return hungStocking({ id, asset, x, hangY: 0.38 + 0.059 * (x - 0.1355), width: 0.025, grade });
});
const bookshopStocking = (options) => hungStocking({ ...options, hangY: 0.49, width: 0.036 });
// The video's three coffee cups, each covered by a mug on its saucer; the near one's handle faces left
const BOOKSHOP_CUPS = [
  { id: 'mug-left', bodyX: 0.1405, baseY: 0.603, width: 0.03 },
  { id: 'mug-middle', bodyX: 0.2892, baseY: 0.6016, width: 0.03 },
  { id: 'mug-near', bodyX: 0.8647, baseY: 0.761, width: 0.046, flip: true },
];
// The handle pushes a mug image's centre this share of its width off the body's centre
const MUG_BODY_OFFSET = 0.16;
// Squat like the cafe cups they cover
const MUG_SQUASH = 0.85;
const bookshopMugs = (assets) => BOOKSHOP_CUPS.map(({ id, bodyX, baseY, width, flip }, index) => {
  const asset = assets[index];
  const offset = (flip ? -1 : 1) * MUG_BODY_OFFSET * width;
  const height = (width * (16 / 9) * MUG_SQUASH) / getDecorAsset(asset).aspect;
  return { id, asset, at: [bodyX + offset, baseY - height / 2], width, squash: MUG_SQUASH, flip };
});
// Swags hung in front of the carved frieze from hooks on the mantel shelf's front lip, which rises as it recedes to
// the right since the shelf is seen from slightly above; they stop where the right pilaster's cap juts forward
const firesideSwags = (options) => paneSwags({ edges: [0.465, 0.5563, 0.6475, 0.7388, 0.83], hangY: 0.312, slope: -0.0904, squash: 1, ...options });
// Evenly across the fireplace front, hung from the cornice's underside; free to hang in front of the fire
const firesideStockings = (stockings) => stockings.map(({ id, asset, grade }, index) => (
  hungStocking({ id, asset, x: 0.5565 + index * 0.085, hangY: 0.41, width: 0.042, grade })));
// The underside of the cornice below the mantel frieze, which falls to the left since the chimney breast is seen from below
const VELARIS_CORNICE = { x: 0.55, y: 0.5644, slope: -0.27 };
// Three swags over the frieze from hooks under the shelf's lip, along the front face only: it turns back at x 0.69
const velarisSwags = (options) => paneSwags({ edges: [0.5475, 0.595, 0.6425, 0.69], hangY: 0.5266, slope: -0.312, squash: 1, ...options });
// Evenly across the fireplace front, hung from the cornice's underside; free to hang in front of the fire
const velarisStockings = (stockings) => stockings.map(({ id, asset, grade }, index) => {
  const x = 0.631 + (index - (stockings.length - 1) / 2) * 0.038;
  return hungStocking({ id, asset, x, hangY: VELARIS_CORNICE.y + VELARIS_CORNICE.slope * (x - VELARIS_CORNICE.x), width: 0.028, grade });
});
// In front of the candle jar on the left side table, base back from the table's front lip
const firesideSideTableMug = (asset) => [
  { id: 'side-table-mug', asset, at: [0.05, 0.6777], width: 0.04, grade: { brightness: 0.7 } },
];
// Four swags over the carved frieze from hooks under the shelf's front lip, which falls to the right as the mantel
// recedes; they span the frieze's front face only, from its corner at x 0.07 (left of it is the side return) to its end
const victorianSwags = (options) => paneSwags({ edges: [0.07, 0.125, 0.18, 0.235, 0.29], hangY: 0.4289, slope: 0.157, squash: 1, ...options });
// Seven pines seen through the castle library's lancets; glowSize keeps every bulb the same size
const CASTLE_BULB_WIDTH = 0.006;
const castleWindowTreeLights = ({ narrow, tall }) => [
  { id: 'window-tree-left', asset: tall, at: [0.222, 0.598], width: 0.057 },
  { id: 'window-tree-left-inner', asset: tall, at: [0.2845, 0.59], width: 0.027 },
  { id: 'window-tree-mid-back', asset: narrow, at: [0.442, 0.636], width: 0.03 },
  { id: 'window-tree-mid-snowy', asset: narrow, at: [0.458, 0.743], width: 0.04 },
  // The mullion right of this fir hides its far edge
  {
    id: 'window-tree-mid-slim', asset: tall, at: [0.4935, 0.619], width: 0.027,
    clip: [[0.47, 0.5], [0.4995, 0.5], [0.4995, 0.8], [0.47, 0.8]],
  },
  { id: 'window-tree-mid-right', asset: narrow, at: [0.561, 0.749], width: 0.039 },
  // Half of this tree is behind the window jamb, so it is clipped to the glass
  {
    id: 'window-tree-right-big', asset: narrow, at: [0.835, 0.627], width: 0.076,
    clip: [[0.768, 0.47], [0.845, 0.47], [0.845, 0.745], [0.768, 0.745]],
  },
].map((item) => ({ ...item, glowSize: CASTLE_BULB_WIDTH / item.width }));
// On the face of the middle window's sill, two half strands so the bulbs stay small
const CASTLE_SILL_LIGHTS = [
  { id: 'sill-lights-left', asset: 'lightsStraight', at: [0.4675, 0.866], width: 0.1, glow: 0.6 },
  { id: 'sill-lights-right', asset: 'lightsStraight', at: [0.5625, 0.866], width: 0.1, glow: 0.6 },
];
// Jambs and centre mullion of each lancet window, left to right
const CASTLE_WINDOWS = [[0.172, 0.263, 0.355], [0.415, 0.51, 0.6], [0.665, 0.758, 0.85]];
// Along the bridge's top rail, two half strands so the bulbs stay small
// Along the far bridge's dark deck face under the rail, where snow doesn't wash the glows out; short strands keep the bulbs at a distant scale
const VELARIS_BRIDGE_LIGHTS = lightsRun({ id: 'bridge-lights', from: [0.28, 0.578], to: [0.43, 0.578], count: 5, glow: 0.6 });
// Above the inner kerb of the left bank's near parapet, and above the top rail of the arcade terrace beyond it
const VELARIS_NEAR_PARAPET = [[0.15, 0.55], [0.2, 0.55], [0.2, 0.6956], [0.15, 0.7205]];
const VELARIS_TERRACE_RAIL = [[0.215, 0.45], [0.25, 0.45], [0.25, 0.562], [0.215, 0.5632]];
// On the walkways behind the left bank's parapet and terrace railing, which hide their bases
const VELARIS_RIVER_LAMPS = [
  { id: 'river-lamp-near', asset: 'lampPost', at: [0.172, 0.6528], width: 0.0168, clip: VELARIS_NEAR_PARAPET, grade: { brightness: 0.8, saturate: 0.45 } },
  { id: 'river-lamp-terrace', asset: 'lampPost', at: [0.231, 0.553], width: 0.007, clip: VELARIS_TERRACE_RAIL, grade: { brightness: 0.7, saturate: 0.45 } },
];
const SNOWY_SOFA_ARM = [[0.1, 0], [0.6, 0], [0.6, 1], [0.48, 1], [0.48, 0.917], [0.413, 0.888], [0.3575, 0.881], [0.343, 0.862], [0.3225, 0.8405], [0.306, 0.8295], [0.2812, 0.7893], [0.2674, 0.766], [0.2592, 0.755], [0.2489, 0.747], [0.24, 0.708], [0.216, 0.684], [0.18, 0.68], [0.1, 0.68]];

export const sceneDecor = {
  'Fireside Alpine Chalet': {
    offer: ['christmasMagic', 'christmasMagic2', 'disneyChristmasMagic', 'disneyChristmasMagic2'],
    labels: {
      christmasMagic: 'Christmas Eve',
      christmasMagic2: 'Christmas Morning',
      disneyChristmasMagic: 'Disney Christmas Eve',
      disneyChristmasMagic2: 'Disney Christmas Morning',
    },
    grade: { brightness: 0.63, saturate: 0.85, contrast: 1.05, sepia: 0, tint: '#ffc098' },
    pixieDust: { disneyChristmasMagic: { band: [0.1, 0.55] }, disneyChristmasMagic2: { band: [0.12, 0.5] } },
    items: {
      christmasMagic: [
        // Outside: a garlanded street lamp on the snow, and lights up the bare trunks behind the glass
        ...CHALET_TRUNK_LIGHTS,
        { id: 'lamp-post', asset: 'lampPost', at: [0.51, 0.55], width: 0.0223, clip: CHALET_CENTRE_PANE, grade: CHALET_OUTSIDE_SHADE },
        // In the corner behind the sofa, clear of the floor lamp
        { id: 'tree', asset: 'tree', at: [0.085, 0.612], width: 0.19, clip: CHALET_CORNER_BEHIND_SOFA },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.085, 0.59], width: 0.18, clip: CHALET_CORNER_BEHIND_SOFA },
        // Along the mantel's top edge, round the candles' bases
        ...stripRun({ id: 'mantel', asset: 'garlandLit', visible: GARLAND_VISIBLE, ...CHALET_MANTEL_LINE, count: 3, glow: 0.6 }),
        // Evenly along the beam's front face, which ends at the corner by x 0.904, each a third of the way down it and skewed to its rise there
        { id: 'stocking-red', asset: 'stockingRed', at: [0.752, 0.5933], width: 0.03, skew: -4, grade: { brightness: 0.5 } },
        { id: 'stocking-green', asset: 'stockingGreen', at: [0.796, 0.5864], width: 0.03, skew: -4, grade: { brightness: 0.5 } },
        { id: 'stocking-stripe', asset: 'stockingStripe', at: [0.84, 0.5796], width: 0.03, skew: -4, grade: { brightness: 0.5 } },
        { id: 'stocking-blue', asset: 'stockingBlue', at: [0.884, 0.5727], width: 0.03, skew: -4, grade: { brightness: 0.5 } },
        // Mid-depth on the hearth slab, back from its front lip
        { id: 'candles', asset: 'candles', at: [0.765, 0.745], width: 0.05 },
        { id: 'lantern', asset: 'lantern', at: [0.8, 0.762], width: 0.024 },
        // Window garland on the beam over the centre glass
        { id: 'window-left', asset: 'garlandCorner', at: [0.385, 0.427], width: 0.07, flip: true },
        { id: 'window-centre', asset: 'garlandStraight', at: [0.493, 0.412], width: 0.13 },
        { id: 'window-right', asset: 'garlandCorner', at: [0.59, 0.427], width: 0.07 },
        { id: 'cat', asset: 'catSleeping', at: [0.68, 0.77], width: 0.06, grade: { brightness: 0.45 } },
      ],
      christmasMagic2: [
        // Outside: a garlanded street lamp on the snow beyond the left window, and lights up the bare trunks
        ...CHALET_TRUNK_LIGHTS,
        { id: 'lamp-post', asset: 'lampPost', at: [0.045, 0.63], width: 0.025, clip: CHALET_LEFT_WINDOW, grade: CHALET_OUTSIDE_SHADE },
        // Under the great arched truss either side of the chandelier, which hides the span between
        ...bulbPath({
          id: 'arch-lights-left',
          points: [[0.228, 0.2266], [0.26, 0.223], [0.292, 0.21], [0.324, 0.191], [0.356, 0.177], [0.384, 0.166]],
          spacing: 0.007,
          bulbWidth: 0.006,
        }),
        ...bulbPath({
          id: 'arch-lights-right',
          points: [[0.582, 0.159], [0.63, 0.177], [0.67, 0.1946], [0.71, 0.21], [0.738, 0.223], [0.758, 0.236]],
          spacing: 0.007,
          bulbWidth: 0.006,
        }),
        // On the nook's floor between the window frame and the chimney, in front of the chair; the chimney edge hides its right side
        { id: 'tree', asset: 'tree', at: [0.685, 0.52], width: 0.13, clip: CHALET_NOOK },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.685, 0.4905], width: 0.125, clip: CHALET_NOOK },
        // Gifts at the tree's foot, in front of the chair legs and clear of the hearth slab's end, back row first
        { id: 'present-green', asset: 'presentGreen', at: [0.689, 0.736], width: 0.035, clip: CHALET_NOOK, grade: { brightness: 0.3 } },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.645, 0.739], width: 0.035, clip: CHALET_NOOK, grade: { brightness: 0.3 } },
        { id: 'present-plaid', asset: 'presentPlaidFlat', at: [0.668, 0.75], width: 0.045, clip: CHALET_NOOK, grade: { brightness: 0.3 } },
        // Two half strings along the beam over the centre glass, so the bulbs stay small
        ...lightsRun({ id: 'window-lights', from: [0.36, 0.405], to: [0.62, 0.405], count: 2 }),
        ...stripRun({ id: 'mantel', asset: 'garlandStraight', visible: GARLAND_VISIBLE, ...CHALET_MANTEL_LINE, count: 2, glow: 0.6 }),
        // On the chimney stone between the birch branches, clear of the plaque below
        // Skewed to the chimney's stone courses, which rise more steeply this far above eye level than the mantel does
        { id: 'wreath', asset: 'wreath', at: [0.825, 0.33], width: 0.065, skew: -14, grade: { brightness: 0.85 } },
        // On the hearth slab left of the firebox, mid-depth and clear of the gifts
        { id: 'candle-tree', asset: 'candleTreeBrass', at: [0.772, 0.722], width: 0.045, grade: { brightness: 0.42 } },
        { id: 'dog', asset: 'dogRetriever', at: [0.85, 0.915], width: 0.08, grade: { brightness: 0.35 } },
      ],
      disneyChristmasMagic: [
        // Outside: a garlanded street lamp on the snow, and lights up the bare trunks behind the glass
        ...CHALET_TRUNK_LIGHTS,
        { id: 'lamp-post', asset: 'lampPost', at: [0.51, 0.55], width: 0.0223, clip: CHALET_CENTRE_PANE, grade: CHALET_OUTSIDE_SHADE },
        // In the corner behind the sofa, clear of the floor lamp
        { id: 'tree', asset: 'disneyTree', at: [0.085, 0.654], width: 0.21, clip: CHALET_CORNER_BEHIND_SOFA, grade: { brightness: 0.5 } },
        { id: 'tree-lights', asset: 'treeWrapColourDisneyProp', at: [0.085, 0.64], width: 0.2, clip: CHALET_CORNER_BEHIND_SOFA },
        // Along the mantel's top edge; the Disney garland has no bulbs of its own, so two half strands ride on it
        ...stripRun({ id: 'mantel', asset: 'disneyGarland', visible: GARLAND_VISIBLE, ...CHALET_MANTEL_LINE, count: 3, grade: { brightness: 0.5 } }),
        ...lightsRun({ id: 'mantel-lights', ...CHALET_MANTEL_LINE, count: 2, glow: 0.6 }),
        // Evenly along the beam's front face, which ends at the corner by x 0.904, each a third of the way down it and skewed to its rise there
        { id: 'stocking-castle', asset: 'stockingCastle', at: [0.752, 0.5933], width: 0.03, skew: -4, grade: { brightness: 0.6 } },
        { id: 'stocking-pixie-dust', asset: 'stockingPixieDust', at: [0.796, 0.5864], width: 0.03, skew: -4, grade: { brightness: 0.35 } },
        { id: 'stocking-brocade', asset: 'stockingBrocade', at: [0.84, 0.5796], width: 0.03, skew: -4, grade: { brightness: 0.4 } },
        { id: 'stocking-carousel', asset: 'stockingCarousel', at: [0.884, 0.5727], width: 0.03, skew: -4, grade: { brightness: 0.5 } },
        // Mid-depth on the hearth slab, back from its front lip
        { id: 'candles', asset: 'candles', at: [0.765, 0.745], width: 0.05 },
        { id: 'lantern', asset: 'disneyLantern', at: [0.8, 0.764], width: 0.022 },
        // Window garland on the beam over the centre glass
        { id: 'window-left', asset: 'disneyBaubleGarland', at: [0.385, 0.431], width: 0.06, grade: { brightness: 0.45 } },
        { id: 'window-centre', asset: 'disneyGarland', at: [0.493, 0.412], width: 0.13, grade: { brightness: 0.45 } },
        { id: 'window-right', asset: 'disneyBaubleGarland', at: [0.59, 0.431], width: 0.06, flip: true, grade: { brightness: 0.45 } },
        { id: 'cat', asset: 'catSleeping', at: [0.68, 0.77], width: 0.06, grade: { brightness: 0.35 } },
      ],
      disneyChristmasMagic2: [
        // Outside: a garlanded street lamp on the snow beyond the left window, and lights up the bare trunks
        ...CHALET_TRUNK_LIGHTS,
        { id: 'lamp-post', asset: 'lampPost', at: [0.045, 0.63], width: 0.025, clip: CHALET_LEFT_WINDOW, grade: CHALET_OUTSIDE_SHADE },
        // On the nook's floor between the window frame and the chimney, in front of the chair; the chimney edge hides its right side
        { id: 'tree', asset: 'disneyTree', at: [0.685, 0.5545], width: 0.14, clip: CHALET_NOOK, grade: { brightness: 0.5 } },
        { id: 'tree-lights', asset: 'treeWrapColourDisneyProp', at: [0.685, 0.5445], width: 0.133, clip: CHALET_NOOK },
        // Gifts at the tree's foot, in front of the chair legs and clear of the hearth slab's end, back row first
        { id: 'present-pluto', asset: 'presentPluto', at: [0.686, 0.74], width: 0.04, clip: CHALET_NOOK, grade: { brightness: 0.38 } },
        { id: 'present-goofy', asset: 'presentGoofy', at: [0.645, 0.733], width: 0.025, clip: CHALET_NOOK, grade: { brightness: 0.38 } },
        { id: 'present-polka', asset: 'presentPolkaBauble', at: [0.67, 0.737], width: 0.045, clip: CHALET_NOOK, grade: { brightness: 0.38 } },
        // Two half strings along the beam over the centre glass, so the bulbs stay small
        ...lightsRun({ id: 'window-lights', from: [0.36, 0.405], to: [0.62, 0.405], count: 2 }),
        // The Disney garland has no bulbs of its own, so two half strands ride on it
        ...stripRun({ id: 'mantel', asset: 'disneyGarland', visible: GARLAND_VISIBLE, ...CHALET_MANTEL_LINE, count: 3, grade: { brightness: 0.5 } }),
        ...lightsRun({ id: 'mantel-lights', ...CHALET_MANTEL_LINE, count: 2, glow: 0.6 }),
        // On the chimney stone between the birch branches, clear of the plaque below
        // Skewed to the chimney's stone courses, which rise more steeply this far above eye level than the mantel does
        { id: 'wreath', asset: 'disneyWreath', at: [0.825, 0.33], width: 0.065, skew: -14, grade: { brightness: 0.85 } },
        // On the hearth slab left of the firebox, mid-depth and clear of the gifts; pale, so dimmed to the room
        { id: 'music-box', asset: 'castleMusicBox', at: [0.772, 0.7355], width: 0.04, grade: { brightness: 0.38 } },
        { id: 'dog', asset: 'dogBeagleSanta', at: [0.85, 0.915], width: 0.06, grade: { brightness: 0.35 } },
      ],
    },
  },
  'Snowstorm Cabin Fire': {
    offer: ['christmasMagic', 'disneyChristmasMagic'],
    labels: { christmasMagic: 'Christmas Glow', disneyChristmasMagic: 'Disney Christmas Glow' },
    grade: { brightness: 0.48, saturate: 0.85, contrast: 1.05, sepia: 0, tint: '#e2e0f0' },
    pixieDust: { disneyChristmasMagic: { band: [0.08, 0.6] } },
    items: {
      christmasMagic: [
        // Outdoor pines, each wrap's apex on the tree's tip; listed far to near
        { id: 'pine-lights-left-window', asset: 'treeWrapDistantWarm', at: [0.27, 0.4704], width: 0.0574 },
        { id: 'pine-lights-back', asset: 'treeWrapDistantWarm', at: [0.497, 0.53], width: 0.0574 },
        { id: 'pine-lights-centre', asset: 'treeWrapDistantWarm', at: [0.452, 0.495], width: 0.09, clip: CABIN_GLASS },
        { id: 'pine-lights-right', asset: 'treeWrapDistantWarm', at: [0.795, 0.516], width: 0.0993, clip: CABIN_GLASS },
        { id: 'pine-lights-far-right', asset: 'treeWrapDistantWarm', at: [0.89, 0.451], width: 0.1328, clip: CABIN_GLASS },
        ...CABIN_WINDOW_LIGHTS,
        // Hung by their laces from a nail on the corner post; pale, so dimmed to the room
        { id: 'ice-skates', asset: 'iceSkates', at: [0.324, 0.3974], width: 0.07, grade: { brightness: 0.38 } },
        // Lying at the back of the sill against the glass, behind the candles and right of the book stack
        ...stripRun({
          id: 'sill-garland', asset: 'garlandLit', visible: GARLAND_VISIBLE, from: [0.43, 0.689], to: [0.835, 0.787], count: 4, glow: 0.5,
        }),
        ...CABIN_WINDOW_CANDLES,
        // On the cover of the top book, the one flat open spot on the window seat
        { id: 'mug', asset: 'mugCottage', at: [0.345, 0.7187], width: 0.048, grade: { brightness: 0.45 } },
        // Dimmed as it's white, in the dark corner away from the stove
        { id: 'cat', asset: 'catWhiteScarf', at: [0.22, 0.841], width: 0.11, grade: { brightness: 0.36 } },
      ],
      disneyChristmasMagic: [
        { id: 'pine-lights-left-window', asset: 'treeWrapDistantColour', at: [0.27, 0.4704], width: 0.0574 },
        { id: 'pine-lights-back', asset: 'treeWrapDistantColour', at: [0.497, 0.53], width: 0.0574 },
        { id: 'pine-lights-centre', asset: 'treeWrapDistantColour', at: [0.452, 0.495], width: 0.09, clip: CABIN_GLASS },
        { id: 'pine-lights-right', asset: 'treeWrapDistantColour', at: [0.795, 0.516], width: 0.0993, clip: CABIN_GLASS },
        { id: 'pine-lights-far-right', asset: 'treeWrapDistantColour', at: [0.89, 0.451], width: 0.1328, clip: CABIN_GLASS },
        ...CABIN_WINDOW_LIGHTS,
        ...CABIN_WINDOW_CANDLES,
        // From a nail on the wooden window post above the stove, hanging clear of its hot top
        { id: 'stocking', asset: 'stockingPixieDust', at: [0.9475, 0.395], width: 0.046 },
        { id: 'mug', asset: 'mugCastleNavy', at: [0.345, 0.7264], width: 0.048 },
        // On the open fleece in front of the book tray, warmed to the stove light falling on it
        { id: 'gingerbread', asset: 'gingerbreadMickey', at: [0.668, 0.87], width: 0.09, grade: { brightness: 0.62, tint: '#ffc8a0' } },
        { id: 'dog', asset: 'dogBeagleSanta', at: [0.22, 0.829], width: 0.11 },
      ],
    },
  },
  'Snowstorm Cabin Piano Jazz': {
    offer: ['christmasMagic', 'christmasMagic2', 'disneyChristmasMagic'],
    labels: { christmasMagic: 'Nutcracker Christmas', christmasMagic2: 'Holiday Lights', disneyChristmasMagic: 'Disney Christmas Toys' },
    // Dim, with a warm tint matching the firelit room
    grade: { brightness: 0.54, saturate: 0.9, contrast: 1.05, sepia: 0, tint: '#f6cdc4' },
    pixieDust: { disneyChristmasMagic: { band: [0.1, 0.55] } },
    items: {
      christmasMagic: [
        // Standing on the hearth top either side of the fire
        { id: 'nutcracker-left', asset: 'nutcrackerRed', at: [0.19, 0.639], width: 0.022 },
        { id: 'nutcracker-right', asset: 'nutcrackerGreen', at: [0.4, 0.5735], width: 0.022 },
        // Hung on the flue above the hood, clear of the fire glass below; the flue is lit by the cold window light, not the fire
        { id: 'stocking', asset: 'stockingRed', at: [0.281, 0.328], width: 0.042, grade: { brightness: 0.42, saturate: 0.7, tint: '#c8d0ec' } },
        // Along the hearth's front lip, which rises about 7° to the right in this view
        ...stripRun({
          id: 'hearth-garland', asset: 'garlandStraight', visible: GARLAND_VISIBLE, from: [0.2, 0.7214], to: [0.43, 0.6748], count: 2,
        }),
        // On the floor near the camera, in front of the hearth candles
        { id: 'tree-skirt', asset: 'treeSkirt', at: [0.09, 0.9], width: 0.18, squash: 0.85, grade: { brightness: 0.44 } },
        // The tree image leans right; turned upright against the window post behind it
        { id: 'tree', asset: 'tree', at: [0.09, 0.585], width: 0.188, rotate: -1.3 },
        // Piled round the tree's foot, back row first
        { id: 'present-cream-plaid', asset: 'presentCreamPlaid', at: [0.03, 0.848], width: 0.05 },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.17, 0.846], width: 0.05 },
        { id: 'present-green', asset: 'presentGreen', at: [0.06, 0.891], width: 0.045 },
        { id: 'presents-stack', asset: 'presentsStack', at: [0.12, 0.8765], width: 0.05 },
        { id: 'present-plaid', asset: 'presentPlaidFlat', at: [0.21, 0.8996], width: 0.07 },
        { id: 'present-navy', asset: 'presentNavy', at: [0.16, 0.917], width: 0.035 },
        // Open right end of the coffee table, beside the pillar candle
        { id: 'mug', asset: 'mugSnowflake', at: [0.635, 0.734], width: 0.032 },
        // Curled on the floor beside the presents, below the stockings; dimmed so its pale bed sits in the shade
        { id: 'dog', asset: 'dogRetriever', at: [0.32, 0.872], width: 0.13, grade: { brightness: 0.44 } },
      ],
      christmasMagic2: [
        // The two pines through the back glass, apex on each tip; the sofa back hides their lower half
        { id: 'pine-lights-big', asset: 'treeWrapDistantWarm', at: [0.627, 0.3117], width: 0.0789, clip: JAZZ_BACK_GLASS },
        // This pine leans right, so its wrap is turned to match
        { id: 'pine-lights-small', asset: 'treeWrapDistantColour', at: [0.76, 0.3944], width: 0.0423, rotate: 5, clip: JAZZ_BACK_GLASS },
        // The pine in the left glass, below the beam garland
        { id: 'pine-lights-left', asset: 'treeWrapDistantColour', at: [0.413, 0.3385], width: 0.045, clip: JAZZ_LEFT_GLASS },
        // The pine at the right frame edge, running off frame
        { id: 'pine-lights-edge', asset: 'treeWrapDistantWarm', at: [0.966, 0.349], width: 0.075, clip: JAZZ_BACK_GLASS },
        // Wrapped up the snowy birch in the right glass, following its lean
        { id: 'birch-lights-right', asset: 'trunkWrapWarm', at: [0.899, 0.31], width: 0.016, rotate: -1.5, clip: JAZZ_BACK_GLASS },
        // The pine behind the far-left birch, and wrapped up the birch itself
        { id: 'pine-lights-far-left', asset: 'treeWrapDistantWarm', at: [0.206, 0.4], width: 0.075, clip: JAZZ_FAR_LEFT_GLASS },
        { id: 'birch-lights-left', asset: 'trunkWrapWarm', at: [0.1525, 0.45], width: 0.016, clip: JAZZ_FAR_LEFT_GLASS },
        // Hung from the sloped roof beam, string loop at the beam's underside
        { id: 'star', asset: 'moravianStar', at: [0.5585, 0.2956], width: 0.065 },
        // On the hearth top between the fire glass and the dried grass, back from the lip; muted to the dim room
        { id: 'poinsettia', asset: 'poinsettia', at: [0.41, 0.6046], width: 0.046, grade: { brightness: 0.45, saturate: 0.75 } },
        // Gift pile on the floor in front of the hearth step, back row first, the blue gift stacked on the gold; tops stay below the fire glass
        { id: 'gift-kraft', asset: 'presentKraft', at: [0.265, 0.79], width: 0.058 },
        { id: 'gift-gold', asset: 'presentGold', at: [0.315, 0.8025], width: 0.047 },
        { id: 'gift-blue', asset: 'giftBlue', at: [0.315, 0.748], width: 0.04 },
        { id: 'gift-snowflake', asset: 'presentSnowflake', at: [0.24, 0.8664], width: 0.043 },
        { id: 'gifts-patterned', asset: 'giftsPatterned', at: [0.3, 0.8487], width: 0.072 },
        // Open right end of the coffee table, back from its front edge
        { id: 'menorah', asset: 'menorahBrass', at: [0.625, 0.711], width: 0.042 },
        // On the sofa seat, back from its front edge
        { id: 'cat', asset: 'catTabbyBow', at: [0.6, 0.605], width: 0.07 },
      ],
      disneyChristmasMagic: [
        // Bauble swags along the whole window wall's transom, post to post; the flue stands in front
        ...paneSwags({
          id: 'window-swag',
          edges: [0.038, 0.151, 0.264, 0.3765, 0.493],
          hangY: 0.145,
          slope: 0.207,
          squash: 1,
          asset: 'disneyBaubleGarland',
          hooks: BAUBLE_SWAG_HOOKS,
          grade: { brightness: 0.42 },
          clip: JAZZ_ALL_BUT_FLUE,
        }),
        // On the hearth's right end, just back from the lip; dimmed to the dark glass behind it
        { id: 'tree', asset: 'disneyTree', at: [0.405, 0.541], width: 0.065, glow: 0.6, grade: { brightness: 0.4, saturate: 0.75 } },
        // The hearth's full front lip, which rises to the right
        ...jazzHearthGarland,
        // Near the camera on the open floor in front of the table, back row first, Pluto stacked on Mickey, train in front
        { id: 'present-mickey', asset: 'presentMickeyButtons', at: [0.47, 0.88], width: 0.069, grade: JAZZ_NEAR_FLOOR_SHADE },
        { id: 'present-polka', asset: 'presentPolkaBauble', at: [0.535, 0.8937], width: 0.062, grade: JAZZ_NEAR_FLOOR_SHADE },
        { id: 'present-pluto', asset: 'presentPluto', at: [0.468, 0.8045], width: 0.047, grade: JAZZ_NEAR_FLOOR_SHADE },
        { id: 'train', asset: 'toyTrain', at: [0.405, 0.929], width: 0.091, grade: JAZZ_NEAR_FLOOR_SHADE },
        { id: 'present-minnie', asset: 'presentMinnieDots', at: [0.4685, 0.9238], width: 0.073, grade: JAZZ_NEAR_FLOOR_SHADE },
        { id: 'present-donald', asset: 'presentDonaldStripes', at: [0.5395, 0.9324], width: 0.066, grade: JAZZ_NEAR_FLOOR_SHADE },
      ],
    },
  },
  'Snowy Winter Night': {
    offer: ['christmasMagic', 'christmasMagic2', 'disneyChristmasMagic', 'disneyChristmasMagic2'],
    labels: {
      christmasMagic: 'Christmas Eve',
      christmasMagic2: 'Christmas Morning',
      disneyChristmasMagic: 'Disney Christmas Morning',
      disneyChristmasMagic2: 'Disney Snow Globe',
    },
    // Dim and amber, to match the firelit room
    grade: { brightness: 0.45, saturate: 0.9, contrast: 1.05, sepia: 0, tint: '#ffb88e' },
    pixieDust: { disneyChristmasMagic: { band: [0.1, 0.6] }, disneyChristmasMagic2: { band: [0.12, 0.55] } },
    items: {
      christmasMagic: [
        // Outside: warm white lights on the pines through the big window
        { id: 'pine-lights-left', asset: 'treeWrapWarm', at: [0.77, 0.385], width: 0.083, clip: SNOWY_WINDOW },
        { id: 'pine-lights-right', asset: 'treeWrapWarmTall', at: [0.855, 0.325], width: 0.076, clip: SNOWY_WINDOW },
        ...stripRun({ id: 'mantel', asset: 'garlandStraightSparse', visible: GARLAND_VISIBLE, ...SNOWY_MANTEL_LINE, count: 4 }),
        // Wound up the stair handrail and along the balcony rail; far from the fire, so dimmer
        ...snowyRailWrap({ id: 'rail', asset: 'garlandStraightSparse', visible: GARLAND_VISIBLE, grade: { brightness: 0.35 } }),
        ...stripRun({ id: 'window', asset: 'garlandStraightSparse', visible: GARLAND_VISIBLE, ...SNOWY_WINDOW_BEAM, count: 3, grade: { brightness: 0.35 } }),
        { id: 'stocking-blue', asset: 'stockingBlue', at: [0.365, 0.49], width: 0.026, flip: true, grade: { brightness: 0.6 } },
        { id: 'stocking-cream', asset: 'stockingCreamKnit', at: [0.63, 0.49], width: 0.026, flip: true, grade: { brightness: 0.36 } },
        {
          id: 'dog',
          asset: 'dogBeagleSanta',
          at: [0.42, 0.855],
          width: 0.07,
          clip: SNOWY_RUG,
          grade: { brightness: 0.6 },
        },
      ],
      christmasMagic2: [
        // Feet on the floor line where the hearth front meets the floor (y 0.745)
        { id: 'tree', asset: 'tree', at: [0.3, 0.56], width: 0.1, clip: SNOWY_SOFA_ARM },
        // Piled round the tree base in three rows, back to front, so nearer boxes overlap farther ones
        { id: 'present-kraft', asset: 'presentKraft', at: [0.325, 0.7188], width: 0.036, grade: SNOWY_TREE_FLOOR_SHADE },
        // Stacked: bottom sits on the kraft box's top face
        { id: 'present-gold', asset: 'presentGold', at: [0.327, 0.665], width: 0.022, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'presents-stack', asset: 'presentsStack', at: [0.283, 0.7249], width: 0.034, clip: SNOWY_SOFA_ARM },
        { id: 'present-snowflake', asset: 'presentSnowflake', at: [0.312, 0.7395], width: 0.036, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-navy', asset: 'presentNavy', at: [0.38, 0.7359], width: 0.024 },
        { id: 'present-plaid-flat', asset: 'presentPlaidFlat', at: [0.296, 0.7715], width: 0.046, clip: SNOWY_SOFA_ARM },
        // Stacked: bottom sits on the flat plaid box's top face
        { id: 'present-green', asset: 'presentGreen', at: [0.3, 0.7334], width: 0.02, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-plaid', asset: 'presentCreamPlaid', at: [0.345, 0.7568], width: 0.036, grade: { brightness: 0.28 } },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.392, 0.7642], width: 0.024, grade: SNOWY_TREE_FLOOR_SHADE },
        // Spaced evenly along the mantel's front edge, the middle two over the fire
        { id: 'stocking-red', asset: 'stockingRed', at: [0.36, 0.469], width: 0.022, grade: { brightness: 0.36 } },
        { id: 'stocking-green', asset: 'stockingGreen', at: [0.455, 0.469], width: 0.022, grade: { brightness: 0.6 } },
        { id: 'stocking-stripe', asset: 'stockingStripe', at: [0.545, 0.469], width: 0.022, grade: { brightness: 0.36 } },
        { id: 'stocking-blue', asset: 'stockingBlue', at: [0.64, 0.469], width: 0.022, grade: { brightness: 0.6 } },
        { id: 'wreath', asset: 'wreath', at: [0.5, 0.085], width: 0.06, grade: { brightness: 0.36 } },
        // Looped in swags from the balcony's top rail, between its posts
        ...paneSwags({ id: 'balcony-lights', edges: [0.2448, 0.2912, 0.3376, 0.384], hangY: 0.03, slope: 0.2407, glow: 0.6 }),
        // Every other spindle under the lower handrail, from the rail's underside to the stringer
        ...spindleWraps({ id: 'stair-lights', asset: 'spindleWrapWarm', xs: [0.1126, 0.1318, 0.1503, 0.1683], rail: [[0.107, 0.407], [0.168, 0.139]], base: [[0.1109, 0.58], [0.1813, 0.325]] }),
        ...spindleWraps({ id: 'landing-spindle-lights', asset: 'spindleWrapWarm', xs: [0.1943, 0.2108], rail: [[0.1819, 0.1], [0.2288, 0.0533]], base: [[0.1819, 0.22], [0.2288, 0.1933]] }),
        ...spindleWraps({ id: 'balcony-spindle-lights', asset: 'spindleWrapWarm', xs: [0.252, 0.288, 0.3263, 0.3668], rail: [[0.2475, 0.05], [0.3806, 0.0667]], base: [[0.2475, 0.1933], [0.3806, 0.21]] }),
        ...paneSwags({ id: 'landing-lights', edges: [0.179, 0.2055, 0.232], hangY: 0.093, slope: -1.132, glow: 0.6 }),
        { id: 'pine-lights-left', asset: 'treeWrapColour', at: [0.77, 0.385], width: 0.083, clip: SNOWY_WINDOW },
        { id: 'pine-lights-right', asset: 'treeWrapColourTall', at: [0.855, 0.325], width: 0.076, clip: SNOWY_WINDOW },
        // The two open ends of the tabletop, so neither overlaps the books, the tray or the real mug
        { id: 'mug', asset: 'mugCottage', at: [0.515, 0.743], width: 0.03, grade: { brightness: 0.4 } },
        // Dimmer: this end of the table is far from the fire
        { id: 'cookies', asset: 'cookiePlate', at: [0.831, 0.78], width: 0.045, squash: 0.75, grade: { brightness: 0.34 } },
        // Curled on the seat cushion against the pillow, not on the cushion's front face
        { id: 'cat', asset: 'catTabbyBow', at: [0.8375, 0.6262], width: 0.042 },
      ],
      disneyChristmasMagic: [
        // Outside: coloured lights on the pines through the big window
        { id: 'pine-lights-left', asset: 'treeWrapColour', at: [0.77, 0.385], width: 0.083, clip: SNOWY_WINDOW },
        { id: 'pine-lights-right', asset: 'treeWrapColourTall', at: [0.855, 0.325], width: 0.076, clip: SNOWY_WINDOW },
        // The Disney garland has no bulbs of its own, so lights are tucked in behind it
        ...lightsRun({ id: 'mantel-lights', ...SNOWY_MANTEL_LINE, count: 2, glow: 0.6 }),
        ...stripRun({ id: 'mantel', asset: 'disneyGarland', visible: GARLAND_VISIBLE, ...SNOWY_MANTEL_LINE, count: 4 }),
        // Wound up the stair handrail and along the balcony rail; far from the fire, so dimmer
        ...snowyRailWrap({ id: 'rail-lights', asset: 'railWrapColour', visible: 1 }),
        ...snowyRailWrap({ id: 'rail', asset: 'disneyGarland', visible: GARLAND_VISIBLE, grade: { brightness: 0.32 } }),
        // Feet on the floor line where the hearth front meets the floor (y 0.745)
        { id: 'tree', asset: 'disneyTree', at: [0.3, 0.5585], width: 0.12, clip: SNOWY_SOFA_ARM },
        { id: 'present-castle', asset: 'presentCastleIvory', at: [0.325, 0.727], width: 0.034, grade: SNOWY_TREE_FLOOR_SHADE },
        // Stacked: bottom sits on the castle box's top face
        { id: 'present-navy-stars', asset: 'presentNavyStars', at: [0.327, 0.684], width: 0.022 },
        { id: 'presents-stack', asset: 'disneyPresentsStack', at: [0.283, 0.733], width: 0.034, clip: SNOWY_SOFA_ARM, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-donald', asset: 'presentDonaldStripes', at: [0.312, 0.746], width: 0.036, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-goofy', asset: 'presentGoofy', at: [0.37, 0.7394], width: 0.02 },
        { id: 'present-pluto', asset: 'presentPluto', at: [0.296, 0.7637], width: 0.04, clip: SNOWY_SOFA_ARM, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-minnie', asset: 'presentMinnieDots', at: [0.345, 0.7654], width: 0.034, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-polka', asset: 'presentPolkaBauble', at: [0.39, 0.7685], width: 0.026 },
        // Spaced evenly along the mantel's front edge, the middle two over the fire
        { id: 'stocking-pixie-dust', asset: 'stockingPixieDust', at: [0.36, 0.4831], width: 0.028, grade: { brightness: 0.36 } },
        { id: 'stocking-brocade', asset: 'stockingBrocade', at: [0.455, 0.4832], width: 0.028, grade: { brightness: 0.36 } },
        { id: 'stocking-cream', asset: 'stockingCreamDisney', at: [0.545, 0.4898], width: 0.028, grade: { brightness: 0.36 } },
        { id: 'stocking-castle', asset: 'stockingCastle', at: [0.64, 0.481], width: 0.028, clip: SNOWY_RIGHT_LANTERN, grade: { brightness: 0.6 } },
        // The two open ends of the tabletop, so neither overlaps the books, the tray or the real mug
        { id: 'mug', asset: 'mugCastleNavy', at: [0.515, 0.753], width: 0.036, grade: { brightness: 0.4 } },
        // Dimmer: this end of the table is far from the fire
        // Not the Mickey cookie: it's shot near top-down and stands up off this shallow-angle table
        { id: 'cookies', asset: 'cookiePlate', at: [0.831, 0.78], width: 0.045, squash: 0.75, grade: { brightness: 0.34 } },
      ],
      disneyChristmasMagic2: [
        // Outside: warm white lights on the pines through the big window
        { id: 'pine-lights-left', asset: 'treeWrapWarm', at: [0.77, 0.385], width: 0.083, clip: SNOWY_WINDOW },
        { id: 'pine-lights-right', asset: 'treeWrapWarmTall', at: [0.855, 0.325], width: 0.076, clip: SNOWY_WINDOW },
        // Swags hooked along the balcony's top rail, which falls slightly to the right
        ...paneSwags({
          id: 'balcony',
          edges: [0.2448, 0.2912, 0.3376, 0.384],
          hangY: 0.03,
          slope: 0.2407,
          squash: 1,
          asset: 'disneyBaubleGarland',
          hooks: BAUBLE_SWAG_HOOKS,
          grade: { brightness: 0.3 },
        }),
        { id: 'wreath', asset: 'disneyWreath', at: [0.5, 0.085], width: 0.06, grade: { brightness: 0.3 } },
        // Looped in shallow swags along the sloped window beam's underside
        ...paneSwags({ id: 'window-lights', edges: [0.69, 0.752, 0.814, 0.876, 0.938, 1], hangY: 0.225, slope: -0.474, glow: 0.6 }),
        // Feet on the floor line where the hearth front meets the floor (y 0.745)
        { id: 'tree', asset: 'disneyTree', at: [0.3, 0.5585], width: 0.12, clip: SNOWY_SOFA_ARM },
        { id: 'present-mickey', asset: 'presentMickeyButtons', at: [0.325, 0.7222], width: 0.036, grade: SNOWY_TREE_FLOOR_SHADE },
        // Stacked: bottom sits on the Mickey box's top face
        { id: 'present-navy-stars', asset: 'presentNavyStars', at: [0.327, 0.6745], width: 0.022 },
        { id: 'presents-stack', asset: 'disneyPresentsStack', at: [0.283, 0.7328], width: 0.034, clip: SNOWY_SOFA_ARM, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-castle', asset: 'presentCastleIvory', at: [0.312, 0.745], width: 0.036, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-goofy', asset: 'presentGoofy', at: [0.37, 0.7394], width: 0.02 },
        { id: 'present-donald', asset: 'presentDonaldStripes', at: [0.296, 0.765], width: 0.04, clip: SNOWY_SOFA_ARM, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-minnie', asset: 'presentMinnieDots', at: [0.345, 0.7638], width: 0.034, grade: SNOWY_TREE_FLOOR_SHADE },
        { id: 'present-polka', asset: 'presentPolkaBauble', at: [0.39, 0.7685], width: 0.026 },
        // Hung from the mantel's front edge either side of the firebox; the left one drops behind the lantern's cap
        { id: 'stocking-castle', asset: 'stockingCastle', at: [0.395, 0.481], width: 0.028, clip: SNOWY_LEFT_LANTERN, grade: { brightness: 0.6 } },
        { id: 'stocking-carousel', asset: 'stockingCarousel', at: [0.605, 0.486], width: 0.028, grade: { brightness: 0.6 } },
        // Curled on the armchair seat against the pillow, away from the fire; dimmed as it's white
        { id: 'cat', asset: 'catWhiteScarf', at: [0.8375, 0.6254], width: 0.042, grade: { brightness: 0.34 } },
        // The two open ends of the tabletop, as in the other sets
        { id: 'snow-globe', asset: 'snowGlobe', at: [0.515, 0.7357], width: 0.036 },
        { id: 'mug', asset: 'mugMickey', at: [0.843, 0.7666], width: 0.034, grade: { brightness: 0.34 } },
        { id: 'train', asset: 'toyTrain', at: [0.42, 0.84], width: 0.06, clip: SNOWY_RUG },
      ],
    },
  },
  'Jazz by the Cabin Fire': {
    offer: ['christmasMagic', 'disneyChristmasMagic'],
    labels: { christmasMagic: 'Holiday Hearth', disneyChristmasMagic: 'Disney Christmas Hearth' },
    grade: { brightness: 0.58, saturate: 0.9, contrast: 1.05, sepia: 0, tint: '#ffbc94' },
    pixieDust: { disneyChristmasMagic: { band: [0.08, 0.5] } },
    items: {
      christmasMagic: [
        // Hung from the mantel's underside on the stone either side of the firebox, as tall as the hearth lanterns
        { id: 'stocking-red', asset: 'stockingRed', at: [0.34, 0.4005], width: 0.042 },
        { id: 'stocking-green', asset: 'stockingGreen', at: [0.663, 0.4075], width: 0.042, grade: { brightness: 0.75 } },
        // On the floor in front of the log basket and armchair, hiding both; the near sofa hides its foot. The image leans right, so it's turned upright
        { id: 'tree', asset: 'tree', at: [0.865, 0.4029], width: 0.2, rotate: -1.3, clip: JAZZ2_BEHIND_NEAR_SOFA },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.865, 0.38], width: 0.19, rotate: -1.3, clip: JAZZ2_BEHIND_NEAR_SOFA },
        // Gifts round the tree's foot hiding its stand, back row first
        { id: 'presents-stack', asset: 'presentsStack', at: [0.855, 0.7266], width: 0.05, clip: JAZZ2_BEHIND_NEAR_SOFA },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.815, 0.7404], width: 0.06, clip: JAZZ2_BEHIND_NEAR_SOFA },
        { id: 'present-green', asset: 'presentGreen', at: [0.745, 0.7451], width: 0.06, clip: JAZZ2_BEHIND_NEAR_SOFA },
        { id: 'present-plaid', asset: 'presentPlaidFlat', at: [0.78, 0.7866], width: 0.084, clip: JAZZ2_BEHIND_NEAR_SOFA },
        // The coffee table's open ends either side of the tray, back from the front edge
        { id: 'menorah', asset: 'menorahBrass', at: [0.325, 0.7618], width: 0.045 },
        // Its white icing outshines the room otherwise
        { id: 'gingerbread', asset: 'gingerbreadHouse', at: [0.645, 0.7766], width: 0.065, grade: { brightness: 0.54 } },
        // On the open floor between the sofa and the table's left end
        { id: 'dog', asset: 'dogBichonBed', at: [0.243, 0.7965], width: 0.085, grade: { brightness: 0.5 } },
      ],
      disneyChristmasMagic: [
        // Hung from the mantel's underside on the stone either side of the firebox, as tall as the hearth lanterns
        { id: 'stocking-castle', asset: 'stockingCastle', at: [0.34, 0.3997], width: 0.042, grade: { brightness: 0.75 } },
        { id: 'stocking-carousel', asset: 'stockingCarousel', at: [0.663, 0.408], width: 0.042, grade: { brightness: 0.75 } },
        // On the floor in front of the log basket and armchair, hiding both; the near sofa hides its foot
        { id: 'tree', asset: 'disneyTree', at: [0.865, 0.4327], width: 0.23, clip: JAZZ2_BEHIND_NEAR_SOFA, grade: { brightness: 0.45 } },
        { id: 'tree-lights', asset: 'treeWrapColourDisneyProp', at: [0.865, 0.413], width: 0.22, clip: JAZZ2_BEHIND_NEAR_SOFA },
        // Gifts round the tree's foot, back row first
        { id: 'presents-stack', asset: 'disneyPresentsStack', at: [0.855, 0.733], width: 0.055, clip: JAZZ2_BEHIND_NEAR_SOFA, grade: { brightness: 0.45 } },
        { id: 'present-castle', asset: 'presentCastleIvory', at: [0.815, 0.7538], width: 0.06, clip: JAZZ2_BEHIND_NEAR_SOFA, grade: { brightness: 0.45 } },
        { id: 'present-stars', asset: 'presentNavyStars', at: [0.715, 0.7611], width: 0.06, clip: JAZZ2_BEHIND_NEAR_SOFA, grade: { brightness: 0.5, saturate: 0.7 } },
        { id: 'present-mickey', asset: 'presentMickeyButtons', at: [0.785, 0.76], width: 0.08, clip: JAZZ2_BEHIND_NEAR_SOFA, grade: { brightness: 0.45 } },
        // The coffee table's open right end, back from the front edge; pale, so dimmed to the room
        { id: 'music-box', asset: 'castleMusicBox', at: [0.645, 0.7644], width: 0.05, grade: { brightness: 0.42 } },
        // On the open floor between the sofa and the table's left end
        { id: 'dog', asset: 'dogDachshund', at: [0.243, 0.801], width: 0.085, grade: { brightness: 0.5 } },
      ],
    },
  },
  'Snowy Bookshop Café': {
    offer: ['christmasMagic', 'christmasMagic2', 'disneyChristmasMagic'],
    labels: { christmasMagic: 'Christmas Café', christmasMagic2: 'Frosted Christmas', disneyChristmasMagic: 'Disney Christmas Café' },
    grade: { brightness: 0.61, saturate: 0.9, contrast: 1, sepia: 0, tint: '#ffbc94' },
    pixieDust: { disneyChristmasMagic: { band: [0.1, 0.55] } },
    items: {
      christmasMagic: [
        // Swagged across the right window's head, bows on the arch springs
        ...paneSwags({ id: 'window', edges: [0.137, 0.244], hangY: 0.072, squash: 1, asset: 'garlandSwagBows', hooks: BOW_SWAG_HOOKS }),
        { id: 'shelf-lights', asset: 'lightString', at: [0.52, 0.08], width: 0.18 },
        bookshopStocking({ id: 'stocking-red', asset: 'stockingRed', x: 0.655 }),
        bookshopStocking({ id: 'stocking-green', asset: 'stockingGreen', x: 0.756 }),
        ...bookshopMantelGarland('garlandLit'),
        // On the open floor left of the hearth, in front of the armchair and side table and clear of the hearth's corner
        { id: 'tree', asset: 'tree', at: [0.505, 0.5103], width: 0.16 },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.505, 0.4944], width: 0.152 },
        // Gifts round the tree's foot hiding its stand, back row first
        { id: 'presents-stack', asset: 'presentsStack', at: [0.545, 0.758], width: 0.045 },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.465, 0.7662], width: 0.05 },
        { id: 'present-green', asset: 'presentGreen', at: [0.555, 0.7963], width: 0.045 },
        { id: 'present-plaid', asset: 'presentPlaidFlat', at: [0.5, 0.8097], width: 0.07 },
        ...bookshopMugs(['mugPlaid', 'mugSnowflake', 'mugCottage']),
      ],
      christmasMagic2: [
        // Two half strings across the window top, so the bulbs stay small
        { id: 'window-lights-left', asset: 'lightsStraight', at: [0.085, 0.09], width: 0.11 },
        { id: 'window-lights-right', asset: 'lightsStraight', at: [0.195, 0.09], width: 0.11 },
        { id: 'shelf-lights', asset: 'lightsDrape', at: [0.52, 0.08], width: 0.18 },
        // Pale, so dimmed to the room
        bookshopStocking({ id: 'stocking-cream-left', asset: 'stockingCreamKnit', x: 0.655, grade: { brightness: 0.54 } }),
        bookshopStocking({ id: 'stocking-cream-right', asset: 'stockingCreamKnit', x: 0.756, grade: { brightness: 0.54 } }),
        // The pinecone garland has no bulbs of its own, so strands ride on it
        ...bookshopMantelGarland('garlandPinecone'),
        ...BOOKSHOP_MANTEL_LIGHTS,
        // On the open floor left of the hearth, in front of the armchair and side table and clear of the hearth's corner
        { id: 'tree', asset: 'treeFlocked', at: [0.495, 0.556], width: 0.19, grade: { brightness: 0.52 } },
        { id: 'tree-lights', asset: 'treeWrapWarmFlockedProp', at: [0.495, 0.556], width: 0.19 },
        // Gifts round the tree's foot hiding its stand, back row first
        { id: 'present-navy', asset: 'presentNavy', at: [0.54, 0.7624], width: 0.035 },
        { id: 'present-kraft', asset: 'presentKraft', at: [0.455, 0.7733], width: 0.05 },
        { id: 'present-gold', asset: 'presentGold', at: [0.56, 0.798], width: 0.042 },
        { id: 'present-snowflake', asset: 'presentSnowflake', at: [0.495, 0.7993], width: 0.05 },
        ...bookshopMugs(['cocoaMug', 'mugCottage', 'mugSnowflake']),
      ],
      disneyChristmasMagic: [
        // Two half strings across the window top, so the bulbs stay small
        { id: 'window-lights-left', asset: 'lightsStraight', at: [0.085, 0.09], width: 0.11 },
        { id: 'window-lights-right', asset: 'lightsStraight', at: [0.195, 0.09], width: 0.11 },
        { id: 'shelf-lights', asset: 'lightsDrape', at: [0.52, 0.08], width: 0.18 },
        bookshopStocking({ id: 'stocking-castle', asset: 'stockingCastle', x: 0.655 }),
        bookshopStocking({ id: 'stocking-carousel', asset: 'stockingCarousel', x: 0.756 }),
        // The Disney garland has no bulbs of its own, so strands ride on it
        ...bookshopMantelGarland('disneyGarland'),
        ...BOOKSHOP_MANTEL_LIGHTS,
        // On the open floor left of the hearth, in front of the armchair and side table and clear of the hearth's corner
        { id: 'tree', asset: 'disneyTree', at: [0.505, 0.556], width: 0.17 },
        { id: 'tree-lights', asset: 'treeWrapColourDisneyProp', at: [0.505, 0.5447], width: 0.162 },
        // Gifts round the tree's foot hiding its stand, back row first, and the train on the floor in front
        { id: 'present-goofy', asset: 'presentGoofy', at: [0.545, 0.7662], width: 0.03 },
        { id: 'present-minnie', asset: 'presentMinnieDots', at: [0.465, 0.7781], width: 0.05 },
        { id: 'present-pluto', asset: 'presentPluto', at: [0.56, 0.8021], width: 0.05 },
        { id: 'present-mickey', asset: 'presentMickeyButtons', at: [0.5, 0.803], width: 0.05 },
        { id: 'train', asset: 'toyTrain', at: [0.52, 0.8765], width: 0.065 },
        ...bookshopMugs(['mugMickey', 'mugSnowflakeDisney', 'mugCastleNavy']),
      ],
    },
  },
  'Narnia Lamp-post in Snowfall': {
    offer: ['christmasMagic'],
    labels: { christmasMagic: 'Christmas in the Woods' },
    // A cold snowy dusk: muted colour and a blue tint
    grade: { brightness: 0.9, saturate: 0.55, contrast: 1, sepia: 0, tint: '#b0c0e4' },
    items: {
      christmasMagic: [
        // Hung on the shaft just under the lantern's collar
        { id: 'post-wreath', asset: 'wreath', at: [0.4515, 0.368], width: 0.03, grade: { brightness: 0.75 } },
        ...trunkSpiral({ id: 'post-lights', x: 0.4515, top: 0.4, bottom: 0.685, width: 0.018, glowSize: 0.6 }),
        // Bulbs shrink with distance
        ...trunkSpiral({ id: 'big-trunk-lights', x: 0.908, top: 0, bottom: 1, width: 0.12, pitch: 0.5, glowSize: 0.12 }),
        // Speckled through the foreground tree's frosted boughs, top left
        { id: 'bough-lights', asset: 'boughScatterWarm', at: [0.16, 0.3], width: 0.32, clip: NARNIA_BOUGHS },
        ...trunkSpiral({ id: 'bush-trunk-lights', x: 0.681, top: 0.02, bottom: 0.7, width: 0.05, glowSize: 0.2 }),
        ...trunkSpiral({ id: 'mid-trunk-left-lights', x: 0.409, top: 0.36, bottom: 0.67, width: 0.034, glowSize: 0.2, glow: 0.8 }),
        ...trunkSpiral({ id: 'mid-trunk-right-lights', x: 0.5065, top: 0.33, bottom: 0.63, width: 0.022, glowSize: 0.25, glow: 0.8 }),
      ],
    },
  },
  'Velaris in Frost and Starlight': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Solstice Glow', christmasMagic2: 'Starfall Lights' },
    // A cold moonlit night: muted colour and a blue tint
    grade: { brightness: 0.98, saturate: 0.55, contrast: 1, sepia: 0, tint: '#b0c0e4' },
    // Starlight crossing the sky above the mountains
    pixieDust: { christmasMagic2: { band: [0.04, 0.28] } },
    items: {
      christmasMagic: [
        ...VELARIS_BRIDGE_LIGHTS,
        ...VELARIS_RIVER_LAMPS,
        ...velarisRiverStrands('lightsLineWarm'),
        ...velarisPineLights({ narrow: 'treeWrapWarm', wide: 'treeWrapWarmFlockedProp', clump: 'boughScatterWarm' }),
        // Hung from the right terrace's top rail between its newel posts
        { id: 'rail-garland', asset: 'garlandLit', at: [0.8345, 0.753], width: 0.179, skew: 5.5, grade: { brightness: 0.6, saturate: 0.7 } },
        // Hung just under the central balcony's snowy rail cap, from its left post to the pine in front of it
        ...stripRun({
          id: 'balcony-garland', asset: 'garlandLit', visible: GARLAND_VISIBLE, from: [0.544, 0.632], to: [0.677, 0.6447], count: 4, glow: 0.5,
          grade: { brightness: 0.6, saturate: 0.7 },
        }),
      ],
      christmasMagic2: [
        ...VELARIS_BRIDGE_LIGHTS,
        // The strands need the near lamp post to hang from
        ...VELARIS_RIVER_LAMPS,
        ...velarisRiverStrands('lightsLineColour'),
        // Under the snow on the big back house's front eave, and round the lit gable below it
        ...bulbPath({ id: 'eave-lights', points: [[0.517, 0.348], [0.715, 0.327]], spacing: 0.005, bulbWidth: 0.0055 }),
        ...bulbPath({ id: 'gable-lights', points: [[0.6815, 0.392], [0.6953, 0.3545], [0.7125, 0.381], [0.7725, 0.381]], spacing: 0.005, bulbWidth: 0.0055 }),
        ...velarisPineLights({ narrow: 'treeWrapColour', wide: 'treeWrapColourFlockedProp', clump: 'boughScatterColour' }),
        // Just under the snowy cap of the S-curved river wall, where the dark face keeps the glows from washing out
        ...bulbPath({
          id: 'curve-lights',
          points: [[0.4743, 0.626], [0.4563, 0.638], [0.4428, 0.654], [0.4371, 0.674], [0.4405, 0.694], [0.454, 0.714], [0.4698, 0.732]],
          spacing: 0.006,
          bulbWidth: 0.005,
        }),
        // On the stone face of the lamp pillar at the top of the steps
        { id: 'pillar-wreath', asset: 'wreath', at: [0.506, 0.876], width: 0.034, grade: { brightness: 0.6 } },
        { id: 'rail-swag', asset: 'garlandSwagBows', at: [0.8345, 0.773], width: 0.179, skew: 5.5, grade: { brightness: 0.6, saturate: 0.7 } },
        // Along the central balcony's top rail, from its left post to the pine in front of it
        ...lightsRun({ id: 'balcony-lights', from: [0.543, 0.6245], to: [0.676, 0.639], count: 3, glow: 0.6 }),
      ],
    },
  },
  'Velaris Library by the Fire': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Solstice Eve', christmasMagic2: 'Frosted Solstice' },
    grade: { brightness: 0.87, saturate: 1, contrast: 1, sepia: 0, tint: '#ffc49e' },
    items: {
      christmasMagic: [
        ...VELARIS_ARCH_LIGHTS,
        // Centred in the big window, on the floor gap between the two sofas, which both hide its lower branches
        { id: 'tree', asset: 'tree', at: [0.305, 0.445], width: 0.16, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.72 } },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.305, 0.407], width: 0.151, clip: VELARIS_BEHIND_SOFAS },
        // A pile in the gap between the sofas, two rows deep, hiding the tree's stand
        { id: 'present-green', asset: 'presentGreen', at: [0.288, 0.7279], width: 0.026, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.7 } },
        { id: 'presents-stack', asset: 'presentsStack', at: [0.338, 0.7281], width: 0.022, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.7 } },
        { id: 'present-snowflake', asset: 'presentSnowflake', at: [0.315, 0.7357], width: 0.022, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.6 } },
        { id: 'present-plaid-flat', asset: 'presentPlaidFlat', at: [0.282, 0.7547], width: 0.03, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.7 } },
        { id: 'present-kraft', asset: 'presentKraft', at: [0.305, 0.7411], width: 0.026, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.7 } },
        { id: 'present-gold', asset: 'presentGold', at: [0.33, 0.7476], width: 0.02, clip: VELARIS_BEHIND_SOFAS, grade: { brightness: 0.7 } },
        { id: 'cat', asset: 'catTabbyBow', at: [0.22, 0.734], width: 0.042, grade: { brightness: 0.85 } },
        ...velarisSwags({ id: 'mantel-swag', asset: 'garlandSwagBows', hooks: BOW_SWAG_HOOKS, grade: { brightness: 0.7 } }),
        ...velarisStockings([
          { id: 'stocking-red', asset: 'stockingRed', grade: { brightness: 0.75 } },
          { id: 'stocking-stripe', asset: 'stockingStripe', grade: { brightness: 0.65 } },
          { id: 'stocking-green', asset: 'stockingGreen', grade: { brightness: 0.75 } },
          { id: 'stocking-blue', asset: 'stockingBlue', grade: { brightness: 0.7 } },
        ]),
      ],
      christmasMagic2: [
        ...velarisSwags({ id: 'mantel-lights', glow: 0.7 }),
        ...velarisStockings([
          { id: 'stocking-blue', asset: 'stockingBlue' },
          { id: 'stocking-cream', asset: 'stockingCreamKnit', grade: { brightness: 0.6 } },
          { id: 'stocking-stripe', asset: 'stockingStripe', grade: { brightness: 0.6 } },
        ]),
        { id: 'candles', asset: 'candleBridge', at: [0.553, 0.723], width: 0.04, grade: { brightness: 0.95 } },
        { id: 'cat', asset: 'catCalicoSanta', at: [0.22, 0.735], width: 0.042, grade: { brightness: 0.7 } },
        { id: 'tree', asset: 'treeFlocked', at: [0.445, 0.719], width: 0.13, grade: { brightness: 0.65 } },
        { id: 'tree-lights', asset: 'treeWrapWarmFlockedProp', at: [0.445, 0.711], width: 0.13 },
        { id: 'present-navy', asset: 'presentNavy', at: [0.405, 0.852], width: 0.032 },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.48, 0.86], width: 0.042, grade: { brightness: 0.6 } },
        { id: 'present-cream-plaid', asset: 'presentCreamPlaid', at: [0.44, 0.883], width: 0.05, grade: { brightness: 0.55 } },
        { id: 'present-gold', asset: 'presentGold', at: [0.442, 0.802], width: 0.03, grade: { brightness: 0.6 } },
        { id: 'present-snowflake', asset: 'presentSnowflake', at: [0.495, 0.894], width: 0.045, grade: { brightness: 0.6 } },
      ],
    },
  },
  'Night Court Winter Solstice': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Solstice Eve', christmasMagic2: 'Frosted Solstice' },
    grade: { brightness: 0.53, saturate: 0.9, contrast: 1, sepia: 0, tint: '#f0c8c8' },
    items: {
      christmasMagic: [
        ...nightCourtMantelLights('boughScatterWarm'),
        // In the corner by the window, its pot hidden behind the sofa arm
        { id: 'tree', asset: 'tree', at: [0.52, 0.515], width: 0.075, grade: { brightness: 0.5 }, clip: NIGHT_COURT_CORNER },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.52, 0.5075], width: 0.071, clip: NIGHT_COURT_CORNER },
        ...nightCourtStockings([
          { id: 'stocking-red', asset: 'stockingRed', grade: { brightness: 0.34 } },
          { id: 'stocking-green', asset: 'stockingGreen', grade: { brightness: 0.36 } },
          { id: 'stocking-stripe', asset: 'stockingStripe', grade: { brightness: 0.36 } },
          { id: 'stocking-blue', asset: 'stockingBlue', grade: { brightness: 0.36 } },
        ]),
        { id: 'dog', asset: 'dogRetriever', at: [0.29, 0.799], width: 0.085, grade: { brightness: 0.85 } },
      ],
      christmasMagic2: [
        ...nightCourtMantelLights('boughScatterColour'),
        ...nightCourtStockings([
          { id: 'stocking-blue', asset: 'stockingBlue', grade: { brightness: 0.36 } },
          { id: 'stocking-cream', asset: 'stockingCreamKnit', grade: { brightness: 0.36 } },
          { id: 'stocking-red', asset: 'stockingRed', grade: { brightness: 0.34 } },
          { id: 'stocking-green', asset: 'stockingGreen', grade: { brightness: 0.36 } },
        ]),
        // On the hearth step's left end in front of the fender
        { id: 'poinsettia-left', asset: 'poinsettia', at: [0.156, 0.7172], width: 0.035, grade: { brightness: 0.45 } },
        // On the rug between the sideboard and the coffee table, left of the teapot, standing in front of the sideboard
        { id: 'tree', asset: 'treeFlocked', at: [0.425, 0.5645], width: 0.1, grade: { brightness: 0.45, saturate: 0.8 } },
        { id: 'tree-lights', asset: 'treeWrapColourFlockedProp', at: [0.425, 0.5645], width: 0.1, glow: 0.8 },
        // At the tree's foot, behind the coffee table's back edge, back row first
        { id: 'present-navy', asset: 'presentNavy', at: [0.445, 0.6749], width: 0.022, grade: { brightness: 0.45 } },
        { id: 'present-green', asset: 'presentGreen', at: [0.402, 0.6819], width: 0.026, grade: { brightness: 0.45 } },
        { id: 'present-gold', asset: 'presentGold', at: [0.425, 0.6936], width: 0.02, grade: { brightness: 0.45 } },
        { id: 'cat', asset: 'catCalicoSanta', at: [0.645, 0.64], width: 0.055, grade: { brightness: 0.68 } },
        { id: 'dog-bed', asset: 'dogBichonBed', at: [0.29, 0.805], width: 0.08, grade: { brightness: 0.78 } },
      ],
    },
  },
  'Victorian Library in Snowy Old Town': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Victorian Christmas', christmasMagic2: 'Candlelit Christmas' },
    grade: { brightness: 0.52, saturate: 0.85, contrast: 1, sepia: 0, tint: '#ccd2f2' },
    items: {
      christmasMagic: [
        ...victorianWindowTreeLights('treeWrapWarm'),
        ...victorianSwags({ id: 'mantel-swag', asset: 'garlandSwagBows', hooks: BOW_SWAG_HOOKS, grade: { brightness: 0.5 } }),
        { id: 'cat', asset: 'catSleeping', at: [0.765, 0.775], width: 0.06, grade: { brightness: 0.44 } },
        // The room's centrepiece, standing on the rug in front of the window step, clear of the sofa's back corner
        // Flattened to the rug's low viewing angle, and cooled to the window-lit floor
        { id: 'tree-skirt', asset: 'treeSkirt', at: [0.657, 0.758], width: 0.114, squash: 0.65, grade: { brightness: 0.3, saturate: 0.7 } },
        { id: 'tree', asset: 'tree', at: [0.653, 0.51], width: 0.129, grade: { brightness: 0.55 } },
        { id: 'tree-lights', asset: 'treeWrapWarmProp', at: [0.653, 0.4787], width: 0.1216 },
        { id: 'present-kraft', asset: 'presentKraft', at: [0.618, 0.7246], width: 0.04, grade: { brightness: 0.44 } },
        { id: 'present-gold', asset: 'presentGold', at: [0.619, 0.6589], width: 0.026, grade: { brightness: 0.44 } },
        { id: 'present-snowflake', asset: 'presentSnowflake', at: [0.69, 0.7315], width: 0.036, grade: { brightness: 0.44 } },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.64, 0.7503], width: 0.035, grade: { brightness: 0.44 } },
        { id: 'present-plaid-flat', asset: 'presentPlaidFlat', at: [0.673, 0.7632], width: 0.05, grade: { brightness: 0.44 } },
        // On the rug in front of the tree, between the table's right legs and the sofa arm
        { id: 'dog', asset: 'dogRetriever', at: [0.64, 0.84], width: 0.075, grade: { brightness: 0.45 } },
      ],
      // Gothic: warm white lights, candles and deep red, no gifts or novelty
      christmasMagic2: [
        ...victorianWindowTreeLights('treeWrapWarm'),
        ...victorianSwags({ id: 'mantel-lights', glow: 0.7 }),
        // Centred on the stone chimney breast, above the carved panel behind the mantel candles
        { id: 'chimney-wreath', asset: 'wreath', at: [0.145, 0.145], width: 0.09, grade: { brightness: 0.45 } },
        // A swag per pane, hooked on the mullions just below where the lancet arches spring
        ...paneSwags({ id: 'swag-far-left', edges: [0.2135, 0.247, 0.2955], hangY: 0.235, glow: 0.7 }),
        ...paneSwags({ id: 'swag-chandelier', edges: [0.366, 0.4025], hangY: 0.27, glow: 0.7 }),
        ...paneSwags({ id: 'swag-mid', edges: [0.472, 0.504, 0.535], hangY: 0.272, glow: 0.7 }),
        ...paneSwags({ id: 'swag-big', edges: [0.584, 0.618, 0.659, 0.702, 0.7415], hangY: 0.236, glow: 0.7 }),
        ...paneSwags({ id: 'swag-right', edges: [0.793, 0.8252, 0.847, 0.88], hangY: 0.205, glow: 0.7 }),
        // On the raised hearth step, in front of the firebox's right pillar, left of the brass candlestick
        { id: 'hearth-candles', asset: 'candles', at: [0.222, 0.749], width: 0.05, grade: { brightness: 0.56 } },
        // On the open right end of the centre table, clear of the candle tray
        { id: 'table-amaryllis', asset: 'amaryllis', at: [0.557, 0.7205], width: 0.036, grade: { brightness: 0.52 } },
      ],
    },
  },
  'Snowy Castle Library at Night': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Christmas Wreaths', christmasMagic2: 'Christmas Lights' },
    grade: { brightness: 0.56, saturate: 0.85, contrast: 1, sepia: 0, tint: '#d8dcf0' },
    items: {
      // Seat props sit on the open cushion between the right pillow (x 0.44) and the candle jar (x 0.666)
      christmasMagic: [
        ...castleWindowTreeLights({ narrow: 'treeWrapWarm', tall: 'treeWrapWarmTall' }),
        ...CASTLE_SILL_LIGHTS,
        // A wreath ribboned to each window's centre mullion, above the castle's roofline; backlit, so dimmed
        ...CASTLE_WINDOWS.map(([, mullion], index) => ({
          id: `mullion-wreath-${index + 1}`, asset: 'wreath', at: [mullion, 0.41], width: 0.055, grade: { brightness: 0.45 },
        })),
        { id: 'seat-tree', asset: 'treeTabletopPot', at: [0.53, 0.754], width: 0.1, grade: { brightness: 0.59 } },
        { id: 'gift-patterned', asset: 'giftsPatterned', at: [0.488, 0.883], width: 0.06, grade: { brightness: 0.38 } },
        { id: 'gift-blue', asset: 'giftBlue', at: [0.578, 0.886], width: 0.052, grade: { brightness: 0.42 } },
      ],
      christmasMagic2: [
        ...castleWindowTreeLights({ narrow: 'treeWrapColour', tall: 'treeWrapColourTall' }),
        ...CASTLE_SILL_LIGHTS,
        // A swag of lights per pane, hooked where the lancets' straight sides begin
        ...CASTLE_WINDOWS.flatMap((edges, index) => paneSwags({ id: `pane-swag-${index + 1}`, edges, hangY: 0.3, squash: 0.95, glow: 1 })),
        { id: 'seat-candelabra', asset: 'candleTreeBrass', at: [0.49, 0.81], width: 0.07 },
        // Warmed towards the candlelight on the seat, away from the cool window grade
        { id: 'seat-cat', asset: 'catSleeping', at: [0.58, 0.856], width: 0.12, grade: { brightness: 0.58, sepia: 0.4 } },
      ],
    },
  },
  'Fireside Library': {
    offer: ['christmasMagic', 'christmasMagic2'],
    labels: { christmasMagic: 'Christmas Bows', christmasMagic2: 'Christmas Twinkle' },
    grade: { brightness: 0.74, saturate: 0.8, contrast: 1, sepia: 0.3, tint: '#ffb48c' },
    items: {
      christmasMagic: [
        ...firesideSwags({ id: 'mantel-swag', asset: 'garlandSwagBows', hooks: BOW_SWAG_HOOKS, grade: { brightness: 0.65 } }),
        ...firesideSideTableMug('mugPlaid'),
        ...firesideStockings([
          { id: 'stocking-red', asset: 'stockingRed', grade: { brightness: 0.7 } },
          { id: 'stocking-blue', asset: 'stockingBlue', grade: { brightness: 0.7 } },
          { id: 'stocking-stripe', asset: 'stockingStripe', grade: { brightness: 0.6 } },
          { id: 'stocking-green', asset: 'stockingGreen', grade: { brightness: 0.6 } },
        ]),
        // On the tufted wingback's seat, in front of its cushion
        { id: 'cat', asset: 'catSleeping', at: [0.384, 0.7166], width: 0.065, grade: { brightness: 0.55 } },
        // On the floor between the wingback and the hearth step, left of the firebox
        { id: 'presents-stack', asset: 'presentsStack', at: [0.545, 0.81], width: 0.055, grade: { brightness: 0.55 } },
        { id: 'present-stripe', asset: 'presentStripe', at: [0.488, 0.836], width: 0.05, grade: { brightness: 0.55 } },
        { id: 'present-kraft', asset: 'presentKraft', at: [0.455, 0.8816], width: 0.042, grade: { brightness: 0.68 } },
        { id: 'present-green', asset: 'presentGreen', at: [0.56, 0.881], width: 0.045, grade: { brightness: 0.68 } },
        { id: 'present-plaid', asset: 'presentPlaidFlat', at: [0.505, 0.892], width: 0.075, grade: { brightness: 0.68 } },
      ],
      christmasMagic2: [
        ...firesideSwags({ id: 'mantel-lights', glow: 0.7 }),
        ...firesideSideTableMug('mugSnowflake'),
        ...firesideStockings([
          { id: 'stocking-stripe', asset: 'stockingStripe', grade: { brightness: 0.65 } },
          { id: 'stocking-blue', asset: 'stockingBlue', grade: { brightness: 0.7 } },
          { id: 'stocking-green', asset: 'stockingGreen', grade: { brightness: 0.6 } },
          { id: 'stocking-cream', asset: 'stockingCreamKnit', grade: { brightness: 0.48 } },
        ]),
        { id: 'dog', asset: 'dogRetriever', at: [0.5, 0.888], width: 0.12, grade: { brightness: 0.45 } },
        // On the rug in front of the right armchair
        { id: 'present-cream-plaid', asset: 'presentCreamPlaid', at: [0.8, 0.8815], width: 0.042, grade: { brightness: 0.42 } },
        { id: 'present-navy', asset: 'presentNavy', at: [0.75, 0.912], width: 0.035, grade: { brightness: 0.5 } },
        { id: 'gifts-patterned', asset: 'giftsPatterned', at: [0.79, 0.908], width: 0.06, grade: { brightness: 0.42 } },
        { id: 'gift-blue', asset: 'giftBlue', at: [0.825, 0.941], width: 0.05, grade: { brightness: 0.4 } },
      ],
    },
  },
};

export const getSceneDecor = (name) => (Object.hasOwn(sceneDecor, name) ? sceneDecor[name] : null);

export const isDecorType = (id) => Object.hasOwn(decorTypes, id);
