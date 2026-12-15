const lib = '0819f05c4eef4c71ace90d822a990e87';
const syms = {
  TLC555CDR: 'b27463892b7e4329ac8e46acbbaff78c',
  TP4056: '5d9bc63b55f748ce9b468230ae3d5362',
  DW01A: '96a8b77d28354f84bae1971e0e990408',
  FS8205A: 'ce8873b188e846ea9fb7b738c7238d55',
  USBC: '8de51be61d8845edaaae6c1109a76c83',
  JSTPH: 'f8be91cb7e764f76a50808850d289d08'
};
const out = {};
for (const [k, uuid] of Object.entries(syms)) {
  try {
    const g = await eda.lib_Symbol.getGeometry(uuid, lib);
    out[k] = g ? { bbox: g.bbox, pins: (g.pins || []).map(p => ({ name: p.name, number: p.number, side: p.side, direction: p.direction, x: p.x, y: p.y, length: p.length })) } : null;
  } catch (e) { out[k] = { error: e.message }; }
}
return out;
