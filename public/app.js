/* app.js – Luften. Luftens egenskaper och sammansättning, åk 4–6
   (Lgr22 KE.4-6.1.4). Allt ritas i kod, ingen bildfil och ingen talsyntes –
   bara förinspelade mp3-filer via window.__rost. */
(function () {
'use strict';
const D = window.LF;
const $ = (s) => document.querySelector(s);

const S = { niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0, klar: false, ljud: true, ratt: false };

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}
function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten (samma figur som i hela familjen) ---------- */
function kotten(uttryck) {
  const mun = {
    glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
    hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
    nyfiken: 'M46 64 a10 10 0 0 0 20 0'
  }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- canvas ---------- */
let duk, ctx, scen;
function layout() {
  if (!scen) return;
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
}

function rita(w, h) {
  ctx.clearRect(0, 0, w, h);
  const typ = D.nivaer[S.niva].scen;
  if (typ === 'kalla') ritaKalla(w, h);
  else if (typ === 'forbranning') ritaForn(w, h);
  else ritaMiljo(w, h);
}

/* Nivå 1: luftens sammansättning som en cirkel med tre delar. */
function ritaBlandning(w, h) {
  const r = Math.min(w * 0.30, h * 0.40);
  const cx = w * 0.40, cy = h * 0.52;
  const delar = [
    { andel: 0.78, farg: '#7FA8C9', namn: 'Kväve', siffra: '78' },
    { andel: 0.21, farg: '#2B6E8C', namn: 'Syre', siffra: '21' },
    { andel: 0.01, farg: '#E8B94A', namn: 'Annat', siffra: '1' }
  ];
  let start = -Math.PI / 2;
  delar.forEach(function (d) {
    const slut = start + d.andel * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, slut);
    ctx.closePath();
    ctx.fillStyle = d.farg;
    ctx.fill();
    ctx.strokeStyle = '#FBF7EF'; ctx.lineWidth = 3; ctx.stroke();
    start = slut;
  });
  /* ring runt cirkeln */
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#2C2A26'; ctx.lineWidth = 2; ctx.stroke();

  /* text inne i de stora bitarna */
  ctx.fillStyle = '#fff';
  ctx.font = '700 ' + Math.round(Math.min(r * 0.30, 34)) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('78', cx - r * 0.34, cy - r * 0.30);
  ctx.fillText('21', cx + r * 0.42, cy + r * 0.26);
  ctx.fillText('1', cx + r * 0.34, cy + r * 0.86);

  /* förklaring till höger */
  const lx = w * 0.74, ly = cy - r * 0.62;
  ctx.textAlign = 'left';
  delar.forEach(function (d, k) {
    const y = ly + k * Math.min(52, h * 0.14);
    ctx.fillStyle = d.farg;
    ctx.beginPath(); ctx.arc(lx, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2C2A26';
    ctx.font = '600 ' + Math.round(Math.min(w * 0.028, 22)) + 'px system-ui, sans-serif';
    ctx.fillText(d.namn + '  ' + d.siffra + ' %', lx + 18, y);
  });

  /* luftbubblor som rör sig stillsamt – ren dekoration */
  ctx.fillStyle = 'rgba(43,110,140,.20)';
  for (let k = 0; k < 10; k += 1) {
    const bx = w * (0.06 + 0.88 * ((k * 37) % 100) / 100);
    const by = h * (0.08 + 0.84 * ((k * 53) % 100) / 100);
    ctx.beginPath(); ctx.arc(bx, by, 4 + (k % 3), 0, Math.PI * 2); ctx.fill();
  }
}

/* Nivå 2: ljus under glas i en vattenskål, och en rostig spik. */
function ritaLaga(w, h) {
  /* --- vänster: skål med vatten, ljus och glas --- */
  const bw = Math.min(w * 0.34, 260), bh = Math.min(h * 0.66, 250);
  const x = w * 0.10, y = (h - bh) / 2 + 10;
  const bas = y + bh;
  /* skål */
  ctx.fillStyle = '#DCEBF3';
  ctx.beginPath();
  ctx.moveTo(x - 14, bas - 18); ctx.lineTo(x + bw + 14, bas - 18);
  ctx.lineTo(x + bw - 6, bas); ctx.lineTo(x + 6, bas);
  ctx.closePath(); ctx.fill();
  /* vatten */
  const vattenY = bas - 30;
  ctx.fillStyle = '#BFE0EE';
  ctx.fillRect(x + 2, vattenY, bw - 4, bas - 6 - vattenY);
  /* ljus */
  const lx = x + bw / 2, ljusB = vattenY + 6, ljusH = bh * 0.34;
  ctx.fillStyle = '#F4EBD8';
  ctx.fillRect(lx - 9, ljusB - ljusH, 18, ljusH);
  ctx.strokeStyle = '#C9B48C'; ctx.lineWidth = 2;
  ctx.strokeRect(lx - 9, ljusB - ljusH, 18, ljusH);
  /* veke + låga */
  if (!S.ratt) {
    ctx.strokeStyle = '#5C3A20'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, ljusB - ljusH); ctx.lineTo(lx, ljusB - ljusH - 10); ctx.stroke();
    ctx.fillStyle = '#F2A93B';
    ctx.beginPath();
    ctx.moveTo(lx, ljusB - ljusH - 34);
    ctx.quadraticCurveTo(lx + 12, ljusB - ljusH - 16, lx, ljusB - ljusH - 6);
    ctx.quadraticCurveTo(lx - 12, ljusB - ljusH - 16, lx, ljusB - ljusH - 34);
    ctx.fill();
  } else {
    /* slocknad: rök som stiger */
    ctx.strokeStyle = 'rgba(110,103,88,.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ljusB - ljusH - 6);
    ctx.bezierCurveTo(lx - 14, ljusB - ljusH - 30, lx + 16, ljusB - ljusH - 44, lx - 2, ljusB - ljusH - 66);
    ctx.stroke();
  }
  /* glaset över ljuset */
  const gx = x + bw / 2 - bw * 0.30, gw = bw * 0.60;
  const gtopp = y - 6, gbas = vattenY + (S.ratt ? 18 : 0);
  ctx.strokeStyle = 'rgba(60,90,110,.65)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx, gtopp); ctx.lineTo(gx, gbas);
  ctx.moveTo(gx + gw, gtopp); ctx.lineTo(gx + gw, gbas);
  ctx.moveTo(gx, gtopp); ctx.lineTo(gx + gw, gtopp);
  ctx.stroke();
  if (S.ratt) {
    /* vattnet har stigit in i glaset */
    ctx.fillStyle = 'rgba(127,182,207,.55)';
    ctx.fillRect(gx + 2, gbas, gw - 4, vattenY - gbas + 6);
  }

  /* --- höger: spik med rost --- */
  const nx = w * 0.66, ny = h * 0.50;
  ctx.save();
  ctx.translate(nx, ny);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#9AA3A8';
  ctx.beginPath(); ctx.roundRect(-70, -7, 140, 14, 6); ctx.fill();
  ctx.fillStyle = '#7D868B';
  ctx.beginPath(); ctx.arc(-70, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(70, -7); ctx.lineTo(88, 0); ctx.lineTo(70, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#B4653C';
  [[-40, -4], [-16, 3], [10, -3], [36, 4], [56, -2], [-58, 4]].forEach(function (p, k) {
    ctx.beginPath(); ctx.arc(p[0], p[1], 6 - (k % 3), 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
  /* vattendroppar över spiken */
  ctx.fillStyle = '#7FB6CF';
  [[-24, -34], [4, -44], [30, -30]].forEach(function (p) {
    ctx.beginPath(); ctx.arc(nx + p[0], ny + p[1], 5, 0, Math.PI * 2); ctx.fill();
  });
}

/* Nivå 3: träd med sol och ett par lungor, med pilarna koldioxid in och syre ut. */
function ritaLungan(w, h) {
  const mark = h * 0.86;
  /* sol */
  const sx = w * 0.14, sy = h * 0.16, sr = Math.min(w * 0.05, 30);
  ctx.fillStyle = '#F2C14E';
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,.8)'; ctx.lineWidth = 3;
  for (let k = 0; k < 8; k += 1) {
    const a = k * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * (sr + 6), sy + Math.sin(a) * (sr + 6));
    ctx.lineTo(sx + Math.cos(a) * (sr + 16), sy + Math.sin(a) * (sr + 16));
    ctx.stroke();
  }
  /* mark */
  ctx.fillStyle = '#C9D8B8';
  ctx.fillRect(0, mark, w, h - mark);
  /* träd */
  const tx = w * 0.36;
  ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tx, mark); ctx.lineTo(tx, h * 0.42); ctx.stroke();
  ctx.fillStyle = '#6FA35A';
  [[-46, 0.36, 40], [40, 0.32, 44], [0, 0.24, 48]].forEach(function (p) {
    ctx.beginPath(); ctx.arc(tx + p[0], h * p[1], p[2], 0, Math.PI * 2); ctx.fill();
  });
  /* lungor */
  const px = w * 0.76, py = h * 0.44;
  ctx.fillStyle = '#E9A9A2';
  [[-1, 0], [1, 0]].forEach(function (p) {
    ctx.beginPath();
    ctx.ellipse(px + p[0] * 30, py, 26, 46, p[0] * 0.18, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#C97F76';
  ctx.fillRect(px - 5, py - 40, 10, 30);
  /* luftrör */
  ctx.strokeStyle = '#C97F76'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(px, py - 40); ctx.lineTo(px, py - 70); ctx.stroke();

  /* pilar: koldioxid in mot trädet, syre ut från trädet */
  function pil(x1, y1, x2, y2, farg, text) {
    ctx.strokeStyle = farg; ctx.fillStyle = farg; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - 0.4) * 14, y2 - Math.sin(a - 0.4) * 14);
    ctx.lineTo(x2 - Math.cos(a + 0.4) * 14, y2 - Math.sin(a + 0.4) * 14);
    ctx.closePath(); ctx.fill();
    ctx.font = '700 ' + Math.round(Math.min(w * 0.024, 20)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, (x1 + x2) / 2, (y1 + y2) / 2 - 10);
  }
  pil(px - 60, py - 70, tx + 40, h * 0.22, '#5A6B7A', 'koldioxid');
  pil(tx + 58, h * 0.20, px - 50, py - 84, '#2B6E8C', 'syre');
  if (S.ratt) {
    ctx.strokeStyle = 'rgba(43,110,140,.35)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(tx + 58, h * 0.20); ctx.lineTo(px - 50, py - 84); ctx.stroke();
  }
}

/* Nivå 1: fyra bränslen som ikoner i rad – kol, olja, ved och biogas. */
function ritaKalla(w, h) {
  const bas = h * 0.62;
  const kort = [
    { namn: 'Kol', rit: function (x, y, s) {
      ctx.fillStyle = '#3B3B3B';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y + s * 0.2);
      ctx.lineTo(x - s * 0.2, y - s * 0.45);
      ctx.lineTo(x + s * 0.3, y - s * 0.35);
      ctx.lineTo(x + s * 0.5, y + s * 0.25);
      ctx.lineTo(x, y + s * 0.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.moveTo(x - s * 0.18, y - s * 0.38); ctx.lineTo(x + s * 0.05, y - s * 0.1); ctx.lineTo(x - s * 0.3, y + s * 0.05); ctx.closePath(); ctx.fill();
    } },
    { namn: 'Olja', rit: function (x, y, s) {
      ctx.fillStyle = '#4A4F55';
      ctx.beginPath(); ctx.roundRect(x - s * 0.4, y - s * 0.35, s * 0.8, s * 0.7, 8); ctx.fill();
      ctx.fillStyle = '#6E7680';
      ctx.fillRect(x - s * 0.4, y - s * 0.12, s * 0.8, s * 0.1);
      ctx.fillStyle = '#2C2A26';
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.05);
      ctx.bezierCurveTo(x + s * 0.22, y + s * 0.2, x + s * 0.1, y + s * 0.32, x, y + s * 0.32);
      ctx.bezierCurveTo(x - s * 0.1, y + s * 0.32, x - s * 0.22, y + s * 0.2, x, y - s * 0.05);
      ctx.fill();
    } },
    { namn: 'Ved', rit: function (x, y, s) {
      ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - s * 0.4, y + s * 0.25); ctx.lineTo(x + s * 0.38, y - s * 0.15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.38, y - s * 0.2); ctx.lineTo(x + s * 0.4, y + s * 0.2); ctx.stroke();
      ctx.fillStyle = '#C9A26B';
      ctx.beginPath(); ctx.arc(x + s * 0.4, y - s * 0.16, s * 0.09, 0, Math.PI * 2); ctx.fill();
    } },
    { namn: 'Biogas', rit: function (x, y, s) {
      ctx.fillStyle = '#F2A93B';
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.45);
      ctx.quadraticCurveTo(x + s * 0.28, y - s * 0.1, x + s * 0.18, y + s * 0.15);
      ctx.quadraticCurveTo(x + s * 0.08, y + s * 0.36, x, y + s * 0.36);
      ctx.quadraticCurveTo(x - s * 0.08, y + s * 0.36, x - s * 0.18, y + s * 0.15);
      ctx.quadraticCurveTo(x - s * 0.28, y - s * 0.1, x, y - s * 0.45);
      ctx.fill();
      ctx.fillStyle = '#2B6E8C';
      ctx.beginPath(); ctx.arc(x, y + s * 0.14, s * 0.07, 0, Math.PI * 2); ctx.fill();
    } }
  ];
  const kortW = w / 4;
  kort.forEach(function (k, i) {
    const cx = kortW * (i + 0.5);
    const s = Math.min(kortW * 0.62, h * 0.34);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.roundRect(cx - kortW * 0.40, h * 0.16, kortW * 0.80, h * 0.62, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(44,42,38,.12)'; ctx.lineWidth = 2; ctx.stroke();
    k.rit(cx, bas - h * 0.06, s);
    ctx.fillStyle = '#2C2A26';
    ctx.font = '700 ' + Math.round(Math.min(kortW * 0.17, 24)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(k.namn, cx, h * 0.74);
  });
  /* en liten grön kvist markerar att ved och biogas är förnybara */
  ctx.fillStyle = '#6FA35A';
  ctx.font = '600 ' + Math.round(Math.min(w * 0.026, 19)) + 'px system-ui, sans-serif';
  ctx.fillText('Ved och biogas kan bildas igen. Kol och olja tar slut.', w / 2, h * 0.88);
}

/* Nivå 2: en låga med syre in och koldioxid och vatten ut, och en bil. */
function ritaForn(w, h) {
  const fx = w * 0.42, fy = h * 0.60;
  const s = Math.min(w * 0.16, h * 0.30);
  /* låga */
  ctx.fillStyle = '#F2A93B';
  ctx.beginPath();
  ctx.moveTo(fx, fy - s);
  ctx.bezierCurveTo(fx + s * 0.75, fy - s * 0.35, fx + s * 0.55, fy + s * 0.15, fx, fy + s * 0.15);
  ctx.bezierCurveTo(fx - s * 0.55, fy + s * 0.15, fx - s * 0.75, fy - s * 0.35, fx, fy - s);
  ctx.fill();
  ctx.fillStyle = '#F7D268';
  ctx.beginPath();
  ctx.moveTo(fx, fy - s * 0.45);
  ctx.bezierCurveTo(fx + s * 0.35, fy - s * 0.1, fx + s * 0.26, fy + s * 0.1, fx, fy + s * 0.1);
  ctx.bezierCurveTo(fx - s * 0.26, fy + s * 0.1, fx - s * 0.35, fy - s * 0.1, fx, fy - s * 0.45);
  ctx.fill();
  /* ved under lågan */
  ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = Math.max(6, s * 0.14); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - s * 0.55, fy + s * 0.30); ctx.lineTo(fx + s * 0.55, fy + s * 0.20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx - s * 0.5, fy + s * 0.18); ctx.lineTo(fx + s * 0.5, fy + s * 0.36); ctx.stroke();

  /* pilar */
  function pil(x1, y1, x2, y2, farg, text) {
    ctx.strokeStyle = farg; ctx.fillStyle = farg; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - 0.4) * 14, y2 - Math.sin(a - 0.4) * 14);
    ctx.lineTo(x2 - Math.cos(a + 0.4) * 14, y2 - Math.sin(a + 0.4) * 14);
    ctx.closePath(); ctx.fill();
    ctx.font = '700 ' + Math.round(Math.min(w * 0.024, 19)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(text, (x1 + x2) / 2, (y1 + y2) / 2 - 8);
  }
  pil(w * 0.06, h * 0.22, fx - s * 0.55, fy - s * 0.55, '#2B6E8C', 'syre');
  pil(fx + s * 0.5, fy - s * 0.7, w * 0.90, h * 0.16, '#5A6B7A', 'koldioxid');
  pil(fx + s * 0.45, fy - s * 0.2, w * 0.90, h * 0.34, '#7FB6CF', 'vatten');

  /* bil nere till vänster */
  const bx = w * 0.10, by = h * 0.86, bw = Math.min(w * 0.26, 170), bh = bw * 0.38;
  ctx.fillStyle = '#2B6E8C';
  ctx.beginPath(); ctx.roundRect(bx, by - bh, bw, bh, 8); ctx.fill();
  ctx.beginPath(); ctx.roundRect(bx + bw * 0.24, by - bh * 1.7, bw * 0.5, bh * 0.8, 6); ctx.fill();
  ctx.fillStyle = '#2C2A26';
  [[0.22, 1], [0.78, 1]].forEach(function (p) {
    ctx.beginPath(); ctx.arc(bx + bw * p[0], by, bh * 0.26, 0, Math.PI * 2); ctx.fill();
  });
}

/* Nivå 3: jorden med ett lager av koldioxid runt sig och ett träd som tar upp gasen. */
function ritaMiljo(w, h) {
  const cx = w * 0.46, cy = h * 0.54, r = Math.min(w * 0.20, h * 0.32);
  /* jorden */
  ctx.fillStyle = '#5C9BB8';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6FA35A';
  ctx.beginPath(); ctx.ellipse(cx - r * 0.35, cy - r * 0.25, r * 0.42, r * 0.30, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.40, cy + r * 0.30, r * 0.34, r * 0.26, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.15, cy - r * 0.55, r * 0.24, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  /* koldioxidlager som bågar runt jorden */
  ctx.strokeStyle = 'rgba(90,107,122,.55)'; ctx.lineWidth = 5;
  [1.28, 1.44, 1.60].forEach(function (k) {
    ctx.beginPath(); ctx.arc(cx, cy, r * k, -Math.PI * 0.95, Math.PI * 0.15); ctx.stroke();
  });
  ctx.fillStyle = '#5A6B7A';
  ctx.font = '600 ' + Math.round(Math.min(w * 0.023, 18)) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('koldioxid', cx, cy - r * 1.78);
  /* träd till höger som tar upp gasen */
  const tx = w * 0.82, mark = h * 0.84;
  ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = Math.max(8, r * 0.14); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tx, mark); ctx.lineTo(tx, h * 0.56); ctx.stroke();
  ctx.fillStyle = '#6FA35A';
  [[-r * 0.5, 0.50, r * 0.42], [r * 0.45, 0.46, r * 0.46], [0, 0.38, r * 0.5]].forEach(function (p) {
    ctx.beginPath(); ctx.arc(tx + p[0], h * p[1], p[2], 0, Math.PI * 2); ctx.fill();
  });
  /* pil in mot trädet */
  ctx.strokeStyle = '#5A6B7A'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + r * 1.7, cy - r * 0.9); ctx.lineTo(tx - r * 0.6, h * 0.42); ctx.stroke();
  const a = Math.atan2(h * 0.42 - (cy - r * 0.9), (tx - r * 0.6) - (cx + r * 1.7));
  ctx.fillStyle = '#5A6B7A';
  ctx.beginPath();
  ctx.moveTo(tx - r * 0.6, h * 0.42);
  ctx.lineTo(tx - r * 0.6 - Math.cos(a - 0.4) * 14, h * 0.42 - Math.sin(a - 0.4) * 14);
  ctx.lineTo(tx - r * 0.6 - Math.cos(a + 0.4) * 14, h * 0.42 - Math.sin(a + 0.4) * 14);
  ctx.closePath(); ctx.fill();
  /* sol */
  const sx = w * 0.14, sy = h * 0.16, sr = Math.min(w * 0.045, 26);
  ctx.fillStyle = '#F2C14E';
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,.8)'; ctx.lineWidth = 3;
  for (let k = 0; k < 8; k += 1) {
    const ang = k * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(ang) * (sr + 5), sy + Math.sin(ang) * (sr + 5));
    ctx.lineTo(sx + Math.cos(ang) * (sr + 14), sy + Math.sin(ang) * (sr + 14));
    ctx.stroke();
  }
}

/* ---------- spel ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function visaPrickar() {
  const box = $('#prickar');
  box.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i || (k === S.i && S.klar)) i.className = 'gjord';
    else if (k === S.i) i.className = 'nu';
    box.appendChild(i);
  });
}

function startaBild(tyst) {
  const u = uppgift();
  S.fel = 0; S.klar = false; S.ratt = false;
  $('#fragText').textContent = u.q;
  $('#svarText').textContent = '';
  $('#nastarad').hidden = true;
  $('#svarText').className = '';
  const kk = $('#kotte');
  kk.innerHTML = kotten('tanker');
  kk.className = '';
  const rad = $('#svar');
  rad.innerHTML = '';
  /* svarsalternativen blandas så att rätt svar inte alltid står först */
  const ordning = u.svar.map(function (_, k) { return k; });
  for (let k = ordning.length - 1; k > 0; k -= 1) {
    const j = Math.floor(Math.random() * (k + 1));
    const tmp = ordning[k]; ordning[k] = ordning[j]; ordning[j] = tmp;
  }
  ordning.forEach(function (k) {
    const text = u.svar[k];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'svar';
    b.dataset.k = String(k);
    b.textContent = text;
    b.addEventListener('click', function () { tryck(k, b); });
    rad.appendChild(b);
  });
  visaPrickar();
  layout();
  if (!tyst) tala(u.q);
}

function startaNiva(nr, tyst) {
  S.niva = nr; S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

function tryck(k, b) {
  if (S.klar) return;
  const u = uppgift();
  if (k === u.ratt) {
    S.klar = true; S.ratt = true;
    if (S.fel === 0) {
      S.stjarnor[S.niva] += 1;
      $('#stjarnText').textContent = S.stjarnor[S.niva];
    }
    b.classList.add('ratt');
    $('#svarText').textContent = u.bra;
    $('#svarText').className = 'ratt';
    const kk = $('#kotte');
    kk.innerHTML = kotten('firar'); kk.className = 'hopp';
    tala(u.bra);
    skicka('round_done', Math.round(((S.niva * 5 + S.i + 1) / D.ANTAL) * 100));
    visaPrickar();
    layout();
    visaNasta();
    return;
  }
  S.fel += 1;
  b.classList.add('felval');
  setTimeout(function () { b.classList.remove('felval'); }, 600);
  if (S.fel === 1) {
    $('#svarText').textContent = niva().fel1;
    $('#svarText').className = '';
    tala(niva().fel1);
    return;
  }
  S.klar = true;
  $('#svarText').textContent = u.fel2;
  $('#svarText').className = '';
  tala(u.fel2);
  skicka('hint');
  Array.prototype.forEach.call(document.querySelectorAll('.svar'), function (x) { x.disabled = true; });
  const ratt = document.querySelector('.svar[data-k="' + u.ratt + '"]');
  if (ratt) ratt.classList.add('pulse');
  visaPrickar();
  layout();
  visaNasta();
}

/* Nästa: rösten får läsa klart förklaringen tills eleven trycker. Ingen klocka går vidare. */
function visaNasta() {
  $('#nastarad').hidden = false;
  layout();
  $('#nasta').scrollIntoView({ block: 'nearest' });
}

function stegaVidare() {
  S.i += 1;
  if (S.i >= niva().uppgifter.length) return klartNiva();
  startaBild();
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' + D.ANTAL + ' stjärnor';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk'); ctx = duk.getContext('2d'); scen = $('#scen');
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', starta);
  $('#nasta').addEventListener('click', function () { if (S.klar) stegaVidare(); });
  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) { if (window.__rostStopp) window.__rostStopp(); skicka('sound_off'); }
  });
  $('#rutaKnapp').addEventListener('click', function () {
    const sista = S.niva === D.nivaer.length - 1;
    if (sista) {
      S.stjarnor = [0, 0, 0];
      startaNiva(0);
    } else {
      startaNiva(S.niva + 1);
    }
  });
  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length);
  });
  window.addEventListener('resize', layout);
  window.__game = { S: S, startaNiva: startaNiva, tryck: tryck, niva: niva, uppgift: uppgift, layout: layout };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
}
document.addEventListener('DOMContentLoaded', init);
})();
