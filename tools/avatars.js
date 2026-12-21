const fs = require('fs');
const path = require('path');

const SPRITES = {
  alien: ['#d6457a', [
    '..#......#..',
    '...#....#...',
    '..########..',
    '.##.####.##.',
    '############',
    '#.########.#',
    '#.#......#.#',
    '...##..##...',
  ]],
  runner: ['#1f9bd1', [
    '....###.....',
    '...#####....',
    '....###.....',
    '..######.#..',
    '.#.####.#...',
    '#..####.....',
    '...#..##....',
    '..##...##...',
    '.##.....#...',
  ]],
  wagon: ['#e0762b', [
    '...######...',
    '..########..',
    '.##########.',
    '.##########.',
    '############',
    '############',
    '.##......##.',
    '#..#....#..#',
    '.##......##.',
  ]],
  dino: ['#0d9488', [
    '......#####.',
    '......#.###.',
    '......#####.',
    '......###...',
    '#....#####..',
    '##..#####.#.',
    '.#######....',
    '..#####.....',
    '...#..#.....',
    '...##.##....',
  ]],
  rocket: ['#2f855a', [
    '.....##.....',
    '....####....',
    '....####....',
    '...##..##...',
    '...######...',
    '...######...',
    '..########..',
    '.##.####.##.',
    '.#..#..#..#.',
    '....#..#....',
  ]],
  robot: ['#7c3aed', [
    '.....##.....',
    '..########..',
    '..#.####.#..',
    '..########..',
    '...#....#...',
    '.##########.',
    '#.########.#',
    '..########..',
    '..##....##..',
  ]],
  saucer: ['#0891b2', [
    '....####....',
    '...######...',
    '..##.##.##..',
    '############',
    '.#.##.##.#..',
    '..########..',
    '...#....#...',
    '..#......#..',
  ]],
  joystick: ['#b7791f', [
    '.....###....',
    '....#####...',
    '.....###....',
    '......#.....',
    '......#.....',
    '.##...#..##.',
    '############',
    '############',
    '.##########.',
  ]],
  heart: ['#e11d48', [
    '.###....###.',
    '#####..#####',
    '############',
    '############',
    '.##########.',
    '..########..',
    '...######...',
    '....####....',
    '.....##.....',
  ]],
  cat: ['#8a4fd3', [
    '.#........#.',
    '.##......##.',
    '.##########.',
    '##.######.##',
    '############',
    '####.##.####',
    '.##########.',
    '..#......#..',
  ]],
};

function outline(rows) {
  const on = (x, y) => rows[y] && rows[y][x] === '#';
  const edges = new Map();
  const add = (a, b) => { const k = a.join(); (edges.get(k) || edges.set(k, []).get(k)).push(b); };
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '#') return;
    if (!on(x, y - 1)) add([x, y], [x + 1, y]);
    if (!on(x + 1, y)) add([x + 1, y], [x + 1, y + 1]);
    if (!on(x, y + 1)) add([x + 1, y + 1], [x, y + 1]);
    if (!on(x - 1, y)) add([x, y + 1], [x, y]);
  }));
  const loops = [];
  for (;;) {
    const startKey = [...edges.keys()].find((k) => edges.get(k).length);
    if (!startKey) break;
    const loop = [startKey.split(',').map(Number)];
    let prev = null;
    for (;;) {
      const cur = loop[loop.length - 1];
      const outs = edges.get(cur.join());
      let pickI = 0;
      if (outs.length > 1 && prev) {
        const d = [cur[0] - prev[0], cur[1] - prev[1]];
        pickI = outs.findIndex((o) => (o[0] - cur[0]) === -d[1] && (o[1] - cur[1]) === d[0]);
        if (pickI < 0) pickI = 0;
      }
      const next = outs.splice(pickI, 1)[0];
      prev = cur;
      if (next.join() === loop[0].join()) break;
      loop.push(next);
    }
    loops.push(loop.filter((p, k) => {
      const a = loop[(k - 1 + loop.length) % loop.length], b = loop[(k + 1) % loop.length];
      return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
    }));
  }
  return loops;
}

function svg(color, rows) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const f = (n) => +n.toFixed(3);
  const corners = (pts, cap) => {
    const n = pts.length;
    const out = [];
    pts.forEach((p, k) => {
      const a = pts[(k - 1 + n) % n], b = pts[(k + 1) % n];
      const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const r = Math.min(cap, la / 2, lb / 2);
      out.push([[p[0] + (a[0] - p[0]) / la * r, p[1] + (a[1] - p[1]) / la * r], p, [p[0] + (b[0] - p[0]) / lb * r, p[1] + (b[1] - p[1]) / lb * r]]);
    });
    return out;
  };
  const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
  const d = outline(rows).map((pts) => {
    let cut = [];
    corners(pts, 0.5).forEach(([p1, , p2]) => { if (!cut.length || !same(cut[cut.length - 1], p1)) cut.push(p1); cut.push(p2); });
    if (same(cut[0], cut[cut.length - 1])) cut.pop();
    cut = cut.filter((p, k) => {
      const a = cut[(k - 1 + cut.length) % cut.length], b = cut[(k + 1) % cut.length];
      return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6;
    });
    return corners(cut, 0.35).map(([p1, p, p2], k) => `${k ? 'L' : 'M'}${f(p1[0])} ${f(p1[1])}Q${f(p[0])} ${f(p[1])} ${f(p2[0])} ${f(p2[1])}`).join('') + 'Z';
  }).join('');
  const side = Math.max(w, h) + 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f((w - side) / 2)} ${f((h - side) / 2)} ${side} ${side}" width="${side * 8}" height="${side * 8}"><path fill="${color}" fill-rule="evenodd" d="${d}"/></svg>\n`;
}

const dir = path.join(__dirname, '..', 'public', 'avatars');
fs.mkdirSync(dir, { recursive: true });
for (const [name, [color, rows]] of Object.entries(SPRITES)) fs.writeFileSync(path.join(dir, `${name}.svg`), svg(color, rows));
console.log(Object.keys(SPRITES).join(' '));
