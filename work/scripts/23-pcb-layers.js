const layers = await eda.pcb_Layer.getAllLayers();
const layerList = layers.map(l => ({ id: l.id, name: l.name, type: l.type, status: l.layerStatus, color: l.color }));
const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const c = arr.find(x => x.designator === 'U2');
let padInfo = [];
try {
  const pids = c.pads.map(p => p.primitiveId);
  const pads = await eda.pcb_PrimitivePad.get(pids);
  const parr = Array.isArray(pads) ? pads : Object.values(pads);
  padInfo = parr.map(p => {
    const o = {};
    for (const k of Object.keys(p)) {
      const v = p[k];
      if (typeof v !== 'function') o[k] = (v && typeof v === 'object') ? '[object]' : v;
    }
    return o;
  });
} catch (e) { padInfo = [{ error: e.message }]; }
return { layerList, u2: { x: c.x, y: c.y, rotation: c.rotation }, padInfo };
