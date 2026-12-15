const plan = {
  USB1: [560, 1174, 180],
  U2: [980, 1120, 0],
  C6: [640, 800, 0], C7: [820, 800, 0],
  R9: [510, 930, 0], R10: [680, 930, 0],
  R7: [850, 1320, 0], D1: [1030, 1320, 0], R8: [1210, 1320, 0], D2: [1390, 1320, 0],
  C8: [1190, 1120, 0],
  R6: [1000, 870, 0],
  J1: [450, 200, 0],
  U4: [760, 240, 0], U3: [940, 240, 0],
  R11: [1080, 380, 0], R12: [840, 380, 0], C9: [1120, 200, 0],
  SW1: [300, 620, 0],
  U1: [1450, 760, 0],
  R1: [1330, 960, 0], R2: [1500, 980, 0], C1: [1650, 840, 0],
  C3: [1350, 560, 0], C4: [1530, 560, 0], C5: [1710, 560, 0], R3: [1890, 560, 0], C2: [1890, 700, 0],
  Q1: [1750, 1000, 0], R4: [1540, 1120, 0], R5: [1980, 1000, 0], D3: [1820, 1230, 0]
};
const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const moved = [], errors = [];
for (const c of arr) {
  const p = plan[c.designator];
  if (!p) { errors.push({ d: c.designator, error: 'NO_PLAN' }); continue; }
  try {
    await eda.pcb_PrimitiveComponent.modify(c.primitiveId, { x: p[0], y: p[1], rotation: p[2] });
    moved.push(c.designator);
  } catch (e) { errors.push({ d: c.designator, error: e.message }); }
}
let save = null;
try { save = await eda.pcb_Document.save(); } catch (e) { save = 'save error: ' + e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('pcb-move-wait', 500, r));
const comps2 = await eda.pcb_PrimitiveComponent.get(ids);
const arr2 = Array.isArray(comps2) ? comps2 : Object.values(comps2);
const verify = arr2.filter(c => plan[c.designator]).map(c => ({ d: c.designator, x: c.x, y: c.y, r: c.rotation }));
return { movedCount: moved.length, moved, errors, save, verify };
