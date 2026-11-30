'use strict';

class History {
  constructor(canvas, maxStates = 50) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.maxStates = maxStates;
    this.undoStack = [];
    this.redoStack = [];
    this._saveInitial();
  }

  _saveInitial() {
    this.undoStack = [this._capture()];
    this.redoStack = [];
  }

  _capture() {
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }

  save() {
    this.undoStack.push(this._capture());
    if (this.undoStack.length > this.maxStates + 1) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo() {
    if (this.undoStack.length <= 1) return false;
    const current = this.undoStack.pop();
    this.redoStack.push(current);
    const prev = this.undoStack[this.undoStack.length - 1];
    this.ctx.putImageData(prev, 0, 0);
    return true;
  }

  redo() {
    if (this.redoStack.length === 0) return false;
    const state = this.redoStack.pop();
    this.undoStack.push(state);
    this.ctx.putImageData(state, 0, 0);
    return true;
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
    this._saveInitial();
  }

  get canUndo() {
    return this.undoStack.length > 1;
  }

  get canRedo() {
    return this.redoStack.length > 0;
  }

  get undoCount() {
    return this.undoStack.length - 1;
  }

  get redoCount() {
    return this.redoStack.length;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { History };
}
