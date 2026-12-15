const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const c = arr.find(x => (x.getState_Designator ? x.getState_Designator() : x.designator) === 'U2');
const pads = Array.isArray(c.pads) ? c.pads : Object.values(c.pads || {});
const pad0 = pads[0];
return {
  compKeys: Object.keys(c),
  padCount: pads.length,
  padKeys: pad0 ? Object.keys(pad0) : null,
  padMethods: pad0 ? Object.keys(pad0).filter(k => typeof pad0[k] === 'function') : null,
  padSample: pad0,
  footprintKeys: c.footprint ? Object.keys(c.footprint) : null,
  footprint: c.footprint
};
