/*!
 * card.js — shareable 4pillars cards drawn on a canvas (1080×1920 or 1080×1080).
 * Three designs: the 2027 chart, the lifetime love profile, and the
 * two-person compatibility card. The twelve animals come from the same
 * illustrated set as the app (assets/img/zodiac), so the colour coding is identical.
 * Exposes window.KCard = { render, renderCompat, renderLove, blob }.
 */
(function (root) {
  'use strict';

  var C = {
    ink: '#3B3228', cream: '#FBF3E6', paper: '#FFFCF5', red: '#E97A5E',
    redDeep: '#D35F44', gold: '#DDB05B', muted: 'rgba(59,50,40,.55)', line: 'rgba(59,50,40,.14)',
  };
  var EL_COLORS = ['#6AA36F', '#E97A5E', '#DDB05B', '#B9B2A4', '#5B87AE'];
  var EL_NAMES = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var EL_NAMES_KO = ['목', '화', '토', '금', '수'];
  var Josa = root.Josa;
  var josa = Josa.josa;
  var joinKo = Josa.joinKo;

  var imgCache = {};

  function font(size, weight, family) {
    return (weight || 400) + ' ' + size + 'px ' + (family || '"Fraunces", Georgia, serif');
  }
  function kr(size, weight) {
    return font(size, weight || 500, '"Noto Serif KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif');
  }
  function siteHost() {
    var u = (window.KSAJU_CONFIG && window.KSAJU_CONFIG.siteUrl) || 'saju4pillars.netlify.app';
    return u.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load(font(120, 500)),
      document.fonts.load(font(40, 300)),
      document.fonts.load('600 96px "Noto Serif KR"'),
    ]).catch(function () {});
  }
  // element: the day master's element (0-4) — the animal is drawn in that
  // palette, the same art the app shows, so the card matches the page.
  function loadZodiac(branch, element) {
    var key = String(branch) + '-' + String(element);
    if (imgCache[key]) return Promise.resolve(imgCache[key]);
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { imgCache[key] = img; resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = (window.Zodiac ? window.Zodiac.src(branch, element) : '');
    });
  }
  var sceneCache = {};
  function loadScene(element) {
    var s = (root.Viral && root.Viral.SCENE) ? root.Viral.SCENE[element] : null;
    if (!s) return Promise.resolve(null);
    if (sceneCache[s.key] !== undefined) return Promise.resolve(sceneCache[s.key]);
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { sceneCache[s.key] = img; resolve(img); };
      img.onerror = function () { sceneCache[s.key] = null; resolve(null); };
      img.src = s.src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function spaced(ctx, text, x, y, spacing, align) {
    var chars = String(text).split('');
    var width = 0;
    chars.forEach(function (ch) { width += ctx.measureText(ch).width + spacing; });
    width -= spacing;
    var start = align === 'center' ? x - width / 2 : (align === 'right' ? x - width : x);
    ctx.textAlign = 'left';
    chars.forEach(function (ch) {
      ctx.fillText(ch, start, y);
      start += ctx.measureText(ch).width + spacing;
    });
    ctx.textAlign = align === 'center' ? 'center' : (align === 'right' ? 'right' : 'left');
    return width;
  }
  function wrap(ctx, text, maxWidth, maxLines) {
    var words = String(text).split(' ');
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line); line = words[i];
      } else line = test;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (ctx.measureText(last + '…').width > maxWidth && last.length > 2) last = last.slice(0, -1);
      lines[maxLines - 1] = last.trim() + '…';
    }
    return lines;
  }
  function wrapChar(ctx, text, maxWidth, maxLines) {
    // Korean and CJK text has no spaces to break on; measure by character.
    var chars = String(text).split('');
    var lines = [], line = '';
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line); line = chars[i];
      } else line = test;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (ctx.measureText(last + '…').width > maxWidth && last.length > 2) last = last.slice(0, -1);
      lines[maxLines - 1] = last.trim() + '…';
    }
    return lines;
  }
  function textLines(ctx, text, maxWidth, maxLines, isKo) {
    return isKo ? wrapChar(ctx, text, maxWidth, maxLines) : wrap(ctx, text, maxWidth, maxLines);
  }

  // A Korean landscape wash, drawn FIRST and faintly, with a cream scrim over
  // it: the animal, the swatch and every line of type sit on top at full
  // opacity, so the scene is texture and colour, never a foreground.
  function drawScene(ctx, W, H, img) {
    if (!img) return;
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    var s = Math.max(W / iw, H / ih);
    var w = iw * s, h = ih * s;
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    ctx.restore();
    var g = ctx.createRadialGradient(W / 2, H * 0.5, W * 0.08, W / 2, H * 0.5, H * 0.6);
    g.addColorStop(0, 'rgba(251,243,230,.90)');
    g.addColorStop(.55, 'rgba(251,243,230,.72)');
    g.addColorStop(1, 'rgba(251,243,230,.48)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawFrame(ctx, W, H, pad, accent, bg) {
    ctx.fillStyle = C.cream;
    ctx.fillRect(0, 0, W, H);
    drawScene(ctx, W, H, bg);
    var g = ctx.createRadialGradient(W * 0.85, -H * 0.05, 30, W * 0.85, -H * 0.05, H * 0.8);
    g.addColorStop(0, 'rgba(233,122,94,.14)');
    g.addColorStop(1, 'rgba(233,122,94,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(59,50,40,.045)';
    ctx.lineWidth = 1;
    for (var i = 1; i < 6; i++) {
      var x = (W / 6) * i;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    // Soft rounded frame, matching the app's cards.
    ctx.strokeStyle = 'rgba(59,50,40,.20)';
    ctx.lineWidth = 2;
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(59,50,40,.08)';
    ctx.lineWidth = 1;
    roundRect(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, H - (pad + 12) * 2, 34);
    ctx.stroke();
  }

  function seal(ctx, x, y, size, text, bg, fg) {
    ctx.fillStyle = bg || C.red;
    roundRect(ctx, x, y, size, size, size * 0.3);
    ctx.fill();
    ctx.fillStyle = fg || C.cream;
    ctx.font = kr(size * 0.5, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + size / 2, y + size / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  function animalDisc(ctx, img, cx, cy, size, color, flip) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 12, 0, Math.PI * 2);
    ctx.fillStyle = hexA(color, 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 4, 0, Math.PI * 2);
    ctx.strokeStyle = hexA(color, 0.45);
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (img) {
      if (flip) {
        ctx.translate(cx, cy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
      } else {
        ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
      }
    }
    ctx.restore();
  }

  function hexA(hex, a) {
    var h = hex.replace('#', '');
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function footer(ctx, W, H, pad, left, right) {    var left0 = pad + 54, right0 = W - pad - 54;
    var fy = H - pad - 96;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left0, fy - 34); ctx.lineTo(right0, fy - 34); ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = font(17, 400, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.textAlign = 'left';
    ctx.fillText(left, left0, fy + 2);
    ctx.textAlign = 'right';
    ctx.fillText(right, right0, fy + 2);
    seal(ctx, right0 - 34, fy + 20, 34, '命', C.ink, C.cream);
  }

  /* ── 2027 chart card ────────────────────────────────────────────────── */

  function renderStory(chart, reading, lang, animal) {
    var W = 1080, H = 1920, pad = 54;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    drawFrame(ctx, W, H, pad);
    var left = pad + 54, right = W - pad - 54;
    var isKo = lang === 'ko';

    ctx.fillStyle = C.ink;
    ctx.font = font(21, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, '4PILLARS', left, pad + 74, 6);
    ctx.font = font(20, 300);
    ctx.fillStyle = C.muted;
    ctx.fillText(isKo ? '한국 사주' : 'KOREAN SAJU', left, pad + 104);

    if (animal) animalDisc(ctx, animal, right - 82, pad + 150, 148, EL_COLORS[chart.dayMaster.element]);

    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.font = font(148, 500);
    ctx.fillText('2027', left - 8, pad + 300);

    ctx.fillStyle = C.redDeep;
    ctx.font = font(28, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '화염소의 해 · 丁未' : 'THE FIRE GOAT · 丁未', left, pad + 352, 3);

    // Pillars
    var y0 = pad + 430;
    var keys = chart.pillars.hour ? ['year', 'month', 'day', 'hour'] : ['year', 'month', 'day'];
    var cols = keys.length, colW = (right - left) / cols;
    var labels = isKo ? ['년', '월', '일', '시'] : ['YEAR', 'MONTH', 'DAY', 'HOUR'];
    ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left, y0); ctx.lineTo(right, y0); ctx.stroke();

    keys.forEach(function (k, i) {
      var p = chart.pillars[k];
      var cx = left + colW * i + colW / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = font(17, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, labels[i], cx, y0 + 44, 4, 'center');
      ctx.fillStyle = i === 2 ? C.redDeep : C.ink;
      ctx.font = kr(80, 600);
      ctx.fillText(p.stemHanja, cx, y0 + 146);
      ctx.fillText(p.branchHanja, cx, y0 + 232);
      ctx.fillStyle = C.muted;
      ctx.font = font(21, 400);
      ctx.fillText(p.roman, cx, y0 + 276);
      ctx.beginPath();
      ctx.arc(cx - 9, y0 + 306, 5, 0, Math.PI * 2);
      ctx.fillStyle = EL_COLORS[p.stemElement]; ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 9, y0 + 306, 5, 0, Math.PI * 2);
      ctx.fillStyle = EL_COLORS[p.branchElement]; ctx.fill();
      if (i < cols - 1) {
        ctx.strokeStyle = 'rgba(59,50,40,.08)';
        ctx.beginPath(); ctx.moveTo(left + colW * (i + 1), y0 + 24);
        ctx.lineTo(left + colW * (i + 1), y0 + 326); ctx.stroke();
      }
    });
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(left, y0 + 356); ctx.lineTo(right, y0 + 356); ctx.stroke();

    // Day master
    var dm = chart.dayMaster;
    var arch = reading.archetype;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.muted;
    ctx.font = font(18, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '일간' : 'DAY MASTER', left, y0 + 414, 4);
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(58, 500) : font(60, 500);
    ctx.fillText(arch.name, left, y0 + 480);
    ctx.fillStyle = C.redDeep;
    ctx.font = isKo ? kr(23, 500) : font(23, 500);
    ctx.fillText((isKo ? (dm.yinYang === 'Yang' ? '양 ' : '음 ') + EL_NAMES_KO[dm.element] : dm.english) + '  ·  ' + arch.keywords.join(' · '), left, y0 + 518);

    // Element bars
    var by = y0 + 580;
    var maxC = Math.max.apply(null, chart.elements.counts) || 1;
    ctx.font = font(17, 400, '-apple-system, "Segoe UI", Arial, sans-serif');
    for (var e = 0; e < 5; e++) {
      var yy = by + e * 42;
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'left';
      ctx.fillText(isKo ? EL_NAMES_KO[e] : EL_NAMES[e], left, yy + 6);
      var bx = left + 92, bw = (right - left) - 150;
      ctx.fillStyle = 'rgba(59,50,40,.08)';
      roundRect(ctx, bx, yy - 6, bw, 10, 5); ctx.fill();
      ctx.fillStyle = EL_COLORS[e];
      var w = bw * (chart.elements.counts[e] / maxC);
      if (w > 0) { roundRect(ctx, bx, yy - 6, Math.max(w, 10), 10, 5); ctx.fill(); }
      ctx.fillStyle = C.ink;
      ctx.textAlign = 'right';
      ctx.fillText(String(chart.elements.counts[e]), right, yy + 6);
    }

    // Quote
    var qy = by + 42 * 5 + 36;
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(left, qy); ctx.lineTo(right, qy); ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.font = isKo ? kr(34, 400) : font(38, 400);
    var quote = reading.yearLine.replace(/^In 2027, the Fire Goat meets you as /, '2027 meets you as ')
      .replace(/^2027년, 화염소는 당신에게 /, '2027년, ');
    var lines = textLines(ctx, quote, right - left, 4, isKo);
    lines.forEach(function (l, k) { ctx.fillText(l, left, qy + 60 + k * 48); });

    // One line of nature, so the lower half is not empty.
    var essence = reading.teaser && reading.teaser.essence ? reading.teaser.essence : '';
    if (essence) {
      var ny = qy + 60 + lines.length * 48 + 54;
      ctx.strokeStyle = C.line;
      ctx.beginPath(); ctx.moveTo(left, ny - 26); ctx.lineTo(right, ny - 26); ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = font(16, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, isKo ? '나의 성격' : 'YOUR NATURE', left, ny, 4);
      ctx.fillStyle = C.ink;
      ctx.font = isKo ? kr(28, 400) : font(30, 400);
      var eLines = textLines(ctx, essence, right - left, 3, isKo);
      eLines.forEach(function (l, k) { ctx.fillText(l, left, ny + 44 + k * 40); });
      var ky = ny + 44 + eLines.length * 40 + 26;
      var kws = (reading.archetype && reading.archetype.keywords) || [];
      ctx.font = isKo ? kr(17, 600) : font(17, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
      var kx = left;
      kws.forEach(function (kw, i) {
        var w = ctx.measureText(kw).width + 34;
        ctx.fillStyle = hexA(EL_COLORS[i === 0 ? 0 : i === 1 ? 1 : 2], 0.18);
        roundRect(ctx, kx, ky - 17, w, 34, 17); ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.textAlign = 'center';
        ctx.fillText(kw, kx + w / 2, ky + 5);
        kx += w + 12;
      });
    }

    footer(ctx, W, H, pad, isKo ? '사주 · 여덟 글자' : '4pillars · eight characters', siteHost());
    return cv;
  }

  function renderSquare(chart, reading, lang, animal) {
    var W = 1080, H = 1080, pad = 46;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    drawFrame(ctx, W, H, pad);
    var left = pad + 44, right = W - pad - 44;
    var isKo = lang === 'ko';

    ctx.fillStyle = C.ink;
    ctx.font = font(17, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.textAlign = 'left';
    spaced(ctx, isKo ? '사주 · 한국' : '4PILLARS · KOREAN SAJU', left, pad + 60, 4);
    if (animal) animalDisc(ctx, animal, right - 62, pad + 84, 108, EL_COLORS[chart.dayMaster.element]);

    ctx.font = font(88, 500);
    ctx.fillText('2027', left - 6, pad + 168);
    ctx.fillStyle = C.redDeep;
    ctx.font = font(20, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '화염소 · 丁未' : 'THE FIRE GOAT · 丁未', left, pad + 202, 3);

    var keys = chart.pillars.hour ? ['year', 'month', 'day', 'hour'] : ['year', 'month', 'day'];
    var cols = keys.length, colW = (right - left) / cols, y0 = pad + 250;
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(left, y0); ctx.lineTo(right, y0); ctx.stroke();
    keys.forEach(function (k, i) {
      var p = chart.pillars[k];
      var cx = left + colW * i + colW / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = font(14, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, (isKo ? ['년', '월', '일', '시'] : ['YEAR', 'MONTH', 'DAY', 'HOUR'])[i], cx, y0 + 30, 3, 'center');
      ctx.fillStyle = i === 2 ? C.redDeep : C.ink;
      ctx.font = kr(64, 600);
      ctx.fillText(p.hanja, cx, y0 + 104);
      ctx.fillStyle = C.muted;
      ctx.font = font(18, 400);
      ctx.fillText(p.roman, cx, y0 + 138);
    });
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(left, y0 + 164); ctx.lineTo(right, y0 + 164); ctx.stroke();

    var arch = reading.archetype;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.redDeep;
    ctx.font = font(15, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '일간' : 'DAY MASTER', left, y0 + 216, 3);
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(44, 500) : font(46, 500);
    ctx.fillText(arch.name, left, y0 + 274);
    ctx.fillStyle = C.muted;
    ctx.font = isKo ? kr(19, 400) : font(19, 400);
    ctx.fillText((isKo ? (chart.dayMaster.yinYang === 'Yang' ? '양 ' : '음 ') + EL_NAMES_KO[chart.dayMaster.element] : chart.dayMaster.english) + ' · ' + arch.keywords.join(' · '), left, y0 + 306);

    var by = y0 + 356;
    var maxC = Math.max.apply(null, chart.elements.counts) || 1;
    var bw = ((right - left) - 40) / 5;
    for (var i = 0; i < 5; i++) {
      var bx = left + i * (bw + 10);
      ctx.fillStyle = 'rgba(59,50,40,.08)';
      roundRect(ctx, bx, by, bw, 8, 4); ctx.fill();
      ctx.fillStyle = EL_COLORS[i];
      var w = bw * (chart.elements.counts[i] / maxC);
      if (w > 0) { roundRect(ctx, bx, by, Math.max(w, 8), 8, 4); ctx.fill(); }
      ctx.fillStyle = C.muted;
      ctx.font = font(12, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
      ctx.textAlign = 'left';
      ctx.fillText(isKo ? EL_NAMES_KO[i] : EL_NAMES[i], bx, by + 26);
    }

    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(27, 400) : font(29, 400);
    var q = reading.yearLine.replace(/^In 2027, the Fire Goat meets you as /, '2027 meets you as ')
      .replace(/^2027년, 화염소는 당신에게 /, '2027년, ');
    var lines = textLines(ctx, q, right - left, 3, isKo);
    lines.forEach(function (l, k) { ctx.fillText(l, left, by + 100 + k * 38); });

    ctx.fillStyle = C.muted;
    ctx.font = font(14, 400, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.fillText(siteHost(), left, H - pad - 40);
    seal(ctx, right - 32, H - pad - 68, 32, '命', C.ink, C.cream);
    return cv;
  }

  /* ── Compatibility card ─────────────────────────────────────────────── */

  function renderCompat(facts, teaser, lang, imgA, imgB, ratio) {
    var isKo = lang === 'ko';
    var W = 1080, H = ratio === 'square' ? 1080 : 1920, pad = 54;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    drawFrame(ctx, W, H, pad);
    var left = pad + 54, right = W - pad - 54;
    var cx = W / 2;

    ctx.fillStyle = C.ink;
    ctx.font = font(20, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.textAlign = 'center';
    spaced(ctx, isKo ? '궁합 · 두 사람의 사주' : 'COMPATIBILITY · TWO CHARTS', cx, pad + 74, 6, 'center');

    var imgSize = ratio === 'square' ? 150 : 210;
    var topY = ratio === 'square' ? pad + 190 : pad + 260;
    if (imgA) animalDisc(ctx, imgA, cx - imgSize * 0.62, topY, imgSize, EL_COLORS[facts.a.element]);
    if (imgB) animalDisc(ctx, imgB, cx + imgSize * 0.62, topY, imgSize, EL_COLORS[facts.b.element], true);

    // heart between
    ctx.fillStyle = C.redDeep;
    ctx.beginPath();
    var hx = cx, hy = topY - 6, s = 13;
    ctx.moveTo(hx, hy + s * 0.9);
    ctx.bezierCurveTo(hx - s * 1.6, hy - s * 0.6, hx - s * 0.7, hy - s * 1.5, hx, hy - s * 0.4);
    ctx.bezierCurveTo(hx + s * 0.7, hy - s * 1.5, hx + s * 1.6, hy - s * 0.6, hx, hy + s * 0.9);
    ctx.fill();

    // names
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(36, 500) : font(34, 500);
    ctx.fillText(teaser.archA.name, cx - imgSize * 0.62, topY + imgSize / 2 + 64);
    ctx.fillText(teaser.archB.name, cx + imgSize * 0.62, topY + imgSize / 2 + 64);

    // badge
    var by = topY + imgSize / 2 + 112;
    ctx.font = font(17, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    var bw = ctx.measureText(teaser.badge.toUpperCase()).width + 44;
    ctx.fillStyle = C.paper;
    roundRect(ctx, cx - bw / 2, by - 20, bw, 40, 20); ctx.fill();
    ctx.fillStyle = C.redDeep;
    ctx.textAlign = 'center';
    spaced(ctx, teaser.badge.toUpperCase(), cx, by + 6, 2, 'center');

    // title
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(62, 500) : font(66, 500);
    var titleLines = textLines(ctx, teaser.title, right - left, 2, isKo);
    titleLines.forEach(function (l, k) { ctx.fillText(l, cx, by + 92 + k * 66); });

    // score
    var sy = by + 92 + titleLines.length * 66 + 46;
    ctx.fillStyle = C.redDeep;
    ctx.font = font(96, 500);
    ctx.fillText(String(facts.score.total), cx, sy);
    ctx.fillStyle = C.muted;
    ctx.font = font(22, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '케미' : 'CHEMISTRY', cx, sy + 34, 4, 'center');

    var bandLabel = isKo ? { rare: '드문 케미', strong: '강한 끌림', warm: '따뜻함, 그리고 노력', mixed: '다른 두 사람', hard: '어렵지만 불가능하지 않음' }[facts.score.band] : facts.score.bandLabel;
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(22, 400) : font(22, 400);
    ctx.fillText(bandLabel, cx, sy + 76);

    // hook
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(28, 400) : font(30, 400);
    var hookLines = textLines(ctx, teaser.seeYouTeaser, right - left - 40, ratio === 'square' ? 3 : 4, isKo);
    var hy0 = sy + (ratio === 'square' ? 118 : 150);
    hookLines.forEach(function (l, k) { ctx.fillText(l, cx, hy0 + k * 42); });

    if (ratio !== 'square') {
      // element chips
      ctx.font = font(17, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
      var chips = teaser.chips;
      var chipY = hy0 + hookLines.length * 42 + 40;
      var totalW = 0;
      chips.forEach(function (c) { totalW += ctx.measureText(c).width + 46; });
      var x = cx - totalW / 2;
      chips.forEach(function (c, i) {
        var w = ctx.measureText(c).width + 32;
        ctx.fillStyle = hexA(EL_COLORS[(i + 1) % 5], 0.16);
        roundRect(ctx, x, chipY - 18, w, 36, 18); ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.textAlign = 'center';
        ctx.fillText(c, x + w / 2, chipY + 5);
        x += w + 14;
      });

      // What the paid report contains, so the lower half is not empty.
      var chapters = isKo
        ? ['한눈에 보는 케미', '사랑에 빠졌을 때', '다투고 화해하는 법', '2027년, 둘이서']
        : ['Chemistry at a glance', 'When you fall in love', 'Where you clash, how you mend', '2027, together'];
      var listY = chipY + 104;
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = font(15, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, isKo ? '리포트 구성' : 'IN THE REPORT', cx, listY, 4, 'center');
      chapters.forEach(function (t, i) {
        var y = listY + 54 + i * 58;
        ctx.textAlign = 'center';
        ctx.fillStyle = C.redDeep;
        ctx.font = font(16, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
        ctx.fillText('0' + (i + 1), cx - 190, y);
        ctx.fillStyle = C.ink;
        ctx.font = isKo ? kr(27, 400) : font(28, 400);
        ctx.textAlign = 'left';
        ctx.fillText(t, cx - 150, y + 2);
      });

      var closeY = listY + 54 + 4 * 58 + 40;
      ctx.strokeStyle = C.line;
      ctx.beginPath(); ctx.moveTo(left + 70, closeY - 26); ctx.lineTo(right - 70, closeY - 26); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = isKo ? kr(24, 400) : font(25, 300);
      var syn = teaser.synergy[teaser.synergy.length - 1];
      var synLines = textLines(ctx, syn, right - left - 60, 3, isKo);
      synLines.forEach(function (l, k) { ctx.fillText(l, cx, closeY + k * 36); });
    }

    footer(ctx, W, H, pad, isKo ? '사주로 읽은 두 사람' : 'two charts, read together', siteHost());
    return cv;
  }

  /* ── Lifetime love card ─────────────────────────────────────────────── */

  function renderLove(data, chart, teaser, lang, img, ratio) {
    var isKo = lang === 'ko';
    var W = 1080, H = ratio === 'square' ? 1080 : 1920, pad = 54;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    drawFrame(ctx, W, H, pad);
    var left = pad + 54, right = W - pad - 54, cx = W / 2;

    ctx.fillStyle = C.ink;
    ctx.textAlign = 'center';
    ctx.font = font(20, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '평생 연애운 · 사주' : 'LIFETIME LOVE · KOREAN SAJU', cx, pad + 74, 6, 'center');

    var size = ratio === 'square' ? 170 : 230;
    var topY = ratio === 'square' ? pad + 210 : pad + 300;
    if (img) animalDisc(ctx, img, cx, topY, size, EL_COLORS[chart.dayMaster.element]);

    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(48, 500) : font(52, 500);
    ctx.fillText(teaser.archetypeName, cx, topY + size / 2 + 78);

    ctx.fillStyle = C.redDeep;
    ctx.font = isKo ? kr(24, 500) : font(24, 500);
    ctx.fillText((isKo ? '배우자성 · ' : 'Spouse star · ') + (isKo ? data.spouse.labelKo : data.spouse.labelEn.replace(' star', '')) + ' · ' +
      (isKo ? '도화 ' : 'Peach ') + (data.peach.present ? data.peach.branchHanja : (isKo ? '없음' : 'none')), cx, topY + size / 2 + 116);

    var vy = topY + size / 2 + 180;
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(30, 400) : font(32, 400);
    var lines = textLines(ctx, teaser.waveLine, right - left - 30, 4, isKo);
    lines.forEach(function (l, k) { ctx.fillText(l, cx, vy + k * 44); });

    // The windows themselves, so the card carries real information.
    var wy = vy + lines.length * 44 + 50;
    data.waves.slice(0, 3).forEach(function (w, i) {
      var y = wy + i * 54;
      ctx.fillStyle = hexA(EL_COLORS[i === 0 ? 1 : i === 1 ? 4 : 2], 0.16);
      roundRect(ctx, left, y - 26, right - left, 46, 23); ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.textAlign = 'left';
      ctx.font = isKo ? kr(22, 500) : font(22, 500);
      var ageLabel = isKo
        ? (w.fromAge === w.toAge ? w.fromAge + '세' : w.fromAge + '–' + w.toAge + '세')
        : (w.fromAge === w.toAge ? 'Age ' + w.fromAge : 'Ages ' + w.fromAge + '–' + w.toAge);
      ctx.fillText(ageLabel, left + 20, y + 2);
      ctx.fillStyle = C.muted;
      ctx.font = font(19, 400, '-apple-system, "Segoe UI", Arial, sans-serif');
      ctx.textAlign = 'right';
      ctx.fillText(w.fromYear === w.toYear ? String(w.fromYear) : w.fromYear + '–' + w.toYear, right - 20, y + 2);
    });

    // stat row
    var chips = [
      (isKo ? '연애운 ' : 'love windows ') + data.waveCount,
      (isKo ? '대운 ' : 'cycles ') + (data.daewoon.forward ? (isKo ? '순행' : 'forward') : (isKo ? '역행' : 'backward')),
      (isKo ? '첫 문 ' : 'first · age ') + (data.firstWave ? data.firstWave.fromAge : '—')
    ];
    var cy = wy + Math.max(data.waves.slice(0, 3).length, 1) * 54 + 26;
    ctx.font = font(18, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
    var totalW = 0;
    chips.forEach(function (c) { totalW += ctx.measureText(c).width + 46; });
    var x = cx - totalW / 2;
    chips.forEach(function (c, i) {
      var w = ctx.measureText(c).width + 34;
      var col = i === 0 ? EL_COLORS[1] : i === 1 ? EL_COLORS[4] : EL_COLORS[2];
      ctx.fillStyle = hexA(col, 0.18);
      roundRect(ctx, x, cy - 19, w, 38, 19); ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.textAlign = 'center';
      ctx.fillText(c, x + w / 2, cy + 6);
      x += w + 14;
    });

    if (ratio !== 'square') {
      // Who fits you + the one-line nature summary fill the lower half.
      var iy = cy + 86;
      ctx.strokeStyle = C.line;
      ctx.beginPath(); ctx.moveTo(left, iy - 40); ctx.lineTo(right, iy - 40); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = font(15, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, isKo ? '잘 맞는 사람' : 'WELL MATCHED', cx, iy, 4, 'center');
      ctx.fillStyle = C.ink;
      ctx.font = isKo ? kr(26, 400) : font(27, 400);
      var idealText = isKo
        ? '부족한 ' + josa(EL_NAMES_KO[data.ideal.element], '을', '를') + ' 가진 사람 — ' +
          (data.ideal.branches.length
            ? '일지가 ' + joinKo(data.ideal.branches.map(function (b) { return (b.ko || '') + '(' + b.hanja + ')'; })) + '인 사람'
            : '오래 볼수록 편해지는 사람')
        : 'Someone whose Day Master carries ' + EL_NAMES[data.ideal.element] +
          (data.ideal.branches.length ? ', with a ' + data.ideal.branches.map(function (b) { return b.hanja; }).join(' or ') + ' day branch' : '');
      var iLines = textLines(ctx, idealText, right - left - 30, 2, isKo);
      iLines.forEach(function (l, k) { ctx.fillText(l, cx, iy + 44 + k * 38); });

      var sy2 = iy + 44 + iLines.length * 38 + 46;
      ctx.fillStyle = C.muted;
      ctx.font = isKo ? kr(24, 400) : font(26, 300);
      var sLines = textLines(ctx, teaser.loveSummary, right - left - 20, 3, isKo);
      sLines.forEach(function (l, k) { ctx.fillText(l, cx, sy2 + k * 38); });

      // Report contents, placed low so the story card is balanced.
      var chaptersKo = ['강한 연애운이 오는 시기', '나에게 맞는 사람', '조심할 패턴'];
      var chaptersEn = ['When love arrives', 'The person who fits', 'Patterns to watch'];
      var list = isKo ? chaptersKo : chaptersEn;
      var listY = H - pad - 300;
      ctx.fillStyle = C.muted;
      ctx.font = font(15, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, isKo ? '리포트 구성' : 'IN THE REPORT', cx, listY, 4, 'center');
      list.forEach(function (t, i) {
        var y = listY + 54 + i * 56;
        ctx.textAlign = 'center';
        ctx.fillStyle = C.redDeep;
        ctx.font = font(16, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
        ctx.fillText('0' + (i + 1), cx - 170, y);
        ctx.fillStyle = C.ink;
        ctx.font = isKo ? kr(25, 400) : font(26, 400);
        ctx.textAlign = 'left';
        ctx.fillText(t, cx - 135, y + 2);
      });
    }

    footer(ctx, W, H, pad, isKo ? '평생 연애운' : 'lifetime love', siteHost());
    return cv;
  }

  /* ── Free viral hook card: rarity · lucky colour · saju BGM ──────────── */

  /**
   * The 9:16 story card for the free hook. Prints the day pillar, the rarity
   * badge, the lucky colour and the BGM mood — never the birth date or time.
   */
  function renderHook(hook, chart, lang, img, bg) {
    var isKo = lang === 'ko';
    var W = 1080, H = 1920, pad = 54;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    drawFrame(ctx, W, H, pad, undefined, bg);
    var left = pad + 54, right = W - pad - 54, cx = W / 2;

    // Brand row
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.font = font(21, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, '4PILLARS', left, pad + 74, 6);
    ctx.fillStyle = C.muted;
    ctx.font = font(18, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, isKo ? '한국 사주' : 'KOREAN SAJU', right, pad + 74, 4, 'right');

    // Rarity badge
    var badge = String(hook.rarity.label).toUpperCase();
    ctx.font = font(30, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    var bw = ctx.measureText(badge).width + 64;
    var by = pad + 112;
    ctx.fillStyle = C.redDeep;
    roundRect(ctx, cx - bw / 2, by, bw, 62, 31);
    ctx.fill();
    ctx.fillStyle = C.cream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, cx, by + 33);
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = C.muted;
    ctx.font = font(17, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    spaced(ctx, String(hook.rarity.tier).toUpperCase(), cx, by + 102, 5, 'center');

    // Idol match, as one compact pill: the seat this chart would take, then the
    // member it clicks with. `♡ group member` — the same order the page uses.
    if (hook.idol) {
      var d = hook.idol.debut, m = hook.idol.member;
      var seat = String(d.position).split(' / ')[0];
      var idolLine = isKo
        ? '나는 ' + d.group + ' ' + seat + ' / ♡ ' + m.group + ' ' + m.nameKo
        : 'I\'m ' + d.group + ' ' + seat + ' / ♡ ' + m.group + ' ' + m.nameEn;
      var iSize = 27;
      for (;;) {
        ctx.font = isKo ? kr(iSize, 600) : font(iSize, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
        if (iSize <= 16 || ctx.measureText(idolLine).width <= right - left - 52) break;
        iSize -= 1;
      }
      var iw = ctx.measureText(idolLine).width + 52;
      var ih = iSize + 27;
      var iy = by + 108;
      ctx.fillStyle = hexA(EL_COLORS[d.element], .20);
      roundRect(ctx, cx - iw / 2, iy, iw, ih, ih / 2);
      ctx.fill();
      ctx.strokeStyle = hexA(EL_COLORS[d.element], .45);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.redDeep;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(idolLine, cx, iy + ih / 2 + 1);
      ctx.textBaseline = 'alphabetic';
    }

    // Archetype title — one line if it can be, shrinking before it wraps, so
    // the blocks underneath keep the same height on every card.
    var y = by + 252;
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'center';
    var tSize = 80;
    for (;;) {
      ctx.font = isKo ? kr(tSize, 500) : font(tSize, 500);
      if (tSize <= 56 || ctx.measureText(hook.archetype.title).width <= right - left - 8) break;
      tSize -= 4;
    }
    var titleLines = textLines(ctx, hook.archetype.title, right - left, 2, isKo);
    var lh = isKo ? tSize + 16 : tSize + 12;
    titleLines.forEach(function (l, i) { ctx.fillText(l, cx, y + i * lh); });
    y += (titleLines.length - 1) * lh + 62;

    // Day pillar, without any birth data
    ctx.fillStyle = C.redDeep;
    ctx.font = isKo ? kr(26, 500) : font(26, 500);
    var sub = isKo
      ? hook.pillar.ko + '(' + hook.pillar.hanja + ') · ' + hook.pillar.animal
      : hook.pillar.hanja + ' ' + hook.pillar.roman + ' · ' + hook.pillar.animal;
    ctx.fillText(sub, cx, y);
    y += 34;

    // What made the chart rare
    ctx.font = isKo ? kr(20, 500) : font(20, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
    var chips = hook.rarity.traits.slice();
    function chipsWidth(list) {
      var w = 0;
      list.forEach(function (c, i) { w += ctx.measureText(c).width + 40 + (i ? 12 : 0); });
      return w;
    }
    while (chips.length > 1 && chipsWidth(chips) > right - left) chips.pop();
    if (chips.length) {
      var totalW = chipsWidth(chips);
      var chipX = cx - totalW / 2;
      chips.forEach(function (c, i) {
        var w = ctx.measureText(c).width + 40;
        ctx.fillStyle = i === 0 ? hexA(EL_COLORS[1], .16) : (i === 1 ? hexA(EL_COLORS[2], .20) : hexA(EL_COLORS[4], .14));
        roundRect(ctx, chipX, y, w, 40, 20);
        ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.textAlign = 'center';
        ctx.fillText(c, chipX + w / 2, y + 27);
        chipX += w + 12;
      });
      y += 46;
    }

    // The animal, in the day master's element palette
    var discSize = titleLines.length > 1 ? 166 : 226;
    var discCy = y + 26 + discSize / 2;
    if (img) animalDisc(ctx, img, cx, discCy, discSize, EL_COLORS[chart.dayMaster.element]);
    y = discCy + discSize / 2 + 24;

    function divider(at) {
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, at); ctx.lineTo(right, at); ctx.stroke();
    }
    function sectionLabel(text, at) {
      ctx.textAlign = 'left';
      ctx.fillStyle = C.muted;
      ctx.font = font(16, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
      spaced(ctx, text, left, at, 4);
    }

    /* ── Saju flower ── */
    var fTop = Math.max(y, 846);
    divider(fTop);
    sectionLabel(isKo ? '사주 꽃' : 'SAJU FLOWER', fTop + 46);

    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(46, 500) : font(46, 500);
    ctx.fillText(hook.flower.name, left, fTop + 104);
    var nameW = ctx.measureText(hook.flower.name).width;

    // the season it really blooms in, as a chip beside the name
    var seasonText = isKo ? hook.flower.season + '에 피는 꽃' : 'blooms in ' + hook.flower.season;
    ctx.font = isKo ? kr(20, 500) : font(20, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
    var chipW = ctx.measureText(seasonText).width + 32;
    var chipX = Math.min(left + nameW + 20, right - chipW);
    ctx.fillStyle = hexA(EL_COLORS[1], .18);
    roundRect(ctx, chipX, fTop + 72, chipW, 38, 19);
    ctx.fill();
    ctx.fillStyle = C.redDeep;
    ctx.textAlign = 'center';
    ctx.fillText(seasonText, chipX + chipW / 2, fTop + 98);

    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(26, 400) : font(26, 400);
    textLines(ctx, hook.flower.line, right - left, 2, isKo).forEach(function (l, i) {
      ctx.fillText(l, left, fTop + 152 + i * 36);
    });

    ctx.fillStyle = C.muted;
    ctx.font = isKo ? kr(22, 400) : font(22, 400);
    ctx.fillText(hook.flower.when, left, fTop + 240);

    /* ── Lucky colour ── */
    var cTop = fTop + 272;
    divider(cTop);
    sectionLabel(isKo ? '럭키 컬러' : 'LUCKY COLOUR', cTop + 46);

    var swx = left + 54, swy = cTop + 138, swr = 54;
    ctx.beginPath(); ctx.arc(swx, swy, swr, 0, Math.PI * 2);
    ctx.fillStyle = hook.color.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(59,50,40,.18)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(swx, swy, swr - 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(42, 500) : font(42, 500);
    ctx.fillText(hook.color.name, left + 142, cTop + 130);
    ctx.fillStyle = C.muted;
    ctx.font = font(22, 600, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.fillText(String(hook.color.hex).toUpperCase(), left + 142, cTop + 166);

    ctx.fillStyle = C.ink;
    ctx.font = isKo ? kr(25, 400) : font(25, 400);
    textLines(ctx, hook.color.why, right - left, 2, isKo).forEach(function (l, i) {
      ctx.fillText(l, left, cTop + 218 + i * 34);
    });

    /* ── Saju BGM: the K-POP pick and the instrumental mood ── */
    var bTop = cTop + 292;
    divider(bTop);
    sectionLabel(isKo ? '사주 BGM' : 'SAJU BGM', bTop + 46);

    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.font = isKo ? kr(40, 500) : font(40, 500);
    ctx.fillText(hook.bgm.genre, left, bTop + 104);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.redDeep;
    ctx.font = font(24, 700, '-apple-system, "Segoe UI", Arial, sans-serif');
    ctx.fillText(hook.bgm.tempo, right, bTop + 104);

    function pickRow(tag, text, at, strong) {
      ctx.textAlign = 'left';
      ctx.font = font(16, 800, '-apple-system, "Segoe UI", Arial, sans-serif');
      var tw = ctx.measureText(tag).width + 26;
      ctx.fillStyle = strong ? hexA(EL_COLORS[1], .20) : 'rgba(59,50,40,.08)';
      roundRect(ctx, left, at - 26, tw, 38, 8);
      ctx.fill();
      ctx.fillStyle = strong ? C.redDeep : C.muted;
      ctx.textAlign = 'center';
      ctx.fillText(tag, left + tw / 2, at + 1);
      ctx.textAlign = 'left';
      ctx.fillStyle = strong ? C.ink : 'rgba(59,50,40,.78)';
      ctx.font = isKo ? kr(28, strong ? 500 : 400) : font(28, strong ? 500 : 400);
      textLines(ctx, text, right - (left + tw + 18), 1, isKo).forEach(function (l) {
        ctx.fillText(l, left + tw + 18, at + 1);
      });
    }
    pickRow(isKo ? 'K-POP' : 'K-POP', hook.bgm.track, bTop + 162, true);
    pickRow(isKo ? '무드' : 'MOOD', hook.bgm.moodTrack, bTop + 214, false);

    ctx.textAlign = 'left';
    ctx.fillStyle = C.muted;
    ctx.font = isKo ? kr(23, 400) : font(23, 400);
    var vibeLine = hook.bgm.vibe + (isKo ? ' · ' : ' — ') + hook.bgm.when;
    textLines(ctx, vibeLine, right - left, 2, isKo).forEach(function (l, i) {
      ctx.fillText(l, left, bTop + 268 + i * 34);
    });

    footer(ctx, W, H, pad,
      isKo ? '별명 · 꽃 · 컬러 · BGM · 아이돌' : 'archetype · flower · colour · bgm · idol',
      siteHost());
    return cv;
  }

  /* ── Public ─────────────────────────────────────────────────────────── */

  function render(chart, reading, opts) {
    opts = opts || {};
    return ensureFonts().then(function () {
      return loadZodiac(chart.pillars.day.branch, chart.dayMaster.element);
    }).then(function (img) {
      return opts.ratio === 'square'
        ? renderSquare(chart, reading, opts.lang || 'en', img)
        : renderStory(chart, reading, opts.lang || 'en', img);
    });
  }

  function renderCompatCard(facts, teaser, opts) {
    opts = opts || {};
    return ensureFonts().then(function () {
      return Promise.all([loadZodiac(facts.a.branch, facts.a.element),
                            loadZodiac(facts.b.branch, facts.b.element)]);
    }).then(function (imgs) {
      return renderCompat(facts, teaser, opts.lang || 'en', imgs[0], imgs[1], opts.ratio);
    });
  }

  function renderLoveCard(data, chart, teaser, opts) {
    opts = opts || {};
    return ensureFonts().then(function () {
      return loadZodiac(chart.pillars.day.branch, chart.dayMaster.element);
    }).then(function (img) {
      return renderLove(data, chart, teaser, opts.lang || 'en', img, opts.ratio);
    });
  }

  function renderHookCard(hook, chart, opts) {
    opts = opts || {};
    return ensureFonts().then(function () {
      return Promise.all([
        loadZodiac(chart.pillars.day.branch, chart.dayMaster.element),
        loadScene(hook.color.element)
      ]);
    }).then(function (loaded) {
      return renderHook(hook, chart, opts.lang || 'en', loaded[0], loaded[1]);
    });
  }

  function blob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('canvas.toBlob failed')); }, 'image/png');
    });
  }

  root.KCard = {
    render: render,
    renderCompat: renderCompatCard,
    renderLove: renderLoveCard,
    renderHook: renderHookCard,
    blob: blob
  };
})(window);
