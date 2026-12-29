let sheet,signals=[]
function cue(key){signals.push(key)}
function sprite(context,cx,cy,width,index,cols){
 context.save()
 context.imageSmoothingEnabled=false
 context.drawImage(sheet,index%cols*192,Math.floor(index/cols)*160,192,160,Math.round(cx-width/2),Math.round(cy-width*5/12),width,Math.round(width*5/6))
 context.restore()
}

const W = 960, H = 540, GOAL = 2500, MAX_TIME = 54, MAX_SHATTERS = 3;
const ORES = [
  { name: "IRON GEODE", base: 31, stress: 14, seam: 1.6, cFront: "#d95b26", cTop: "#ffb347", cSide: "#7a2312", glow: "#ff7b29" },
  { name: "SUNSTONE", base: 35, stress: 15, seam: 1.8, cFront: "#eab308", cTop: "#fef08a", cSide: "#854d0e", glow: "#fde047" },
  { name: "MYTHRIL PRISM", base: 33, stress: 12, seam: 1.65, cFront: "#06b6d4", cTop: "#a5f3fc", cSide: "#164e63", glow: "#38bdf8" },
  { name: "MAGMA HEART", base: 40, stress: 17, seam: 1.65, cFront: "#e11d48", cTop: "#fda4af", cSide: "#690a22", glow: "#fb7185" },
  { name: "OBSIDIAN CORE", base: 46, stress: 20, seam: 1.85, cFront: "#9333ea", cTop: "#e9d5ff", cSide: "#3b0764", glow: "#c084fc" }
];

let mode = "ready", t = 0, timeLeft = MAX_TIME, runTime = 0;
let banked = 0, shatters = 0, combo = 1, maxCombo = 1, bestIngot = 0, forgedCount = 0;
let aim = 1, seam = 0, holdDir = 0, holdT = 0;
let ore = null, queue = [], dropT = 0, overdrive = 0, strikeCd = 0;
let swingT = 0, bellowsT = 0, tongsT = 0, quenchFly = null, lossReason = "";
let shake = 0, flash = 0, flashCol = "#fff";
let parts = [], pops = [], waves = [], embers = [];
let scene = null;

function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }

function makeScene() {
  const stal = [], falls = [], chains = [], ridges = [], stones = [];
  for (let x = -10; x < W + 30; x += rnd(34, 58)) {
    stal.push({ x, w: rnd(22, 46), h: rnd(38, 95), skew: rnd(-10, 10) });
  }
  const fCount = rndi(2, 3);
  for (let i = 0; i < fCount; i++) {
    falls.push({ x: 110 + i * rnd(290, 360) + rnd(-35, 35), w: rnd(22, 38), spd: rnd(1.4, 2.2) });
  }
  for (let i = 0; i < 3; i++) {
    chains.push({ x: 185 + i * 290 + rnd(-25, 25), len: rnd(72, 118), ph: rnd(0, 6.28), brazier: i !== 1 });
  }
  for (let i = 0; i <= 16; i++) {
    ridges.push({ x: i * 64, y1: rnd(165, 235), y2: rnd(245, 305) });
  }
  for (let i = 0; i < 14; i++) {
    stones.push({ x: 96 + i * 56, w: 54, h: rnd(24, 34), shade: rndi(0, 2) });
  }
  embers = [];
  for (let i = 0; i < 34; i++) {
    embers.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.2, 3.2), vy: rnd(18, 52), vx: rnd(-12, 12), ph: rnd(0, 6.28) });
  }
  return { stal, falls, chains, ridges, stones, tint: rndi(0, 2) };
}

function makeOre(typeIdx) {
  const tpl = ORES[typeIdx];
  return { type: tpl, val: 0, stress: 0, strikes: 0, jitter: 0 };
}

function pullNextOre() {
  while (queue.length < 4) queue.push(rndi(0, ORES.length - 1));
  ore = makeOre(queue.shift());
  while (queue.length < 4) queue.push(rndi(0, ORES.length - 1));
  seam = (aim + rndi(1, 2)) % 3;
  dropT = 0.28;
}

function getRisk(stress) {
  if (stress <= 36) return 0;
  return Math.min(0.95, Math.pow((stress - 36) / 62, 1.28));
}

let orders=0;const demand=()=>[2,4,3,5,2,3][orders%6];function initRun() {orders=0;
  scene = makeScene();
  timeLeft = MAX_TIME; runTime = 0;
  banked = 0; shatters = 0; combo = 1; maxCombo = 1; bestIngot = 0; forgedCount = 0;
  aim = 1; holdDir = 0; holdT = 0; overdrive = 0; strikeCd = 0;
  swingT = 0; bellowsT = 0; tongsT = 0; quenchFly = null; lossReason = "";
  shake = 0; flash = 0; parts = []; pops = []; waves = []; queue = [];
  pullNextOre();
}

scene = makeScene();
pullNextOre();

function rRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function box3(ctx, x, y, w, h, dx, dy, cf, ct, cs) {
  ctx.fillStyle = ct;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + dx, y - dy);
  ctx.lineTo(x + w + dx, y - dy); ctx.lineTo(x + w, y);
  ctx.closePath(); ctx.fill();
  if (dx >= 0) {
    ctx.fillStyle = cs;
    ctx.beginPath();
    ctx.moveTo(x + w, y); ctx.lineTo(x + w + dx, y - dy);
    ctx.lineTo(x + w + dx, y + h - dy); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = cs;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + dx, y - dy);
    ctx.lineTo(x + dx, y + h - dy); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = cf;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(x, y, w, 2);
}

function plaque(ctx, x, y, w, h, borderCol, bg1, bg2) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  rRect(ctx, x + 3, y + 4, w, h, 8); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, bg1 || "#2a1f24");
  g.addColorStop(1, bg2 || "#161014");
  rRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = borderCol || "#7c5844"; ctx.stroke();
  ctx.fillStyle = "#b38b6d";
  const rv = 4;
  ctx.fillRect(x + 5, y + 5, rv, rv); ctx.fillRect(x + w - 9, y + 5, rv, rv);
  ctx.fillRect(x + 5, y + h - 9, rv, rv); ctx.fillRect(x + w - 9, y + h - 9, rv, rv);
  ctx.restore();
}

function txt(ctx, s, x, y, font, col, align, shadow) {
  ctx.save();
  ctx.font = font; ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  if (shadow !== false) {
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillText(s, x + 2, y + 2);
  }
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
  ctx.restore();
}

function addPart(x, y, vx, vy, r, life, col, grav) {
  if (parts.length < 220) parts.push({ x, y, vx, vy, r, life, max: life, col, grav: grav || 0 });
}

function addPop(s, x, y, col, big) {
  const off = (pops.length % 3) * 16;
  pops.push({ s, x, y: y - off, vy: -46, life: 0.95, max: 0.95, col, big: !!big });
}

function burst(x, y, n, cols, spd, grav) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), sp = rnd(spd * 0.3, spd);
    addPart(x, y, Math.cos(a) * sp, Math.sin(a) * sp - rnd(20, 70), rnd(2.2, 5.2), rnd(0.35, 0.8), cols[i % cols.length], grav);
  }
}

function tierName(st) {
  return st === 0 ? "RAW" : st < 2 ? "HEATED" : st < 4 ? "TEMPERED" : st < 6 ? "RADIANT" : "MYTHIC";
}

function doStrike() {
  if (!ore || dropT > 0.05 || quenchFly || strikeCd > 0) return;
  strikeCd = 0.11;
  swingT = 0.22;
  const fx = 424 + aim * 56, fy = 330;
  const preRisk = getRisk(ore.stress);
  if (preRisk > 0 && Math.random() < preRisk) {
    shatters++;cue("fail");
    combo = 1;
    shake = 16; flash = 0.28; flashCol = "#ff3b1f";
    waves.push({ x: 480, y: 332, r: 10, maxR: 125, life: 0.35, max: 0.35, col: "#ff4500" });
    burst(480, 332, 34, [ore.type.cTop, ore.type.cFront, "#332222", "#ff5500"], 260, 460);
    addPop("SHATTERED! -1 ANVIL", 480, 255, "#ff4d4d", true);
    if (shatters >= MAX_SHATTERS) {
      mode = "loss";
      lossReason = "THE MAGMA ANVIL SHATTERED!";
      return;
    }
    pullNextOre();
    return;
  }
  const hitSeam = aim === seam;cue(hitSeam?"ring":"hit");if(hitSeam)ore.marks=(ore.marks||0)+1;
  if (hitSeam) {
    combo = Math.min(10, combo + 1);
    if (combo > maxCombo) maxCombo = combo;
  } else {
    combo = Math.max(1, combo - 1);
  }
  const heatM = overdrive > 0 ? 1.55 : 1;
  const comboM = 1 + (combo - 1) * 0.13;
  const greedM = ore.stress > 36 ? 1 + ((ore.stress - 36) / 52) * 1.45 : 1;
  const gain = Math.round(ore.type.base * (1 + ore.strikes * 0.24) * (hitSeam ? ore.type.seam : 1) * comboM * heatM * greedM);
  ore.val += gain;
  ore.strikes++;
  ore.stress = Math.min(102, ore.stress + ore.type.stress * (hitSeam ? 0.81 : 1.32) + (overdrive > 0 ? 6 : 0));
  ore.jitter = 0.16;

  if (hitSeam) {
    seam = (seam + rndi(1, 2)) % 3;
    shake = 9; flash = 0.11; flashCol = "#ffe580";
    waves.push({ x: fx, y: fy, r: 8, maxR: 84, life: 0.26, max: 0.26, col: "#ffd700" });
    burst(fx, fy, 22, ["#fff7ae", "#facc15", ore.type.cTop], 230, 440);
    addPop("+$" + gain + " SEAM x" + combo + "!", fx, 265, "#fde047", true);
  } else {
    shake = 5;
    burst(fx, fy, 11, ["#ff9e44", ore.type.cFront, "#cbd5e1"], 165, 440);
    addPop("+$" + gain, fx, 272, "#fed7aa", false);
  }
}

function doQuench() {
  if (!ore || ore.val <= 0 || dropT > 0.05 || quenchFly) return;
  const done=ore.marks===demand();
   if(done) orders++;
   const v = done ? ore.val+160 : Math.floor(ore.val*.5);
   cue(done?"cash":"cool");
  quenchFly = { t: 0, dur: 0.26, val: v, tpl: ore.type, strikes: ore.strikes };
  tongsT = 0.3;
  banked += v;
  forgedCount++;
  if (v > bestIngot) bestIngot = v;
  burst(748, 362, 22, ["#e0f2fe", "#7dd3fc", "#ffffff", "#facc15"], 180, 120);
  for (let i = 0; i < 14; i++) addPart(rnd(720, 780), 362, rnd(-35, 35), rnd(-95, -35), rnd(6, 13), rnd(0.5, 0.95), "rgba(226,242,255,0.65)", -40);
  addPop("BANKED +$" + v + "!", 745, 285, "#4ade80", true);
  shake = 5;
  if (banked >= GOAL && orders>=5) {
    mode = "win";
    burst(480, 220, 45, ["#fde047", "#4ade80", "#38bdf8", "#fb7185"], 280, 220);
    return;
  }
  pullNextOre();
}

function doBellows() {cue("cool");
  if (!ore || dropT > 0.05 || quenchFly) return;
  bellowsT = 0.36;
  overdrive = 4.5;
  ore.stress = Math.min(96, ore.stress + 8);
  shake = 4;
  for (let i = 0; i < 18; i++) {
    addPart(235, 345, rnd(150, 320), rnd(-45, 20), rnd(3.5, 7), rnd(0.28, 0.55), i % 2 ? "#fde047" : "#f97316", -60);
  }
  addPop("OVERDRIVE x1.55!", 230, 278, "#fb923c", false);
}

function drawCrystal(ctx, cx, cy, sc, tpl, strikes, stress, animT) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  const pulse = 0.5 + 0.5 * Math.sin(animT * 9);
  const rg = ctx.createRadialGradient(0, -14, 4, 0, -14, 46);
  rg.addColorStop(0, tpl.glow);
  rg.addColorStop(1, "rgba(255,100,0,0)");
  ctx.globalAlpha = 0.38 + Math.min(0.45, strikes * 0.07) + (stress > 40 ? pulse * 0.15 : 0);
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(0, -14, 46, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  if (strikes === 0) {
    box3(ctx, -24, -22, 26, 22, 7, 7, "#4a3b39", "#695552", "#2c2220");
    box3(ctx, -4, -30, 26, 30, 8, 8, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -16, -14, 18, 14, 5, 5, tpl.cFront, tpl.cTop, tpl.cSide);
  } else if (strikes <= 2) {
    box3(ctx, -26, -24, 20, 24, 6, 7, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -10, -38, 22, 38, 8, 9, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, 10, -26, 16, 26, 6, 7, tpl.cFront, tpl.cTop, tpl.cSide);
  } else if (strikes <= 4) {
    box3(ctx, -28, -28, 18, 28, 7, 8, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -12, -48, 24, 48, 9, 10, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, 10, -34, 18, 34, 7, 8, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -5, -56, 10, 10, 6, 6, "#ffffff", tpl.cTop, tpl.cFront);
  } else {
    const bob = Math.sin(animT * 8) * 3;
    ctx.translate(0, bob);
    box3(ctx, -30, -32, 20, 30, 7, 8, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -13, -54, 26, 52, 9, 11, tpl.cFront, "#ffffff", tpl.cSide);
    box3(ctx, 11, -38, 19, 36, 7, 8, tpl.cFront, tpl.cTop, tpl.cSide);
    box3(ctx, -7, -65, 14, 13, 6, 7, "#fffbeb", "#ffffff", tpl.cTop);
  }

  if (stress > 36) {
    const sev = (stress - 36) / 64;
    ctx.strokeStyle = sev > 0.55 ? "#ffffff" : "#fde047";
    ctx.lineWidth = 1.6 + sev * 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, -32); ctx.lineTo(-1, -20); ctx.lineTo(-10, -10); ctx.lineTo(-3, -2);
    if (sev > 0.3) { ctx.moveTo(9, -28); ctx.lineTo(3, -16); ctx.lineTo(13, -6); }
    if (sev > 0.6) { ctx.moveTo(-19, -22); ctx.lineTo(-11, -15); ctx.lineTo(6, -36); }
    ctx.stroke();
  }
  ctx.restore();
}

function drawBg(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  const palettes = [
    ["#14060b", "#2d0c14", "#591911", "#8c280f"],
    ["#100814", "#271022", "#541a18", "#882912"],
    ["#160807", "#33110d", "#5f1d10", "#922e10"]
  ][scene.tint];
  sky.addColorStop(0, palettes[0]);
  sky.addColorStop(0.45, palettes[1]);
  sky.addColorStop(0.8, palettes[2]);
  sky.addColorStop(1, palettes[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const moonG = ctx.createRadialGradient(480, 290, 20, 480, 290, 340);
  moonG.addColorStop(0, overdrive > 0 ? "rgba(255,150,40,0.34)" : "rgba(255,90,20,0.22)");
  moonG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonG;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#220b10";
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let i = 0; i < scene.ridges.length; i++) ctx.lineTo(scene.ridges[i].x, scene.ridges[i].y1);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  for (let i = 0; i < scene.falls.length; i++) {
    const f = scene.falls[i];
    const lg = ctx.createLinearGradient(f.x, 150, f.x + f.w, 150);
    lg.addColorStop(0, "#b91c1c"); lg.addColorStop(0.5, "#fde047"); lg.addColorStop(1, "#b91c1c");
    ctx.fillStyle = lg;
    ctx.fillRect(f.x, 165, f.w, 330);
    ctx.fillStyle = "#fff7ae";
    for (let k = 0; k < 7; k++) {
      const yy = 165 + ((t * 110 * f.spd + k * 48) % 315);
      ctx.fillRect(f.x + f.w * 0.28, yy, f.w * 0.44, 18);
    }
  }

  ctx.fillStyle = "#17070c";
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let i = 0; i < scene.ridges.length; i++) ctx.lineTo(scene.ridges[i].x, scene.ridges[i].y2);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  const urgency = mode === "play" ? 1 - Math.max(0, timeLeft) / MAX_TIME : (mode === "loss" && timeLeft <= 0 ? 1.08 : 0.18);
  const lavaY = 488 - urgency * 96;
  const lavaG = ctx.createLinearGradient(0, lavaY, 0, H);
  lavaG.addColorStop(0, "#fde047");
  lavaG.addColorStop(0.18, "#f97316");
  lavaG.addColorStop(0.65, "#dc2626");
  lavaG.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = lavaG;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) {
    const wy = lavaY + Math.sin(x * 0.03 + t * 3.8) * 5 + Math.cos(x * 0.07 - t * 2.4) * 3;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  for (let i = 0; i < scene.chains.length; i++) {
    const c = scene.chains[i];
    const sw = Math.sin(t * 1.7 + c.ph) * 6;
    ctx.strokeStyle = "#3a2a2d"; ctx.lineWidth = 4;
    for (let y = 0; y < c.len; y += 12) {
      const cx = c.x + sw * (y / c.len);
      ctx.strokeRect(cx - 3, y, 6, 9);
    }
    if (c.brazier) {
      const bx = c.x + sw, by = c.len + 6;
      box3(ctx, bx - 16, by, 32, 12, 5, 4, "#3f2e32", "#5c454a", "#24191c");
      const fl = 10 + Math.sin(t * 13 + i) * 3;
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(bx - 11, by); ctx.lineTo(bx, by - fl - 8); ctx.lineTo(bx + 11, by); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx, by - fl); ctx.lineTo(bx + 5, by); ctx.fill();
    }
  }

  for (let i = 0; i < scene.stal.length; i++) {
    const s = scene.stal[i];
    ctx.fillStyle = "#190b10";
    ctx.beginPath();
    ctx.moveTo(s.x, 0); ctx.lineTo(s.x + s.w, 0);
    ctx.lineTo(s.x + s.w * 0.5 + s.skew, s.h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2f151b";
    ctx.beginPath();
    ctx.moveTo(s.x, 0); ctx.lineTo(s.x + s.w * 0.45, 0);
    ctx.lineTo(s.x + s.w * 0.5 + s.skew, s.h); ctx.closePath(); ctx.fill();
  }

  for (let i = 0; i < embers.length; i++) {
    const e = embers[i];
    ctx.fillStyle = i % 3 === 0 ? "#fde047" : "#fb923c";
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 5 + e.ph);
    ctx.fillRect(e.x, e.y, e.r, e.r);
  }
  ctx.globalAlpha = 1;

  box3(ctx, 84, 418, 792, 122, 16, 16, "#281d22", "#3f3037", "#171014");
  const scols = [["#33252b", "#4c3942", "#1e1519"], ["#2d2026", "#45333b", "#1a1216"], ["#382930", "#543f48", "#20171b"]];
  for (let i = 0; i < scene.stones.length; i++) {
    const st = scene.stones[i], cc = scols[st.shade];
    box3(ctx, st.x, 414, st.w, st.h, 10, 10, cc[0], cc[1], cc[2]);
  }
}

function drawStations(ctx) {
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath(); ctx.ellipse(195, 414, 72, 13, 0, 0, Math.PI * 2); ctx.fill();
  box3(ctx, 132, 290, 96, 122, 14, 12, "#3b282a", "#543a3d", "#241719");
  box3(ctx, 142, 220, 48, 72, 10, 9, "#2d2023", "#433135", "#1b1214");
  ctx.fillStyle = "#160808";
  ctx.fillRect(150, 324, 62, 62);
  const fH = 26 + Math.sin(t * 15) * 6 + (overdrive > 0 ? 16 : 0);
  ctx.fillStyle = overdrive > 0 ? "#38bdf8" : "#ea580c";
  ctx.fillRect(154, 384 - fH, 54, fH);
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(164, 384 - fH * 0.7, 34, fH * 0.7);

  const comp = bellowsT > 0 ? Math.sin((bellowsT / 0.36) * Math.PI) * 16 : (overdrive > 0 ? Math.sin(t * 14) * 3 : 0);
  box3(ctx, 194, 366, 56, 10, 8, 6, "#5c3a21", "#7c5130", "#3a2312");
  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(198, 344 + comp * 0.7, 46, 24 - comp * 0.7);
  box3(ctx, 192, 336 + comp, 58, 10, 8, 6, "#6b4427", "#8f5d38", "#422815");
  box3(ctx, 248, 358, 22, 8, 4, 4, "#52525b", "#71717a", "#27272a");

  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath(); ctx.ellipse(752, 414, 66, 13, 0, 0, Math.PI * 2); ctx.fill();
  box3(ctx, 696, 352, 92, 62, 14, 12, "#4a3020", "#69452f", "#2e1c12");
  ctx.fillStyle = "#3f3f46";
  ctx.fillRect(694, 364, 96, 7); ctx.fillRect(694, 394, 96, 7);
  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.moveTo(702, 352); ctx.lineTo(714, 341); ctx.lineTo(796, 341); ctx.lineTo(784, 352);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(186,230,253,0.65)";
  const wx = 716 + ((t * 28) % 52);
  ctx.fillRect(wx, 345, 22, 3);

  box3(ctx, 810, 392, 98, 22, 12, 10, "#3f333a", "#5c4b54", "#241d21");
  const ingots = Math.min(15, Math.floor(banked / 170));
  for (let i = 0; i < ingots; i++) {
    const row = Math.floor(i / 3), col = i % 3;
    const ix = 818 + col * 27 + (row % 2) * 4, iy = 382 - row * 11;
    box3(ctx, ix, iy, 22, 10, 5, 5, "#eab308", "#fef08a", "#a16207");
  }
}

function drawDwarf(ctx) {
   const f=swingT>0?Math.min(11,Math.floor(5+(0.22-swingT)*30)):0;
   const cx=374+(aim-1)*56
   ctx.fillStyle="#25182a";ctx.fillRect(216,381,252,19);ctx.fillStyle="#745260";ctx.fillRect(216,379,252,4)
   ctx.fillStyle="#140f19";ctx.beginPath();ctx.ellipse(cx,382,65,8,0,0,7);ctx.fill()
   sprite(ctx,cx,284,334,f,4)
  }
function drawAnvilAndOre(ctx) {
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.beginPath(); ctx.ellipse(480, 418, 95, 15, 0, 0, Math.PI * 2); ctx.fill();

  box3(ctx, 410, 392, 140, 26, 14, 11, "#272226", "#3d363b", "#151215");
  box3(ctx, 430, 362, 100, 32, 12, 10, "#3f3f46", "#52525b", "#18181b");
  const runeGlow = Math.min(1, (combo - 1) / 6);
  ctx.fillStyle = runeGlow > 0.4 ? "#fde047" : "#ea580c";
  ctx.globalAlpha = 0.45 + runeGlow * 0.55;
  ctx.fillRect(464, 372, 32, 12);
  ctx.globalAlpha = 1;

  box3(ctx, 392, 336, 176, 28, 16, 13, "#52525b", "#9ca3af", "#27272a");
  box3(ctx, 568, 342, 34, 18, 12, 10, "#52525b", "#9ca3af", "#27272a");

  if (quenchFly) {
    const p = quenchFly.t / quenchFly.dur;
    const qx = 480 + (748 - 480) * p;
    const qy = 336 + (350 - 336) * p - Math.sin(p * Math.PI) * 95;
    drawCrystal(ctx, qx, qy, 0.88, quenchFly.tpl, quenchFly.strikes, 0, t);
  } else if (ore) {
    const dropOff = dropT > 0 ? (dropT / 0.28) * -130 : 0;
    const vib = ore.stress > 38 ? Math.sin(t * 55) * ((ore.stress - 36) * 0.06) : 0;
    const jx = ore.jitter > 0 ? Math.sin(t * 80) * 4 : 0;
    const sc = 1 - (ore.jitter > 0 ? 0.08 : 0);
    drawCrystal(ctx, 480 + vib + jx, 336 + dropOff, sc, ore.type, ore.strikes, ore.stress, t);
  }

  if (mode === "play" && ore && !quenchFly) {
    for (let i = 0; i < 3; i++) {
      const fx = 424 + i * 56, fy = 282;
      if (i === seam) {
        const b = Math.sin(t * 11) * 4;
        ctx.save();
        ctx.translate(fx, fy + b);
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(11, 0); ctx.lineTo(0, 13); ctx.lineTo(-11, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
      }
      if (i === aim) {
        ctx.save();
        ctx.strokeStyle = i === seam ? "#4ade80" : "#f8fafc";
        ctx.lineWidth = 2.5;
        const s = 17;
        ctx.beginPath();
        ctx.moveTo(fx - s, fy - s + 6); ctx.lineTo(fx - s, fy - s); ctx.lineTo(fx - s + 6, fy - s);
        ctx.moveTo(fx + s - 6, fy - s); ctx.lineTo(fx + s, fy - s); ctx.lineTo(fx + s, fy - s + 6);
        ctx.moveTo(fx - s, fy + s - 6); ctx.lineTo(fx - s, fy + s); ctx.lineTo(fx - s + 6, fy + s);
        ctx.moveTo(fx + s - 6, fy + s); ctx.lineTo(fx + s, fy + s); ctx.lineTo(fx + s, fy + s - 6);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function drawFX(ctx) {
  for (let i = 0; i < waves.length; i++) {
    const w = waves[i], p = 1 - w.life / w.max;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = w.col;
    ctx.lineWidth = 4 * (1 - p) + 1;
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r + (w.maxR - w.r) * p, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < parts.length; i++) {
    const pt = parts[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.col;
    ctx.fillRect(pt.x - pt.r * 0.5, pt.y - pt.r * 0.5, pt.r, pt.r);
    ctx.restore();
  }
  for (let i = 0; i < pops.length; i++) {
    const pp = pops[i];
    ctx.save();
    ctx.globalAlpha = Math.min(1, (pp.life / pp.max) * 1.4);
    txt(ctx, pp.s, pp.x, pp.y, pp.big ? "900 18px sans-serif" : "bold 15px sans-serif", pp.col, "center", true);
    ctx.restore();
  }
}

function drawAnvilHeart(ctx, cx, cy, intact) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = intact ? "#f59e0b" : "#3f3f46";
  ctx.beginPath();
  ctx.moveTo(-13, -7); ctx.lineTo(10, -7); ctx.lineTo(16, -2); ctx.lineTo(9, 2);
  ctx.lineTo(7, 9); ctx.lineTo(-9, 9); ctx.lineTo(-7, 2); ctx.lineTo(-13, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = intact ? "#fef08a" : "#52525b";
  ctx.lineWidth = 1.5; ctx.stroke();
  if (!intact) {
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, -7); ctx.lineTo(2, 1); ctx.lineTo(-2, 9); ctx.stroke();
  }
  ctx.restore();
}

function drawHUD(ctx) {
  plaque(ctx,302,94,356,66,"#ca974c");
  txt(ctx,"ORDER  "+Math.min(5,orders)+"/5     PERFECT HITS",480,111,"bold 14px monospace","#fff1bd","center");
  const count=ore?.marks||0,target=demand();
  for(let j=0;j<target;j++){ctx.fillStyle=j<count?"#ffda4a":"#554054";ctx.fillRect(330+j*32,129,24,13)}
  txt(ctx,count===target?"QUENCH NOW":count>target?"RECYCLE":(target-count)+" MORE",631,136,"bold 15px monospace",count===target?"#59ffcf":"#fff","right");

  plaque(ctx, 18, 12, 292, 58, "#ca8a04");
  txt(ctx, "VAULT GOAL", 32, 28, "bold 12px monospace", "#fcd34d", "left");
  txt(ctx, "$" + banked + " / $" + GOAL, 296, 28, "900 16px monospace", "#fef08a", "right");
  rRect(ctx, 32, 43, 264, 15, 6);
  ctx.fillStyle = "#0f0a0c"; ctx.fill();
  const gp = Math.min(1, banked / GOAL);
  if (gp > 0) {
    rRect(ctx, 33, 44, Math.max(8, 262 * gp), 13, 5);
    ctx.fillStyle = "#eab308"; ctx.fill();
  }

  const lowT = timeLeft < 12;
  plaque(ctx, 334, 12, 292, 58, lowT ? "#ef4444" : "#7c5844");
  txt(ctx, "ERUPTION", 348, 28, "bold 12px monospace", lowT ? "#fca5a5" : "#d6d3d1", "left");
  txt(ctx, timeLeft.toFixed(1) + "s", 468, 28, "900 17px monospace", lowT && Math.sin(t * 14) > 0 ? "#ef4444" : "#ffffff", "right");
  rRect(ctx, 348, 43, 120, 14, 5);
  ctx.fillStyle = "#0f0a0c"; ctx.fill();
  rRect(ctx, 349, 44, Math.max(4, 118 * Math.max(0, timeLeft / MAX_TIME)), 12, 4);
  ctx.fillStyle = lowT ? "#ef4444" : "#fb923c"; ctx.fill();

  txt(ctx, "ANVIL", 552, 26, "bold 11px monospace", "#d6d3d1", "center");
  for (let i = 0; i < MAX_SHATTERS; i++) {
    drawAnvilHeart(ctx, 514 + i * 38, 49, i < MAX_SHATTERS - shatters);
  }

  plaque(ctx, 650, 12, 292, 58, combo >= 4 ? "#eab308" : "#7c5844");
  txt(ctx, "SEAM COMBO", 666, 28, "bold 12px monospace", "#cbd5e1", "left");
  txt(ctx, "x" + combo, 790, 29, "900 21px sans-serif", combo >= 3 ? "#fde047" : "#f8fafc", "right");
  txt(ctx, "HEAT", 814, 28, "bold 12px monospace", "#cbd5e1", "left");
  txt(ctx, overdrive > 0 ? "x1.55!" : "x1.0", 928, 28, "900 16px monospace", overdrive > 0 ? "#38bdf8" : "#a8a29e", "right");
  rRect(ctx, 666, 44, 262, 12, 5);
  ctx.fillStyle = "#0f0a0c"; ctx.fill();
  if (overdrive > 0) {
    rRect(ctx, 667, 45, Math.max(6, 260 * (overdrive / 4.5)), 10, 4);
    ctx.fillStyle = "#38bdf8"; ctx.fill();
  }

  plaque(ctx, 18, 84, 102, 166, "#574138");
  txt(ctx, "ORE CHUTE", 69, 101, "bold 11px monospace", "#d6d3d1", "center");
  for (let i = 0; i < 3; i++) {
    const qt = ORES[queue[i]];
    drawCrystal(ctx, 69, 146 + i * 44, 0.44, qt, 1, 0, t + i);
  }

  plaque(ctx, 18, 460, 236, 66, overdrive > 0 ? "#38bdf8" : "#6b4c3b");
  txt(ctx, "[UP] BELLOWS", 136, 481, "900 14px monospace", overdrive > 0 ? "#7dd3fc" : "#fed7aa", "center");
  txt(ctx, overdrive > 0 ? "OVERDRIVE ACTIVE (" + overdrive.toFixed(1) + "s)" : "Boost Gain x1.55 (+Heat)", 136, 504, "bold 12px sans-serif", "#cbd5e1", "center");

  const risk = ore ? Math.round(getRisk(ore.stress) * 100) : 0;
  const rCol = risk === 0 ? "#4ade80" : risk < 30 ? "#facc15" : risk < 60 ? "#fb923c" : "#ef4444";
  const rLbl = risk === 0 ? "0% SAFE" : risk < 30 ? risk + "% RISKY" : risk < 60 ? risk + "% DANGER!" : risk + "% CRITICAL!!";
  plaque(ctx, 272, 450, 416, 76, risk >= 30 ? rCol : "#85624c");
  if (ore) {
    txt(ctx, tierName(ore.strikes) + " " + ore.type.name, 288, 469, "900 13px monospace", ore.type.cTop, "left");
    txt(ctx, "ORE: $" + ore.val, 672, 469, "900 17px monospace", "#fef08a", "right");
  }
  rRect(ctx, 288, 483, 384, 15, 6);
  ctx.fillStyle = "#090608"; ctx.fill();
  const stPct = ore ? Math.min(1, ore.stress / 100) : 0;
  if (stPct > 0) {
    rRect(ctx, 289, 484, Math.max(8, 382 * stPct), 13, 5);
    ctx.fillStyle = rCol; ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(288 + 384 * 0.36, 482, 2, 17);
  txt(ctx, "NEXT STRIKE: " + rLbl, 288, 512, "bold 12px monospace", rCol, "left");
  txt(ctx, "[<-/->] AIM  [SPACE] HAMMER", 672, 512, "bold 11px monospace", "#e2e8f0", "right");

  const canBank = ore && ore.val > 0;
  plaque(ctx, 706, 460, 236, 66, canBank ? "#22c55e" : "#574c46");
  txt(ctx, "[DOWN] QUENCH", 824, 481, "900 14px monospace", canBank ? "#86efac" : "#a8a29e", "center");
  txt(ctx, canBank ? (ore.marks===demand()?"ORDER  +$"+(ore.val+160):"RECYCLE FOR HALF") : "Hammer Ore First", 824, 504, "bold 13px sans-serif", canBank ? "#fef08a" : "#78716c", "center");
}

function drawOverlay(ctx) {
  ctx.fillStyle = "rgba(10, 4, 8, 0.62)";
  ctx.fillRect(0, 0, W, H);

  if (mode === "ready") {
    plaque(ctx, 170, 54, 620, 432, "#eab308", "#2b191e", "#140b0e");
    sprite(ctx,255,135,116,Math.floor(t*20)%12,4);
    drawCrystal(ctx, 695, 152, 1.05, ORES[4], 4, 0, t + 1.5);

    txt(ctx, "VOLCANIC FORGE ACTION", 480, 92, "bold 13px monospace", "#fb923c", "center");
    txt(ctx, "MAGMA ANVIL", 480, 134, "900 50px sans-serif", "#fde047", "center");
    txt(ctx, "Strike for Glory — or Quench Before It Shatters!", 480, 174, "bold 16px sans-serif", "#fed7aa", "center");

    rRect(ctx, 210, 198, 540, 56, 8);
    ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.fill();
    txt(ctx, "5 ORDERS + $2,500 BEFORE THE 54s ERUPTION", 480, 217, "bold 15px sans-serif", "#4ade80", "center");
    txt(ctx, "Match the exact number of gold hits. Three breaks end the run.", 480, 239, "13px sans-serif", "#e2e8f0", "center");

    const rows = [
      ["[LEFT / RIGHT]", "Aim Hammer at the Golden Seam for Combo Multipliers"],
      ["[SPACE]", "Hammer Ore (+Value & Tier, raises Shatter Risk)"],
      ["[UP]", "Pump Bellows for x1.55 Overdrive Gain (+Heat Stress)"],
      ["[DOWN]", "Quench at exact gold hit count for an order"]
    ];
    for (let i = 0; i < rows.length; i++) {
      const ry = 282 + i * 34;
      rRect(ctx, 210, ry - 13, 146, 26, 5);
      ctx.fillStyle = "#3f292b"; ctx.fill();
      txt(ctx, rows[i][0], 283, ry, "bold 13px monospace", "#fde047", "center");
      txt(ctx, rows[i][1], 370, ry, "14px sans-serif", "#f8fafc", "left");
    }

    const blink = 0.65 + 0.35 * Math.sin(t * 7);
    ctx.globalAlpha = blink;
    rRect(ctx, 315, 422, 330, 44, 8);
    ctx.fillStyle = "#ca8a04"; ctx.fill();
    ctx.globalAlpha = 1;
    txt(ctx, "PRESS [SPACE] TO FORGE", 480, 444, "900 19px monospace", "#ffffff", "center");
    return;
  }

  const win = mode === "win";
  plaque(ctx, 220, 96, 520, 348, win ? "#22c55e" : "#ef4444", "#28191e", "#130b0e");
  drawCrystal(ctx, 480, 178, 1.1, win ? ORES[1] : ORES[3], win ? 6 : 1, win ? 0 : 88, t);
  txt(ctx, win ? "MASTER FORGEMASTER!" : "FORGE LOST TO THE CALDERA", 480, 218, "900 28px sans-serif", win ? "#4ade80" : "#f87171", "center");
  txt(ctx, win ? "You filled the Dwarven Vault before eruption!" : (lossReason || "The volcano overwhelmed your forge!"), 480, 250, "15px sans-serif", "#e2e8f0", "center");

  const stats = [
    "Vault Gold: $" + banked + " / $" + GOAL,
    "Time: " + runTime.toFixed(1) + "s   |   Ores Banked: " + forgedCount,
    "Best Ingot: $" + bestIngot + "   |   Max Seam Combo: x" + maxCombo
  ];
  for (let i = 0; i < stats.length; i++) {
    txt(ctx, stats[i], 480, 290 + i * 28, "bold 15px monospace", "#fde047", "center");
  }

  rRect(ctx, 305, 378, 350, 44, 8);
  ctx.fillStyle = win ? "#16a34a" : "#dc2626"; ctx.fill();
  txt(ctx, "PRESS [SPACE] TO PLAY AGAIN", 480, 400, "900 18px monospace", "#ffffff", "center");
}

function frame(ctx, dt, keys, pressed) {
  const d = Math.min(0.05, Math.max(0.001, +dt || 0.016));
  t += d;

  const hasP = (k) => pressed && pressed.has(k);
  const hasK = (k) => keys && keys.has(k);

  for (let i = 0; i < embers.length; i++) {
    const e = embers[i];
    e.y -= e.vy * d;
    e.x += (e.vx + Math.sin(t * 2 + e.ph) * 10) * d;
    if (e.y < -10) { e.y = H + 8; e.x = rnd(0, W); }
  }

  let startedNow = false;
  if (mode !== "play" && hasP("Space")) {
    initRun();
    mode = "play";
    startedNow = true;
  }

  if (mode === "play") {
    runTime += d;
    timeLeft -= d;
    if (timeLeft <= 0) {
      timeLeft = 0;
      mode = "loss";
      lossReason = "THE VOLCANO ERUPTED!";
      shake = 18;
      burst(480, 430, 45, ["#fde047", "#f97316", "#ef4444"], 300, 180);
    } else {
      if (dropT > 0) dropT = Math.max(0, dropT - d);
      if (overdrive > 0) overdrive = Math.max(0, overdrive - d);
      if (strikeCd > 0) strikeCd = Math.max(0, strikeCd - d);
      if (swingT > 0) swingT = Math.max(0, swingT - d);
      if (bellowsT > 0) bellowsT = Math.max(0, bellowsT - d);
      if (tongsT > 0) tongsT = Math.max(0, tongsT - d);
      if (ore && ore.jitter > 0) ore.jitter = Math.max(0, ore.jitter - d);
      if (quenchFly) {
        quenchFly.t += d;
        if (quenchFly.t >= quenchFly.dur) quenchFly = null;
      }

      if (hasP("ArrowLeft")) { aim = Math.max(0, aim - 1); holdDir = -1; holdT = 0.16; }
      else if (hasP("ArrowRight")) { aim = Math.min(2, aim + 1); holdDir = 1; holdT = 0.16; }
      else if (holdDir === -1 && hasK("ArrowLeft")) {
        holdT -= d;
        if (holdT <= 0) { aim = Math.max(0, aim - 1); holdT = 0.12; }
      } else if (holdDir === 1 && hasK("ArrowRight")) {
        holdT -= d;
        if (holdT <= 0) { aim = Math.min(2, aim + 1); holdT = 0.12; }
      } else {
        holdDir = 0;
      }

      if (!startedNow) {
        if (hasP("ArrowUp")) doBellows();
        if (hasP("ArrowDown")) doQuench();
        else if (hasP("Space")) doStrike();
      }
    }
  }

  if (shake > 0) shake = Math.max(0, shake - d * 38);
  if (flash > 0) flash = Math.max(0, flash - d);

  for (let i = parts.length - 1; i >= 0; i--) {
    const pt = parts[i];
    pt.life -= d;
    if (pt.life <= 0) { parts.splice(i, 1); continue; }
    pt.vy += pt.grav * d;
    pt.x += pt.vx * d;
    pt.y += pt.vy * d;
    if (pt.grav > 0 && pt.y > 412) { pt.y = 412; pt.vy *= -0.42; pt.vx *= 0.72; }
  }
  for (let i = waves.length - 1; i >= 0; i--) {
    waves[i].life -= d;
    if (waves[i].life <= 0) waves.splice(i, 1);
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    const pp = pops[i];
    pp.life -= d;
    pp.y += pp.vy * d;
    pp.vy *= 0.94;
    if (pp.life <= 0) pops.splice(i, 1);
  }

  ctx.save();
  const rumbles = mode === "play" && timeLeft < 10 ? (10 - timeLeft) * 0.25 : 0;
  const totShake = shake + rumbles;
  if (totShake > 0.2) ctx.translate(rnd(-totShake, totShake), rnd(-totShake, totShake));

  drawBg(ctx);
  drawStations(ctx);
  drawDwarf(ctx);
  drawAnvilAndOre(ctx);
  drawFX(ctx);
  ctx.restore();

  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.35, flash * 1.4);
    ctx.fillStyle = flashCol;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  if (mode === "play") drawHUD(ctx);
  else drawOverlay(ctx);

  return mode;
}