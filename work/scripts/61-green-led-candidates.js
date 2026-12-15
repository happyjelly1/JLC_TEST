const ids = ['C125093','C434435','C84260','C84267','C2297','C72043'];
const out = {};
for (const id of ids) {
  try {
    const d = await eda.lib_Device.getByLcscIds(id);
    if (!d) { out[id] = null; continue; }
    const p = d.otherProperty || {};
    let pins = null;
    try { const g = await eda.lib_Symbol.getGeometry(d.symbol.uuid, d.symbol.libraryUuid); pins = g ? g.pins.map(x => ({n:x.pinNumber,name:x.pinName,x:x.x,y:x.y,side:x.side})) : null; } catch (e) {}
    let fp = null;
    try { const g = await eda.lib_Footprint.getGeometry(d.footprint.uuid, d.footprint.libraryUuid); fp = g ? g.fullBBox : null; } catch (e) {}
    out[id] = { name: d.name, lcscName: p['LCSC Part Name'], desc: d.description, pkg: p['Supplier Footprint'], mpn: p['Manufacturer Part'], pins, fbbox: fp };
  } catch (e) { out[id] = { error: e.message }; }
}
return out;
