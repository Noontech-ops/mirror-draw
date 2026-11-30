'use strict';

class FreehandTool {
  constructor(engine) {
    this.engine = engine;
    this.points = [];
    this.drawing = false;
  }

  start(x, y, pressure) {
    this.drawing = true;
    this.points = [{ x, y, pressure }];
    const size = this._pressureSize(pressure);
    this.engine.drawSymmetricBrush(x, y, size, this.engine.brushColor, this.engine.brushOpacity);
  }

  move(x, y, pressure) {
    if (!this.drawing) return;
    this.points.push({ x, y, pressure });
    const len = this.points.length;
    const size = this._pressureSize(pressure);

    if (len < 3) {
      const p0 = this.points[len - 2];
      const p1 = this.points[len - 1];
      this.engine.drawSymmetricLine(p0.x, p0.y, p1.x, p1.y, size, this.engine.brushColor, this.engine.brushOpacity);
    } else {
      const p0 = this.points[len - 3];
      const p1 = this.points[len - 2];
      const p2 = this.points[len - 1];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      this.engine.drawSymmetricQuadratic(
        (p0.x + p1.x) / 2, (p0.y + p1.y) / 2,
        p1.x, p1.y,
        mx, my,
        size, this.engine.brushColor, this.engine.brushOpacity
      );
    }
  }

  end() {
    this.drawing = false;
    this.points = [];
    return true;
  }

  _pressureSize(pressure) {
    if (pressure > 0 && pressure < 1) {
      return this.engine.brushSize * (0.3 + pressure * 0.7);
    }
    return this.engine.brushSize;
  }
}

class LineTool {
  constructor(engine) {
    this.engine = engine;
    this.startPoint = null;
    this.snapshotData = null;
  }

  start(x, y) {
    this.startPoint = { x, y };
    this.snapshotData = this.engine.ctx.getImageData(0, 0, this.engine.canvas.width, this.engine.canvas.height);
  }

  move(x, y) {
    if (!this.startPoint) return;
    this.engine.ctx.putImageData(this.snapshotData, 0, 0);
    this.engine.drawSymmetricLine(
      this.startPoint.x, this.startPoint.y,
      x, y,
      this.engine.brushSize, this.engine.brushColor, this.engine.brushOpacity
    );
  }

  end(x, y) {
    if (!this.startPoint) return false;
    this.engine.ctx.putImageData(this.snapshotData, 0, 0);
    this.engine.drawSymmetricLine(
      this.startPoint.x, this.startPoint.y,
      x, y,
      this.engine.brushSize, this.engine.brushColor, this.engine.brushOpacity
    );
    this.startPoint = null;
    this.snapshotData = null;
    return true;
  }
}

class CircleTool {
  constructor(engine) {
    this.engine = engine;
    this.centerPoint = null;
    this.snapshotData = null;
  }

  start(x, y) {
    this.centerPoint = { x, y };
    this.snapshotData = this.engine.ctx.getImageData(0, 0, this.engine.canvas.width, this.engine.canvas.height);
  }

  move(x, y) {
    if (!this.centerPoint) return;
    this.engine.ctx.putImageData(this.snapshotData, 0, 0);
    const radius = Math.hypot(x - this.centerPoint.x, y - this.centerPoint.y);
    this.engine.drawSymmetricCircle(
      this.centerPoint.x, this.centerPoint.y,
      radius,
      this.engine.brushSize, this.engine.brushColor, this.engine.brushOpacity
    );
  }

  end(x, y) {
    if (!this.centerPoint) return false;
    this.engine.ctx.putImageData(this.snapshotData, 0, 0);
    const radius = Math.hypot(x - this.centerPoint.x, y - this.centerPoint.y);
    this.engine.drawSymmetricCircle(
      this.centerPoint.x, this.centerPoint.y,
      radius,
      this.engine.brushSize, this.engine.brushColor, this.engine.brushOpacity
    );
    this.centerPoint = null;
    this.snapshotData = null;
    return true;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FreehandTool, LineTool, CircleTool };
}
