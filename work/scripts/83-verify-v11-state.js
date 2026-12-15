// v1.1 state read-back + native DRC (read-only apart from running the DRC check).
// Run: lceda-pro invoke --session <id> --code-file work/scripts/83-verify-v11-state.js --timeout 180000
const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const R = x => Math.round(x * 1e4) / 1e4;
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-verify-wait', 1000, r));

const out = {};
const lines = arr(await eda.pcb_PrimitiveLine.get(await eda.pcb_PrimitiveLine.getAllPrimitiveId()));
const watch = ['BAT_P', 'BAT_N', 'LED_A', 'LED_K', 'CHRG', 'CHG_A', 'STDBY', 'STB_A', 'VBUS'];
out.lines = lines.filter(l => watch.includes(l.net)).sort((a, b) => a.net.localeCompare(b.net) || a.layer - b.layer || a.startX - b.startX)
  .map(l => `${l.net} L${l.layer} ${l.primitiveId} (${R(l.startX)},${R(l.startY)})->(${R(l.endX)},${R(l.endY)}) w${R(l.lineWidth)}`);
out.vias = arr(await eda.pcb_PrimitiveVia.get(await eda.pcb_PrimitiveVia.getAllPrimitiveId()))
  .map(v => `${v.net} ${v.primitiveId} (${R(v.x)},${R(v.y)})`).sort();
const comps = arr(await eda.pcb_PrimitiveComponent.get(await eda.pcb_PrimitiveComponent.getAllPrimitiveId()));
out.comps = comps.filter(c => ['J1', 'D1', 'R8', 'D2', 'D3', 'R7', 'U2'].includes(c.designator)).map(c => `${c.designator} ${c.primitiveId} (${c.x},${c.y}) r${c.rotation}`).sort();
const pads = arr(await eda.pcb_PrimitivePad.getAll());
out.pads = pads.filter(p => ((p.net === 'BAT_P' || p.net === 'BAT_N' || p.net === 'LED_A' || p.net === 'LED_K') && p.padNumber) || (p.padNumber === '' && p.hole))
  .map(p => `${p.net || '-'} #${p.padNumber} ${p.primitiveId} (${R(p.x)},${R(p.y)}) pad=${JSON.stringify(p.pad)} hole=${JSON.stringify(p.hole)}`).sort();
out.strings = arr(await eda.pcb_PrimitiveString.get(await eda.pcb_PrimitiveString.getAllPrimitiveId()))
  .map(s => `${s.primitiveId} '${s.text}' @(${s.x},${s.y}) fs${s.fontSize}/lw${s.lineWidth} r${s.rotation} L${s.layer}`).sort();
const des = [];
for (const c of comps) {
  const ids = await eda.pcb_PrimitiveAttribute.getAllPrimitiveId(c.primitiveId);
  for (const a of arr(await eda.pcb_PrimitiveAttribute.get(ids))) {
    if (a.key === 'Designator') des.push(`${a.value} ${a.primitiveId} (${R(a.x)},${R(a.y)}) r${a.rotation} fs${a.fontSize}/lw${a.lineWidth} vis=${a.valueVisible}`);
  }
}
out.designators = des.sort();
out.counts = { lines: lines.length, vias: out.vias.length, comps: comps.length, strings: out.strings.length, pours: (await eda.pcb_PrimitivePour.getAllPrimitiveId()).length };
const d = await eda.pcb_Drc.checkDetailed({ includeGroups: true });
out.drc = {
  state: d.state, totalCount: d.totalCount, failedItems: d.failedItems, groups: d.groups,
  violations: arr(d.violations).slice(0, 80).map(v => ({ rule: v.ruleName, type: v.errorType, pos: [Math.round(v.position && v.position.x), Math.round(v.position && v.position.y)], obj1: `${v.obj1Type}:${v.obj1}`, obj2: `${v.obj2Type}:${v.obj2}`, why: v.explanation }))
};
return out;
