const texts = [
  { x: 200, y: 1000, t: 'USB-C 5V', s: 28, w: 4 },
  { x: 180, y: 885, t: 'POWER', s: 24, w: 3 },
  { x: 320, y: 465, t: 'Li-ion 3.7V', s: 24, w: 3 },
  { x: 1200, y: 380, t: '555 BREATHING LIGHT  v1.0', s: 45, w: 6 },
  { x: 1200, y: 330, t: 'CHARGE: RED   FULL: GREEN', s: 22, w: 3 },
  { x: 1200, y: 295, t: 'USB-C 5V  |  1S Li-ion 3.7V', s: 22, w: 3 },
  { x: 1200, y: 260, t: 'TP4056 + DW01A + FS8205A + TLC555', s: 18, w: 2.5 }
];
const created = [], errors = [];
for (const item of texts) {
  try {
    const s = await eda.pcb_PrimitiveString.create(3, item.x, item.y, item.t, 'default', item.s, item.w, 3, 0, false, 0, false, false);
    created.push({ id: s?.getState_PrimitiveId?.(), text: item.t });
  } catch (e) { errors.push({ text: item.t, error: e.message }); }
}
await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('silk-drc-wait', 1500, r));
let drc = null, drcBool = null;
try { drc = await eda.pcb_Drc.check(true, false, true); drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { errors.push({ stage: 'drc', error: e.message }); }
return { created, errors, drc, drcBool };
