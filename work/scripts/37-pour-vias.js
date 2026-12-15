const out = { vias: [], pour: null, rebuild: null, errors: [], drc: null, drcBool: null };
for (const [x, y] of [[950,1102],[1010,1102],[950,1138],[1010,1138]]) {
  try {
    const via = await eda.pcb_PrimitiveVia.create('GND', x, y, 12, 24);
    out.vias.push({ x, y, id: via?.getState_PrimitiveId?.() });
  } catch (e) { out.errors.push({ stage: 'via', x, y, error: e.message }); }
}
try {
  const poly = eda.pcb_MathPolygon.createPolygon(['R', 30, 1350, 2140, 1320, 0, 50]);
  const pour = await eda.pcb_PrimitivePour.create('GND', 2, poly, 'solid', false, 'GND_BOTTOM', 0, 10, false);
  out.pour = { id: pour?.getState_PrimitiveId?.(), layer: pour?.getState_Layer?.(), net: pour?.getState_Net?.(), name: pour?.getState_PourName?.(), priority: pour?.getState_PourPriority?.() };
} catch (e) { out.errors.push({ stage: 'pour', error: e.message }); }
try {
  const rebuilt = await eda.pcb_PrimitivePour.rebuildAllCopperRegions();
  out.rebuild = { count: Array.isArray(rebuilt) ? rebuilt.length : null };
} catch (e) { out.errors.push({ stage: 'rebuild', error: e.message }); }
try { await eda.pcb_Document.save(); } catch (e) { out.errors.push({ stage: 'save', error: e.message }); }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('pour-drc-wait', 2000, r));
try { out.drc = await eda.pcb_Drc.check(true, false, true); out.drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { out.errors.push({ stage: 'drc', error: e.message }); }
return out;
