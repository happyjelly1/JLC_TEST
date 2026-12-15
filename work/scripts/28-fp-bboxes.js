const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const out = [];
for (const c of arr) {
  let g = null;
  try { g = await eda.lib_Footprint.getGeometry(c.footprint.uuid, 'project'); } catch (e) { g = null; }
  out.push({ d: c.designator, fid: c.footprint.uuid, bbox: g ? g.fullBBox : null, body: g ? g.bodyBBox : null });
}
out.sort((a,b) => a.d.localeCompare(b.d));
return out;
