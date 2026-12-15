const qs = ['19-217 GHC', 'SML-D12M8WT86', '0603 绿色 LED 贴片', '绿色LED 0603 20mA'];
const out = {};
for (const q of qs) {
  try {
    const r = await eda.lib_Device.search(q, undefined, undefined, undefined, 10, 1);
    out[q] = r.map(x => ({ c: x.supplierId, name: x.name, desc: x.description, pkg: x.footprint ? x.footprint.name : null }));
  } catch (e) { out[q] = { error: e.message }; }
}
return out;
