const qs = ['1K 0805', '0805 1K', '1kΩ 0805', '10uF 0805', '0805 10uF 25V'];
const out = {};
for (const q of qs) {
  try {
    const r = await eda.lib_Device.search(q, undefined, undefined, undefined, 5, 1);
    out[q] = r.map(x => ({ name: x.name, supplierId: x.supplierId, pkg: x.footprint ? x.footprint.name : null, sym: x.symbol ? x.symbol.name : null, uuid: x.uuid, lib: x.libraryUuid }));
  } catch (e) { out[q] = { error: e.message }; }
}
return out;
