const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const pick = ['U2','USB1','J1','D3','SW1','U1'];
const out = [];
for (const c of arr) {
  const d = c.getState_Designator ? c.getState_Designator() : c.designator;
  if (!pick.includes(d)) continue;
  let pads = c.pads;
  if (pads && typeof pads === 'object') {
    pads = Array.isArray(pads) ? pads.map(p => ({ id: p.primitiveId, number: p.number, net: p.net, x: p.x, y: p.y, layer: p.layer, w: p.width, h: p.height })) : Object.values(pads).map(p => ({ id: p.primitiveId, number: p.number, net: p.net, x: p.x, y: p.y, layer: p.layer, w: p.width, h: p.height }));
  }
  out.push({ d, primitiveId: c.primitiveId, x: c.x, y: c.y, rotation: c.rotation, layer: c.layer, footprint: c.footprint, designator: c.designator, name: c.name, pads });
}
return out;
