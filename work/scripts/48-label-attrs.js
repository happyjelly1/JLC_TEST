const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const out = {};
for (const d of ['USB1','U2','R9','R10','C6','C7','U1','D1']) {
  const c = arr.find(x => x.designator === d);
  if (!c) continue;
  const aid = await eda.pcb_PrimitiveAttribute.getAllPrimitiveId(c.primitiveId);
  const attrs = await eda.pcb_PrimitiveAttribute.get(aid);
  const aarr = Array.isArray(attrs) ? attrs : Object.values(attrs);
  out[d] = aarr.filter(a => a.getState_Key() === 'Designator').map(a => ({ id: a.getState_PrimitiveId(), x: a.getState_X(), y: a.getState_Y(), rot: a.getState_Rotation(), fs: a.getState_FontSize(), lw: a.getState_LineWidth(), align: a.getState_AlignMode(), valVis: a.getState_ValueVisible(), keyVis: a.getState_KeyVisible() }));
}
const strings = await eda.pcb_PrimitiveString.getAllPrimitiveId();
const s = await eda.pcb_PrimitiveString.get(strings);
const sarr = Array.isArray(s) ? s : Object.values(s);
out.liText = sarr.filter(t => t.getState_Text().includes('Li-ion')).map(t => ({ id: t.getState_PrimitiveId(), x: t.getState_X(), y: t.getState_Y(), text: t.getState_Text(), rot: t.getState_Rotation(), align: t.getState_AlignMode() }));
return out;
