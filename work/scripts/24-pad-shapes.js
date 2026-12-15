const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const out = {};
for (const d of ['U2','J1','USB1','R1','D3','SW1']) {
  const c = arr.find(x => x.designator === d);
  const pins = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.primitiveId);
  out[d] = pins.map(p => {
    let pad = null, padKeys = null;
    try { pad = p.getState_Pad(); padKeys = pad && typeof pad === 'object' ? Object.keys(pad) : null; } catch (e) { pad = 'ERR:' + e.message; }
    return { num: p.getState_PadNumber(), net: p.getState_Net(), x: p.getState_X(), y: p.getState_Y(), rot: p.getState_Rotation(), layer: p.getState_Layer(), pad };
  });
}
return out;
