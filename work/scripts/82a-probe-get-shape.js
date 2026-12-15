// Probe: how do the PCB_Primitive*.get() calls return a single object? (read-only)
const shape = r => Array.isArray(r) ? `Array(${r.length}) first.keys=${r[0] && Object.keys(r[0]).slice(0, 6)}` : `typeof=${typeof r} keys=${r ? Object.keys(r).slice(0, 8) : r}`;
const out = {};
const cases = [
  ['Line', 'pcb_PrimitiveLine', '0f5da25cd1a4c593'],
  ['Via', 'pcb_PrimitiveVia', 'e682781be37e7be4'],
  ['String', 'pcb_PrimitiveString', 'd4963ca7ef9d1f60'],
  ['Attribute', 'pcb_PrimitiveAttribute', '36eb4815518d4906e16'],
  ['Component', 'pcb_PrimitiveComponent', '2a66e92441c7c290']
];
for (const [name, cls, id] of cases) {
  const o = eda[cls];
  const r1 = await o.get([id]);
  const r2 = await o.get(id);
  const pick = x => (x && typeof x === 'object') ? { primitiveId: x.primitiveId, net: x.net, designator: x.designator, x: x.x, startX: x.startX, value: x.value, rotation: x.rotation } : x;
  out[name] = {
    getArray: shape(r1), getArrayFirst: pick(Array.isArray(r1) ? r1[0] : r1),
    getScalar: shape(r2), getScalarObj: pick(Array.isArray(r2) ? r2[0] : r2)
  };
}
// J1 state after the interrupted run
const j1 = (await eda.pcb_PrimitiveComponent.get(['2a66e92441c7c290']));
const j = Array.isArray(j1) ? j1[0] : j1;
out.J1 = { x: j.x, y: j.y, rotation: j.rotation, pads: j.pads };
const pads = await eda.pcb_PrimitivePad.getAll();
out.padsNearJ1 = (Array.isArray(pads) ? pads : Object.values(pads)).filter(p => (p.net === 'BAT_P' || p.net === 'BAT_N') && Math.abs(p.y - 200) < 5).map(p => ({ net: p.net, x: p.x, y: p.y }));
const info = await eda.dmt_Project.getCurrentProjectInfo();
out.project = info.name;
return out;
