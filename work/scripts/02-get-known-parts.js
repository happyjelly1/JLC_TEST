const ids = ['C6986','C16581','C18164398','C908265','C165948','C173752'];
const out = {};
for (const id of ids) {
  try {
    const r = await eda.lib_Device.getByLcscIds(id);
    out[id] = r;
  } catch (e) { out[id] = { error: e.message }; }
}
return out;
