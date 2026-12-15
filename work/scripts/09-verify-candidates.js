const ids = ['C17513','C149504','C328386','C375451','C17408','C17514','C17426','C17512','C17518','C17515','C49678','C15850','C15195','C7224472','C84256','C72043','C5143143','C2146'];
const out = {};
for (const id of ids) {
  try {
    const r = await eda.lib_Device.getByLcscIds(id);
    if (!r) { out[id] = null; continue; }
    const p = r.otherProperty || {};
    out[id] = { name: r.name, desc: r.description, lib: r.libraryUuid, sym: r.symbol, fp: r.footprint, supplierPart: p['Supplier Part'], mpn: p['Manufacturer Part'], pkg: p['Supplier Footprint'], value: p['Value'] || p['Resistance'] || p['Capacitance'], package2: p['Package'] };
  } catch (e) { out[id] = { error: e.message }; }
}
return out;
