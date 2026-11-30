'use strict';

class DrawEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.foldCount = 4;
    this.mirror = true;
    this.brushSize = 8;
    this.brushColor = '#ffffff';
    this.brushOpacity = 1.0;
    this.brushType = 'round';
    this.showGuidelines = true;
    this.bgColor = '#000000';
  }

  get centerX() {
    return this.canvas.width / 2;
  }

  get centerY() {
    return this.canvas.height / 2;
  }

  getSymmetryPoints(x, y) {
    const cx = this.centerX;
    const cy = this.centerY;
    const dx = x - cx;
    const dy = y - cy;
    const points = [];
    const angleStep = (2 * Math.PI) / this.foldCount;

    for (let i = 0; i < this.foldCount; i++) {
      const angle = i * angleStep;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rx = cx + dx * cos - dy * sin;
      const ry = cy + dx * sin + dy * cos;
      points.push({ x: rx, y: ry, angle });

      if (this.mirror) {
        const mx = cx + dx * cos + dy * sin;
        const my = cy + dx * sin - dy * cos;
        points.push({ x: mx, y: my, angle, mirrored: true });
      }
    }

    return points;
  }

  drawBrushAt(x, y, size, color, opacity) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;

    if (this.brushType === 'round') {
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.brushType === 'square') {
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    } else if (this.brushType === 'calligraphy') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.PI / 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, size / 4, size / 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  drawSymmetricBrush(x, y, size, color, opacity) {
    const points = this.getSymmetryPoints(x, y);
    for (const pt of points) {
      this.drawBrushAt(pt.x, pt.y, size, color, opacity);
    }
  }

  drawSymmetricLine(x1, y1, x2, y2, size, color, opacity) {
    const ctx = this.ctx;
    const pts1 = this.getSymmetryPoints(x1, y1);
    const pts2 = this.getSymmetryPoints(x2, y2);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';

    for (let i = 0; i < pts1.length; i++) {
      ctx.beginPath();
      ctx.moveTo(pts1[i].x, pts1[i].y);
      ctx.lineTo(pts2[i].x, pts2[i].y);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawSymmetricQuadratic(x0, y0, x1, y1, x2, y2, size, color, opacity) {
    const ctx = this.ctx;
    const ptsStart = this.getSymmetryPoints(x0, y0);
    const ptsCtrl = this.getSymmetryPoints(x1, y1);
    const ptsEnd = this.getSymmetryPoints(x2, y2);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < ptsStart.length; i++) {
      ctx.beginPath();
      ctx.moveTo(ptsStart[i].x, ptsStart[i].y);
      ctx.quadraticCurveTo(ptsCtrl[i].x, ptsCtrl[i].y, ptsEnd[i].x, ptsEnd[i].y);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawSymmetricCircle(cx, cy, radius, size, color, opacity) {
    const ctx = this.ctx;
    const centers = this.getSymmetryPoints(cx, cy);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;

    for (const pt of centers) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawGuidelines() {
    if (!this.showGuidelines) return;

    const ctx = this.ctx;
    const cx = this.centerX;
    const cy = this.centerY;
    const r = Math.max(this.canvas.width, this.canvas.height);
    const totalLines = this.mirror ? this.foldCount * 2 : this.foldCount;
    const angleStep = Math.PI / (this.mirror ? this.foldCount : this.foldCount / 2 || this.foldCount);

    ctx.save();
    const isLightBg = this._isLightBackground();
    ctx.strokeStyle = isLightBg ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);

    for (let i = 0; i < totalLines; i++) {
      const angle = i * (Math.PI / totalLines * 2);
      ctx.beginPath();
      ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      ctx.lineTo(cx - r * Math.cos(angle), cy - r * Math.sin(angle));
      ctx.stroke();
    }

    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = isLightBg ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.25)';
    ctx.fill();

    ctx.restore();
  }

  _isLightBackground() {
    const hex = this.bgColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 128;
  }

  fillBackground() {
    this.ctx.fillStyle = this.bgColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.scale(dpr, dpr);
  }

  exportHighRes(scale = 2) {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.width / dpr;
    const h = this.canvas.height / dpr;
    const offscreen = document.createElement('canvas');
    offscreen.width = w * scale;
    offscreen.height = h * scale;
    const offCtx = offscreen.getContext('2d');
    offCtx.drawImage(this.canvas, 0, 0, offscreen.width, offscreen.height);
    return offscreen;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DrawEngine };
}
