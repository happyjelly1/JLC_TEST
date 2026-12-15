const fps = { USB: '1262c9bb79abe638', JST: 'de197c705695b8a5', LED5: '5d454554c39a2c1a', SW: '3ac1ad68c771aaee', TP: 'c4cd0b86ea6de18b', U1: 'd664980781070107' };
const out = {};
for (const [k, uuid] of Object.entries(fps)) {
  try {
    const g = await eda.lib_Footprint.getGeometry(uuid, 'project');
    out[k] = g ? { keys: Object.keys(g), fullBBox: g.fullBBox, bodyBBox: g.bodyBBox, pads: g.pads ? g.pads.length : null, sample: g.pads ? g.pads[0] : null } : null;
  } catch (e) { out[k] = { error: e.message }; }
}
return out;
