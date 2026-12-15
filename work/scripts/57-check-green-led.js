const d = await eda.lib_Device.getByLcscIds('C84267');
const p = d?.otherProperty || {};
let geom = null;
if (d?.symbol) geom = await eda.lib_Symbol.getGeometry(d.symbol.uuid, d.symbol.libraryUuid);
return {
  name: d?.name, desc: d?.description, lib: d?.libraryUuid, symbol: d?.symbol, footprint: d?.footprint,
  supplierPart: p['Supplier Part'], mpn: p['Manufacturer Part'], pkg: p['Supplier Footprint'], lcscName: p['LCSC Part Name'],
  pins: geom ? geom.pins.map(x => ({ n: x.pinNumber, name: x.pinName, x: x.x, y: x.y, side: x.side })) : null
};
