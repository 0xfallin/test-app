// Shared robot hit zones, reactions and helpers for the Canvas 2D characters.
// Coordinates are in the 240x260 logical canvas space.

export const ROBOT_ZONES = {
  sprout: [
    ['handL', 60, 196, 15, 15], ['handR', 180, 196, 15, 15],
    ['footL', 100, 231, 19, 12], ['footR', 140, 231, 19, 12],
    ['acc', 120, 40, 22, 22],
    ['head', 120, 108, 48, 48], ['belly', 120, 188, 24, 22],
  ],
  radar: [
    ['handL', 74, 196, 14, 14], ['handR', 166, 196, 14, 14],
    ['footL', 100, 232, 17, 11], ['footR', 140, 232, 17, 11],
    ['acc', 64, 104, 24, 24], ['acc', 176, 104, 24, 24], ['acc', 120, 38, 16, 16],
    ['head', 120, 106, 48, 46], ['belly', 120, 188, 26, 26],
  ],
  zippy: [
    ['handL', 68, 182, 13, 13], ['handR', 172, 182, 13, 13],
    ['footL', 120, 230, 26, 26],
    ['acc', 86, 160, 42, 22], ['acc2', 128, 46, 22, 22],
    ['head', 120, 112, 48, 46], ['belly', 120, 190, 30, 26],
  ],
  forge: [
    ['handL', 56, 208, 17, 17], ['handR', 186, 210, 17, 17],
    ['footL', 96, 234, 22, 12], ['footR', 144, 234, 22, 12],
    ['acc', 56, 156, 26, 26], ['acc2', 170, 72, 20, 24],
    ['head', 120, 114, 44, 40], ['belly', 120, 190, 30, 26],
  ],
  volt: [
    ['handL', 66, 198, 14, 14], ['handR', 174, 198, 14, 14],
    ['footL', 100, 230, 18, 12], ['footR', 140, 230, 18, 12],
    ['acc', 120, 38, 20, 26], ['acc2', 120, 158, 72, 24],
    ['head', 120, 104, 48, 46], ['belly', 120, 190, 28, 26],
  ],
  nova: [
    ['handL', 72, 194, 12, 12], ['handR', 168, 194, 12, 12],
    ['footL', 100, 230, 18, 13], ['footR', 140, 230, 18, 13],
    ['acc3', 120, 152, 18, 18],
    ['acc', 54, 212, 22, 26], ['acc', 186, 212, 22, 26],
    ['acc2', 120, 36, 26, 20],
    ['head', 120, 104, 46, 44], ['belly', 120, 188, 26, 26],
  ],
  titan: [
    ['handL', 48, 208, 24, 24], ['handR', 192, 208, 24, 24],
    ['footL', 96, 236, 24, 13], ['footR', 144, 236, 24, 13],
    ['acc', 82, 68, 20, 22], ['acc', 158, 68, 20, 22],
    ['acc2', 52, 138, 32, 26], ['acc2', 188, 138, 32, 26],
    ['head', 120, 96, 34, 32], ['belly', 120, 180, 28, 26],
  ],
  admiral: [
    ['handL', 58, 210, 14, 14], ['handR', 198, 168, 14, 14],
    ['footL', 96, 234, 18, 10], ['footR', 144, 234, 18, 10],
    ['acc', 198, 90, 20, 22], ['acc', 198, 204, 14, 24],
    ['acc5', 120, 152, 18, 18],
    ['acc3', 58, 160, 26, 32], ['acc4', 182, 160, 26, 32],
    ['acc2', 120, 38, 34, 24],
    ['head', 120, 104, 40, 40], ['belly', 120, 192, 26, 24],
  ],
};

export const ROBOT_ACC_REACTIONS = {
  sprout: { mood: 'happy', text: 'Hey, my leaf!' },
  radar: { mood: 'wow', text: 'Beep boop! Signal found!' },
  zippy: { mood: 'laugh', text: 'Wheee!' },
  forge: { mood: 'wink', text: 'Safety first!' },
  volt: { mood: 'wow', text: 'Bzzzt!' },
  nova: { mood: 'star', text: 'To the stars!' },
  titan: { mood: 'star', text: 'All hail the king!' },
  admiral: { mood: 'wink', text: 'Royal scepter, shine!' },
};

export const ROBOT_ACC2_REACTIONS = {
  radar: { mood: 'wow', text: 'Ears on! Signal incoming!' },
  zippy: { mood: 'laugh', text: 'Fin-tastic speed!' },
  forge: { mood: 'happy', text: 'Choo choo! Steam up!' },
  volt: { mood: 'star', text: 'Orbit rings online!' },
  nova: { mood: 'heart', text: 'Make a wish!' },
  titan: { mood: 'wow', text: 'Shoulders of steel!' },
  admiral: { mood: 'wow', text: 'Heavy is the crown!' },
};

export const ROBOT_EXTRA_REACTIONS = {
  nova: {
    acc3: { mood: 'star', text: 'Star brooch sparkle!' },
  },
  admiral: {
    acc3: { mood: 'wink', text: 'Mantle left, proud and bright!' },
    acc4: { mood: 'happy', text: 'Mantle right, royal light!' },
    acc5: { mood: 'star', text: 'The royal star approves!' },
  },
};

// L8 has a bespoke reaction for every single body part.
const ADMIRAL_REACTIONS = {
  head: { mood: 'wink', text: 'A royal bow to you!' },
  belly: { mood: 'heart', text: 'My royal gem glows!' },
  handL: { mood: 'happy', text: 'A graceful wave!' },
  handR: { mood: 'star', text: 'Scepter at the ready!' },
  footL: { mood: 'happy', text: 'Royal step, left!' },
  footR: { mood: 'happy', text: 'Royal step, right!' },
  acc: { mood: 'wink', text: 'Royal scepter, shine!' },
  acc2: { mood: 'wow', text: 'Heavy is the crown!' },
  acc3: { mood: 'wink', text: 'Mantle left, proud and bright!' },
  acc4: { mood: 'happy', text: 'Mantle right, royal light!' },
  acc5: { mood: 'star', text: 'The royal star approves!' },
};

const R = {
  head: [{ mood: 'wow', text: 'Whoa!' }, { mood: 'wow', text: 'Bonk! My head!' }],
  belly: [{ mood: 'laugh', text: 'Hehe, that tickles!' }, { mood: 'laugh', text: 'Hahaha, stop it!' }],
  hand: [{ mood: 'happy', text: 'High five!' }, { mood: 'wink', text: 'Hi there!' }],
  foot: [{ mood: 'happy', text: 'Hop hop!' }, { mood: 'laugh', text: 'Stomp stomp!' }],
};

const ACC_GENERIC = [
  { mood: 'happy', text: 'Hehe!' }, { mood: 'wow', text: 'Whoa!' },
  { mood: 'heart', text: 'Aww, thanks!' }, { mood: 'money', text: 'Cha-ching!' },
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function robotReaction(kind, part) {
  const k = ROBOT_ZONES[kind] ? kind : 'nova';
  const zones = ROBOT_ZONES[k] || [];
  const hasAcc2 = zones.some((z) => z[0] === 'acc2');

  if (part === 'acc') return pick([ROBOT_ACC_REACTIONS[k], ...ACC_GENERIC]);
  if (part === 'acc2') {
    return ROBOT_ACC2_REACTIONS[k] || (hasAcc2 ? pick(ACC_GENERIC) : pick([ROBOT_ACC_REACTIONS[k], ...ACC_GENERIC]));
  }
  if (part === 'acc3' || part === 'acc4' || part === 'acc5') {
    return ROBOT_EXTRA_REACTIONS[k]?.[part] || pick(ACC_GENERIC);
  }
  if (k === 'admiral' && ADMIRAL_REACTIONS[part]) return ADMIRAL_REACTIONS[part];
  if (part === 'head') return pick(R.head);
  if (part === 'belly') return pick(R.belly);
  if (part === 'handL' || part === 'handR') return pick(R.hand);
  if (part === 'footL' || part === 'footR') {
    return k === 'zippy' ? { mood: 'laugh', text: 'Vroom vroom!' } : pick(R.foot);
  }
  return null;
}

// Hit test a tap given normalized wrapper coordinates (0..1 across the canvas).
export function robotPartAt(kind, nx, ny) {
  const k = ROBOT_ZONES[kind] ? kind : 'nova';
  const zones = ROBOT_ZONES[k] || ROBOT_ZONES.nova;
  const x = Math.min(1, Math.max(0, Number(nx) || 0)) * 240;
  const y = Math.min(1, Math.max(0, Number(ny) || 0)) * 260;
  for (const [part, cx, cy, rx, ry] of zones) {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    if (dx * dx + dy * dy <= 1) return part;
  }
  // Forgiving second pass for fingertips near the edge of a zone.
  for (const [part, cx, cy, rx, ry] of zones) {
    const dx = (x - cx) / (rx * 1.28);
    const dy = (y - cy) / (ry * 1.28);
    if (dx * dx + dy * dy <= 1) return part;
  }
  return robotPartFromPoint(k, y / 260);
}

export function robotPartFromPoint(kind, fractionY) {
  const frac = Math.min(1, Math.max(0, Number(fractionY) || 0));
  if (frac < 0.5) return 'head';
  if (frac < 0.8) return 'belly';
  return 'footL';
}

export function robotAnimPart(kind, part) {
  const zones = ROBOT_ZONES[kind] || ROBOT_ZONES.nova;
  const names = new Set(zones.map((z) => z[0]));
  const raw = String(part || 'head');
  const base = raw.replace(/(L|R)$/, '');
  const candidates = [
    raw, base + 'L', base + 'R', base,
    raw.startsWith('acc') ? 'acc' : null,
    raw === 'acc' ? 'acc2' : null,
  ].filter(Boolean);
  for (const c of candidates) if (names.has(c)) return c;
  return 'head';
}
