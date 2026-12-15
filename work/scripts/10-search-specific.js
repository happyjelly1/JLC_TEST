const qs = ['2.4kΩ 0805', '5.1kΩ 0805', '150Ω 0805', '2kΩ 0805', '0805 绿色 LED', '0805 翠绿 LED', 'SS-12D00G3', 'MSK-12C02'];
const out = {};
for (const q of qs) {
  try {
    const r = await eda.lib_Device.search(q, undefined, undefined, undefined, 8, 1);
    out[q] = r.map(x => ({ c: x.supplierId, name: x.name, pkg: x.footprint ? x.footprint.name : null, desc: x.description, uuid: x.uuid, lib: x.libraryUuid }));
  } catch (e) { out[q] = { error: e.message }; }
}
return out;
