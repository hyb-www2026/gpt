/* 前途无量 V0.1 通用小工具 */
(function (global) {
  'use strict';
  const QW = global.QW = global.QW || {};
  const U = {
    clamp(v, a, b) { return v < a ? a : (v > b ? b : v); },
    rand(a, b) { if (b === undefined) { b = a; a = 0; } return a + Math.random() * (b - a); },
    randInt(a, b) { return Math.floor(U.rand(a, b + 1)); },
    dist(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return Math.sqrt(dx * dx + dy * dy); },
    norm(x, y) { const l = Math.sqrt(x * x + y * y) || 1; return { x: x / l, y: y / l }; },
    angleDiff(a, b) {
      let d = a - b;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return d;
    },
    /* 圆与矩形碰撞，若重叠返回推出后的圆心，否则返回 null */
    circleRect(px, py, r, rect) {
      const cx = U.clamp(px, rect.x, rect.x + rect.w);
      const cy = U.clamp(py, rect.y, rect.y + rect.h);
      const dx = px - cx, dy = py - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) return null;
      if (d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = r - d;
        return { x: px + dx / d * push, y: py + dy / d * push };
      }
      const left = px - rect.x, right = rect.x + rect.w - px;
      const top = py - rect.y, bot = rect.y + rect.h - py;
      const m = Math.min(left, right, top, bot);
      if (m === left) return { x: rect.x - r, y: py };
      if (m === right) return { x: rect.x + rect.w + r, y: py };
      if (m === top) return { x: px, y: rect.y - r };
      return { x: px, y: rect.y + rect.h + r };
    },
    /* 固定种子伪随机（用于背景纹理，保证每次一致） */
    seeded(seed) {
      let s = seed >>> 0;
      return function () {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }
  };
  QW.Utils = U;
  if (typeof module !== 'undefined' && module.exports) module.exports = U;
})(typeof window !== 'undefined' ? window : globalThis);
