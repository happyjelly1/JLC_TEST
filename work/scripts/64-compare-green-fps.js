const lib = '0819f05c4eef4c71ace90d822a990e87';
const ids = {old:'52397efb0c114c5ca131f1a452e65163', c2986059:'0e9f4b4ee0e34e5c8e7c9a92d05f34aa', c510025: null};
// need footprint uuids from device lookup
const devNew = await eda.lib_Device.getByLcscIds('C2986059');
const devRohm = await eda.lib_Device.getByLcscIds('C510025');
const idsNew = {old: '52397efb0c114c5ca131f1a452e65163', c2986059: devNew?.footprint?.uuid, c510025: devRohm?.footprint?.uuid};
const out = {};
for (const [k, uuid] of Object.entries(idsNew)) {
  try {
    const g = await eda.lib_Footprint.getGeometry(uuid, lib);
    out[k] = g ? { name: g.uuid, bbox: g.fullBBox, pads: g.pads.map(p => ({n:p.padNumber,x:p.x,y:p.y,w:p.width,h:p.height,shape:p.shape})) } : null;
  } catch (e) { out[k] = {error:e.message}; }
}
return out;
