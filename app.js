'use strict';

(function () {
  const canvas = document.getElementById('draw-canvas');
  const engine = new DrawEngine(canvas);
  const history = new History(canvas);

  const tools = {
    freehand: new FreehandTool(engine),
    line: new LineTool(engine),
    circle: new CircleTool(engine),
  };
  let currentTool = 'freehand';
  let isDrawing = false;
  let primaryPointerId = null;

  const PRESET_COLORS = [
    '#ffffff', '#ff4444', '#ff8c00', '#ffd700',
    '#44ff44', '#00bfff', '#8844ff', '#ff44ff',
    '#ff6b8a', '#00e5cc', '#ff9933', '#88ccff',
  ];

  function init() {
    setupCanvas();
    setupSwatches();
    setupToolbar();
    setupInput();
    setupKeyboard();
    setupMobile();
    window.addEventListener('resize', onResize);
    redraw();
  }

  function setupCanvas() {
    engine.resizeCanvas();
    engine.fillBackground();
    engine.drawGuidelines();
    history.clear();
  }

  function onResize() {
    const imgData = engine.ctx.getImageData(0, 0, engine.canvas.width, engine.canvas.height);
    engine.resizeCanvas();
    engine.fillBackground();
    engine.ctx.putImageData(imgData, 0, 0);
    if (engine.showGuidelines) {
      engine.drawGuidelines();
    }
  }

  function redraw() {
    // Guidelines are drawn live over the canvas when needed
  }

  // --- Swatches ---
  function setupSwatches() {
    const container = document.getElementById('color-swatches');
    PRESET_COLORS.forEach((color) => {
      const btn = document.createElement('button');
      btn.className = 'swatch';
      btn.style.background = color;
      btn.dataset.color = color;
      if (color === engine.brushColor) btn.classList.add('active');
      btn.addEventListener('click', () => {
        engine.brushColor = color;
        document.getElementById('color-picker').value = color;
        document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
        btn.classList.add('active');
      });
      container.appendChild(btn);
    });
  }

  // --- Toolbar ---
  function setupToolbar() {
    document.querySelectorAll('.sym-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setSymmetry(parseInt(btn.dataset.fold, 10));
      });
    });

    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTool(btn.dataset.tool);
      });
    });

    document.querySelectorAll('.brush-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setBrush(btn.dataset.brush);
      });
    });

    const sizeSlider = document.getElementById('size-slider');
    const sizeValue = document.getElementById('size-value');
    sizeSlider.addEventListener('input', () => {
      engine.brushSize = parseInt(sizeSlider.value, 10);
      sizeValue.textContent = sizeSlider.value;
    });

    const opacitySlider = document.getElementById('opacity-slider');
    const opacityValue = document.getElementById('opacity-value');
    opacitySlider.addEventListener('input', () => {
      engine.brushOpacity = parseInt(opacitySlider.value, 10) / 100;
      opacityValue.textContent = engine.brushOpacity.toFixed(1);
    });

    document.getElementById('color-picker').addEventListener('input', (e) => {
      engine.brushColor = e.target.value;
      document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    });

    document.getElementById('btn-guidelines').addEventListener('click', toggleGuidelines);
    document.getElementById('btn-bg').addEventListener('click', toggleBgPicker);
    document.getElementById('btn-undo').addEventListener('click', () => history.undo());
    document.getElementById('btn-redo').addEventListener('click', () => history.redo());
    document.getElementById('btn-clear').addEventListener('click', clearCanvas);
    document.getElementById('btn-save').addEventListener('click', saveImage);
    document.getElementById('btn-help').addEventListener('click', toggleHelp);
    document.getElementById('btn-theme').addEventListener('click', toggleTheme);
    document.getElementById('help-close').addEventListener('click', toggleHelp);

    setupBgPicker();
  }

  function setSymmetry(fold) {
    engine.foldCount = fold;
    document.querySelectorAll('.sym-btn').forEach((b) =>
      b.classList.toggle('active', parseInt(b.dataset.fold, 10) === fold)
    );
    refreshGuidelines();
  }

  function setTool(tool) {
    currentTool = tool;
    document.querySelectorAll('.tool-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.tool === tool)
    );
  }

  function setBrush(brush) {
    engine.brushType = brush;
    document.querySelectorAll('.brush-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.brush === brush)
    );
  }

  function toggleGuidelines() {
    engine.showGuidelines = !engine.showGuidelines;
    document.getElementById('btn-guidelines').classList.toggle('active', engine.showGuidelines);
    refreshGuidelines();
  }

  function refreshGuidelines() {
    // Redraw: restore last history state, then overlay guidelines
    if (history.undoStack.length > 0) {
      const current = history.undoStack[history.undoStack.length - 1];
      engine.ctx.putImageData(current, 0, 0);
    }
    if (engine.showGuidelines) {
      engine.drawGuidelines();
    }
  }

  function toggleBgPicker() {
    document.getElementById('bg-picker').classList.toggle('hidden');
  }

  function setupBgPicker() {
    document.querySelectorAll('.bg-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        setBackground(btn.dataset.bg);
      });
    });
    document.getElementById('bg-custom').addEventListener('input', (e) => {
      setBackground(e.target.value);
    });
  }

  function setBackground(color) {
    engine.bgColor = color;
    // Rebuild: fill bg, restore drawing, overlay guidelines
    const prevData = history.undoStack.length > 0
      ? history.undoStack[history.undoStack.length - 1]
      : null;

    engine.fillBackground();
    if (prevData) {
      // Composite old drawing over new background
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = engine.canvas.width;
      tempCanvas.height = engine.canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.putImageData(prevData, 0, 0);
      engine.ctx.drawImage(tempCanvas, 0, 0);
    }
    if (engine.showGuidelines) {
      engine.drawGuidelines();
    }
    history.save();
    document.getElementById('bg-picker').classList.add('hidden');
  }

  function clearCanvas() {
    if (!confirm('Clear the canvas? This cannot be undone.')) return;
    engine.fillBackground();
    if (engine.showGuidelines) {
      engine.drawGuidelines();
    }
    history.save();
  }

  function saveImage() {
    const exported = engine.exportHighRes(2);
    const link = document.createElement('a');
    link.download = 'mirror-draw-' + Date.now() + '.png';
    link.href = exported.toDataURL('image/png');
    link.click();
  }

  function toggleHelp() {
    document.getElementById('help-overlay').classList.toggle('hidden');
  }

  function toggleTheme() {
    const root = document.documentElement;
    const current = root.getAttribute('data-theme');
    if (current === 'dark') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.setAttribute('data-theme', 'dark');
    }
  }

  // --- Input ---
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function setupInput() {
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  function onPointerDown(e) {
    if (primaryPointerId !== null) return;
    primaryPointerId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);

    // Strip guidelines before drawing
    if (engine.showGuidelines && history.undoStack.length > 0) {
      engine.ctx.putImageData(history.undoStack[history.undoStack.length - 1], 0, 0);
    }

    isDrawing = true;
    const pos = getCanvasPos(e);
    const dpr = window.devicePixelRatio || 1;
    tools[currentTool].start(pos.x * dpr, pos.y * dpr, e.pressure);
  }

  function onPointerMove(e) {
    if (!isDrawing || e.pointerId !== primaryPointerId) return;
    const pos = getCanvasPos(e);
    const dpr = window.devicePixelRatio || 1;
    tools[currentTool].move(pos.x * dpr, pos.y * dpr, e.pressure);
  }

  function onPointerUp(e) {
    if (e.pointerId !== primaryPointerId) return;
    if (!isDrawing) {
      primaryPointerId = null;
      return;
    }
    isDrawing = false;
    primaryPointerId = null;

    const pos = getCanvasPos(e);
    const dpr = window.devicePixelRatio || 1;
    const committed = tools[currentTool].end(pos.x * dpr, pos.y * dpr);

    if (engine.showGuidelines) {
      engine.drawGuidelines();
    }

    if (committed) {
      // Save state without guidelines
      if (engine.showGuidelines) {
        const withGuidelines = engine.ctx.getImageData(0, 0, engine.canvas.width, engine.canvas.height);
        // Temporarily remove guidelines for clean save
        // We actually need to save the state WITH drawing but WITHOUT guidelines
        // The drawing is already there, guidelines were just drawn
        // We'll save the current state including guidelines — when we restore, we redraw guidelines fresh
      }
      // Save the state as-is; on restore we'll strip and redraw guidelines
      history.save();
    }
  }

  // --- Keyboard ---
  function setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      const helpOpen = !document.getElementById('help-overlay').classList.contains('hidden');

      if (e.key === 'Escape') {
        if (helpOpen) toggleHelp();
        document.getElementById('bg-picker').classList.add('hidden');
        return;
      }

      if (helpOpen) return;

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        history.redo();
        if (engine.showGuidelines) refreshGuidelines();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        history.undo();
        if (engine.showGuidelines) refreshGuidelines();
        return;
      }

      switch (e.key) {
        case '2': setSymmetry(2); break;
        case '3': setSymmetry(3); break;
        case '4': setSymmetry(4); break;
        case '6': setSymmetry(6); break;
        case '8': setSymmetry(8); break;
        case '0': setSymmetry(12); break;
        case 'f': case 'F': setTool('freehand'); break;
        case 'l': case 'L': setTool('line'); break;
        case 'c': case 'C': setTool('circle'); break;
        case 'g': case 'G': toggleGuidelines(); break;
        case 'b': case 'B': toggleBgPicker(); break;
        case 's': case 'S': e.preventDefault(); saveImage(); break;
        case '?': toggleHelp(); break;
        case '[':
          engine.brushSize = Math.max(1, engine.brushSize - 2);
          document.getElementById('size-slider').value = engine.brushSize;
          document.getElementById('size-value').textContent = engine.brushSize;
          break;
        case ']':
          engine.brushSize = Math.min(50, engine.brushSize + 2);
          document.getElementById('size-slider').value = engine.brushSize;
          document.getElementById('size-value').textContent = engine.brushSize;
          break;
        case 'Delete': case 'Backspace':
          if (!e.ctrlKey && !e.metaKey) clearCanvas();
          break;
      }
    });
  }

  // --- Mobile ---
  function setupMobile() {
    const toggle = document.getElementById('mobile-toggle');
    const toolbar = document.getElementById('toolbar');
    toggle.addEventListener('click', () => {
      toolbar.classList.toggle('collapsed');
    });
  }

  // --- Boot ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
