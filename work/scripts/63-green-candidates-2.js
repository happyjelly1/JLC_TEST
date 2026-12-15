const ids = ['C308768','C510025','C5182730','C2986059','C9900005570'];
const out = {};
for (const id of ids) {
  try {
    const d = await eda.lib_Device.getByLcscIds(id);
    if (!d) { out[id] = null; continue; }
    const p = d.otherProperty || {};
    let pins = null, fbbox = null;
    try { const g = await eda.lib_Symbol.getGeometry(d.symbol.uuid, d.symbol.libraryUuid); pins = g ? g.pins.map(x => ({n:x.pinNumber,name:x.pinName,x:x.x,y:x.y,side:x.side})) : null; } catch (e) {}
    try { const g = await eda.lib_Footprint.getGeometry(d.footprint.uuid, d.footprint.libraryUuid); fbbox = g ? g.fullBBox : null; } catch (e) {}
    out[id] = { name: d.name, desc: d.description, lcscName: p['LCSC Part Name'], pkg: p['Supplier Footprint'], mpn: p['Manufacturer Part'], pins, fbbox };
  } catch (e) { out[id] = { error: e.message }; }
}
return out;
