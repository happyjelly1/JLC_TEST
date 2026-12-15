const lib = '0819f05c4eef4c71ace90d822a990e87';
let gnew = null, gold = null, err = null;
try {
  gnew = await eda.lib_Footprint.getGeometry('1ba0807f04884dc9a7df1696e6088f51', lib);
  gold = await eda.lib_Footprint.getGeometry('52397efb0c114c5ca131f1a452e65163', lib);
} catch (e) { err = e.message; }
function sum(g) {
  if (!g) return null;
  return { bbox: g.fullBBox, pads: g.pads.map(p => ({ n: p.padNumber, x: p.x, y: p.y, w: p.width, h: p.height, shape: p.shape })) };
}
return { newFp: sum(gnew), oldFp: sum(gold), err };
