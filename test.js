'use strict';

const results = { pass: 0, fail: 0, errors: [] };

function assert(condition, msg) {
  if (condition) {
    results.pass++;
  } else {
    results.fail++;
    results.errors.push(msg);
    console.error('FAIL: ' + msg);
  }
}

function approxEq(a, b, eps = 0.001) {
  return Math.abs(a - b) < eps;
}

function runTests() {
  testSymmetryPointCount();
  testSymmetryAngles2Fold();
  testSymmetryAngles4Fold();
  testSymmetryAngles6Fold();
  testSymmetryAngles8Fold();
  testSymmetryAngles12Fold();
  testSymmetryAngles3Fold();
  testSymmetryCenterPoint();
  testMirrorDoubles();
  testBrushTypes();
  testHistoryUndoRedo();
  testHistoryMaxStates();
  testHistoryClear();
  testHistoryCanFlags();
  testExportDimensions();
  testFreehandToolStartEnd();
  testLineToolStartEnd();
  testCircleToolStartEnd();
  testPressureSize();
  testQuadraticCurveDrawing();
  testGuidelinesToggle();
  testColorSwatches();
  testSliderValues();

  console.log(`\nResults: ${results.pass} passed, ${results.fail} failed`);
  if (results.errors.length > 0) {
    console.log('Failures:');
    results.errors.forEach((e) => console.log('  - ' + e));
  }
  return results;
}

function testSymmetryPointCount() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);

  [2, 3, 4, 6, 8, 12].forEach((fold) => {
    engine.foldCount = fold;
    engine.mirror = true;
    const pts = engine.getSymmetryPoints(250, 150);
    assert(pts.length === fold * 2, `${fold}-fold with mirror should give ${fold * 2} points, got ${pts.length}`);
  });

  engine.mirror = false;
  engine.foldCount = 4;
  const pts = engine.getSymmetryPoints(250, 150);
  assert(pts.length === 4, `4-fold without mirror should give 4 points, got ${pts.length}`);
}

function testSymmetryAngles2Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 2;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  // point at angle 0: original position
  assert(approxEq(pts[0].x, 300) && approxEq(pts[0].y, 200), '2-fold: first point is original');
  // point at angle π: rotated 180°
  assert(approxEq(pts[1].x, 100) && approxEq(pts[1].y, 200), '2-fold: second point is 180° rotation');
}

function testSymmetryAngles4Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 4;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  assert(approxEq(pts[0].x, 300) && approxEq(pts[0].y, 200), '4-fold: first at original');
  assert(approxEq(pts[1].x, 200) && approxEq(pts[1].y, 300), '4-fold: second at 90°');
  assert(approxEq(pts[2].x, 100) && approxEq(pts[2].y, 200), '4-fold: third at 180°');
  assert(approxEq(pts[3].x, 200) && approxEq(pts[3].y, 100), '4-fold: fourth at 270°');
}

function testSymmetryAngles6Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 6;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  assert(pts.length === 6, '6-fold gives 6 points');
  // All points should be equidistant from center
  const cx = 200, cy = 200;
  const r0 = Math.hypot(pts[0].x - cx, pts[0].y - cy);
  pts.forEach((pt, i) => {
    const r = Math.hypot(pt.x - cx, pt.y - cy);
    assert(approxEq(r, r0, 0.01), `6-fold: point ${i} distance from center matches (${r.toFixed(2)} vs ${r0.toFixed(2)})`);
  });
}

function testSymmetryAngles8Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 8;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  assert(pts.length === 8, '8-fold gives 8 points');
  const cx = 200, cy = 200;
  const r0 = Math.hypot(pts[0].x - cx, pts[0].y - cy);
  for (const pt of pts) {
    assert(approxEq(Math.hypot(pt.x - cx, pt.y - cy), r0, 0.01), '8-fold: all equidistant from center');
  }
}

function testSymmetryAngles12Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 12;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  assert(pts.length === 12, '12-fold gives 12 points');
}

function testSymmetryAngles3Fold() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 3;
  engine.mirror = false;
  const pts = engine.getSymmetryPoints(300, 200);
  assert(pts.length === 3, '3-fold gives 3 points');
  // 120° apart
  const cx = 200, cy = 200;
  const angles = pts.map((p) => Math.atan2(p.y - cy, p.x - cx));
  let diff01 = angles[1] - angles[0];
  while (diff01 < 0) diff01 += 2 * Math.PI;
  while (diff01 > 2 * Math.PI) diff01 -= 2 * Math.PI;
  assert(approxEq(diff01, (2 * Math.PI) / 3, 0.05), '3-fold: points are 120° apart');
}

function testSymmetryCenterPoint() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 6;
  engine.mirror = true;
  const pts = engine.getSymmetryPoints(200, 200);
  // All points should be at center
  for (const pt of pts) {
    assert(approxEq(pt.x, 200, 0.01) && approxEq(pt.y, 200, 0.01), 'Center point maps to itself');
  }
}

function testMirrorDoubles() {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 4;
  engine.mirror = true;
  const pts = engine.getSymmetryPoints(250, 150);
  assert(pts.length === 8, '4-fold mirror gives 8 points');
  const mirrored = pts.filter((p) => p.mirrored);
  assert(mirrored.length === 4, '4 of 8 are mirrored');
}

function testBrushTypes() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const engine = new DrawEngine(canvas);

  ['round', 'square', 'calligraphy'].forEach((type) => {
    engine.brushType = type;
    engine.drawBrushAt(50, 50, 10, '#ff0000', 1.0);
    const pixel = engine.ctx.getImageData(50, 50, 1, 1).data;
    assert(pixel[0] > 200, `Brush type '${type}' draws red at center`);
    engine.ctx.clearRect(0, 0, 100, 100);
  });
}

function testHistoryUndoRedo() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  const hist = new History(canvas);

  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 50, 50);
  hist.save();

  ctx.fillStyle = '#00ff00';
  ctx.fillRect(50, 50, 50, 50);
  hist.save();

  assert(hist.undoCount === 2, 'History has 2 undoable states');
  assert(hist.canUndo, 'Can undo after 2 saves');

  hist.undo();
  assert(hist.undoCount === 1, 'After undo, 1 undoable state');
  assert(hist.canRedo, 'Can redo after undo');

  hist.redo();
  assert(hist.undoCount === 2, 'After redo, back to 2');
}

function testHistoryMaxStates() {
  const canvas = document.createElement('canvas');
  canvas.width = 10;
  canvas.height = 10;
  const ctx = canvas.getContext('2d');
  const hist = new History(canvas, 5);

  for (let i = 0; i < 10; i++) {
    ctx.fillRect(0, 0, 1, 1);
    hist.save();
  }

  assert(hist.undoStack.length <= 6, `Max states enforced: stack size ${hist.undoStack.length} <= 6`);
}

function testHistoryClear() {
  const canvas = document.createElement('canvas');
  canvas.width = 10;
  canvas.height = 10;
  const hist = new History(canvas);
  hist.save();
  hist.save();
  hist.clear();
  assert(hist.undoCount === 0, 'After clear, undoCount is 0');
  assert(hist.redoCount === 0, 'After clear, redoCount is 0');
}

function testHistoryCanFlags() {
  const canvas = document.createElement('canvas');
  canvas.width = 10;
  canvas.height = 10;
  const hist = new History(canvas);
  assert(!hist.canUndo, 'Cannot undo at start');
  assert(!hist.canRedo, 'Cannot redo at start');
  hist.save();
  assert(hist.canUndo, 'Can undo after save');
}

function testExportDimensions() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 100;
  const engine = new DrawEngine(canvas);
  const exported = engine.exportHighRes(2);
  assert(exported.width === 400, `Export width is 2x: ${exported.width}`);
  assert(exported.height === 200, `Export height is 2x: ${exported.height}`);
}

function testFreehandToolStartEnd() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 2;
  engine.mirror = false;
  const tool = new FreehandTool(engine);
  tool.start(100, 50, 0.5);
  assert(tool.drawing === true, 'Freehand: drawing flag set on start');
  tool.move(110, 60, 0.5);
  const committed = tool.end();
  assert(committed === true, 'Freehand: end returns true');
  assert(tool.drawing === false, 'Freehand: drawing flag cleared on end');
}

function testLineToolStartEnd() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 2;
  engine.mirror = false;
  const tool = new LineTool(engine);
  tool.start(50, 50);
  assert(tool.startPoint !== null, 'Line: startPoint set on start');
  tool.move(100, 100);
  const committed = tool.end(100, 100);
  assert(committed === true, 'Line: end returns true');
  assert(tool.startPoint === null, 'Line: startPoint cleared on end');
}

function testCircleToolStartEnd() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 2;
  engine.mirror = false;
  const tool = new CircleTool(engine);
  tool.start(100, 100);
  assert(tool.centerPoint !== null, 'Circle: centerPoint set on start');
  tool.move(150, 100);
  const committed = tool.end(150, 100);
  assert(committed === true, 'Circle: end returns true');
  assert(tool.centerPoint === null, 'Circle: centerPoint cleared on end');
}

function testPressureSize() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const engine = new DrawEngine(canvas);
  engine.brushSize = 20;
  const tool = new FreehandTool(engine);
  const low = tool._pressureSize(0.2);
  const high = tool._pressureSize(0.9);
  assert(low < high, `Low pressure (${low.toFixed(1)}) gives smaller size than high (${high.toFixed(1)})`);
  const none = tool._pressureSize(0);
  assert(none === 20, 'Zero pressure returns default size');
  const full = tool._pressureSize(1);
  assert(full === 20, 'Full pressure returns default size');
}

function testQuadraticCurveDrawing() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  const engine = new DrawEngine(canvas);
  engine.foldCount = 2;
  engine.mirror = false;
  engine.brushColor = '#ff0000';
  engine.drawSymmetricQuadratic(50, 100, 100, 50, 150, 100, 4, '#ff0000', 1.0);
  const pixel = engine.ctx.getImageData(100, 75, 1, 1).data;
  assert(pixel[0] > 100 || pixel[1] > 0, 'Quadratic curve draws visible pixels near control point');
}

function testGuidelinesToggle() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 200;
  const engine = new DrawEngine(canvas);
  engine.showGuidelines = true;
  assert(engine.showGuidelines === true, 'Guidelines start enabled');
  engine.showGuidelines = false;
  assert(engine.showGuidelines === false, 'Guidelines can be disabled');
}

function testColorSwatches() {
  const swatches = document.querySelectorAll('.swatch');
  assert(swatches.length === 12, `12 color swatches present, got ${swatches.length}`);
}

function testSliderValues() {
  const size = document.getElementById('size-slider');
  const opacity = document.getElementById('opacity-slider');
  assert(size.min === '1' && size.max === '50', 'Size slider range 1-50');
  assert(opacity.min === '10' && opacity.max === '100', 'Opacity slider range 10-100');
}

// Auto-run
runTests();
