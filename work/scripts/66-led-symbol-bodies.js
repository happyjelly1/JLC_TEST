const ids = ['C72043','C2986059','C510025','C84267','C308768','C125093','C84260','C2297','C84256'];
const out = {};
for (const id of ids) {
  const d = await eda.lib_Device.getByLcscIds(id);
  if (!d) { out[id] = null; continue; }
  const g = await eda.lib_Symbol.getGeometry(d.symbol.uuid, d.symbol.libraryUuid);
  const o = d.otherProperty || {};
  out[id] = { name: d.name, lcsc: o['LCSC Part Name'], bodyBBox: g?.bodyBBox, fullBBox: g?.fullBBox, pins: g?.pins.map(x => ({n:x.pinNumber,name:x.pinName,x:x.x,y:x.y})) };
}
return out;
