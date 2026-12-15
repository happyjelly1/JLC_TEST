const results = { outline: null, holes: [], errors: [] };
try {
  const poly = eda.pcb_MathPolygon.createPolygon(['R', 0, 1380, 2200, 1380, 0, 80]);
  const line = await eda.pcb_PrimitivePolyline.create('', 11, poly, 10, false);
  results.outline = line ? { id: line.getState_PrimitiveId(), layer: line.getState_Layer(), width: line.getState_LineWidth() } : null;
} catch (e) { results.errors.push({ stage: 'outline', error: e.message }); }
const holes = [[160,160],[2040,160],[160,1210],[2040,1210]];
for (const [x, y] of holes) {
  try {
    const pad = await eda.pcb_PrimitivePad.create(12, '', x, y, 0, ['ELLIPSE', 110, 110], '', ['ROUND', 98.425], 0, 0, 0, false, 0);
    results.holes.push({ x, y, id: pad?.getState_PrimitiveId?.(), hole: pad?.getState_Hole?.() });
  } catch (e) { results.errors.push({ stage: 'hole', x, y, error: e.message }); }
}
let save = null; try { save = await eda.pcb_Document.save(); } catch (e) { save = 'save error: ' + e.message; }
const zoom = await eda.pcb_Document.zoomToBoardOutline?.();
return { results, save, zoom };
