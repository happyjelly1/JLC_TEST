const ids = ['C331030','C22355741','C2778951','C27834','C277470','C83170','C2889524','C3009730','C72043','C84256','C2146'];
const out = {};
for (const id of ids) {
  const r = await eda.lib_Device.getByLcscIds(id);
  out[id] = r ? { name: r.name, desc: r.description, sym: r.symbol, fp: r.footprint, c: (r.otherProperty||{})['Supplier Part'], mpn: (r.otherProperty||{})['Manufacturer Part'], pkg: (r.otherProperty||{})['Supplier Footprint'] } : null;
}
const syms = {};
for (const [id, r] of Object.entries(out)) {
  if (r && r.sym) {
    const g = await eda.lib_Symbol.getGeometry(r.sym.uuid, r.sym.libraryUuid);
    syms[id] = g ? { fullBBox: g.fullBBox, pins: g.pins.map(p => ({ n: p.pinNumber, name: p.pinName, x: p.x, y: p.y, side: p.side })) } : null;
  }
}
return { parts: out, geometry: syms };
