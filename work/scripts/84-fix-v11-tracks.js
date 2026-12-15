// v1.1 follow-up: replace the track groups that PCB_PrimitiveLine.modify() left split / stale, rebuild the pour, DRC, save.
//  - modify() re-segments connected tracks (new ids, leftover stubs), so these groups are deleted and re-created instead.
//  - BAT_N bottom layer: old diagonal still started at the pre-rotation pad (now BAT_P) -> short.
//  - STB_A: last segment did not follow D2 -> open.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/84-fix-v11-tracks.js --timeout 300000
const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const R = x => Math.round(x * 1e4) / 1e4;
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-fix-wait', 800, r));

const report = { steps: [], errors: [] };
async function step(name, fn) {
  try { const d = await fn(); report.steps.push({ name, ok: true, detail: d === undefined ? null : d }); return true; }
  catch (e) { const msg = String((e && e.message) || e); report.steps.push({ name, ok: false, error: msg }); report.errors.push(name + ': ' + msg); return false; }
}
const allLines = async () => arr(await eda.pcb_PrimitiveLine.get(await eda.pcb_PrimitiveLine.getAllPrimitiveId()));
const byNet = async net => (await allLines()).filter(l => l.net === net).sort((a, b) => a.layer - b.layer || a.startX - b.startX);
const fmt = l => `${l.net} L${l.layer} ${l.primitiveId} (${R(l.startX)},${R(l.startY)})->(${R(l.endX)},${R(l.endY)}) w${R(l.lineWidth)}`;
const padOf = async (net, x) => {
  const p = arr(await eda.pcb_PrimitivePad.getAll()).find(o => o.net === net && Math.abs(o.x - x) < 0.6 && Math.abs(o.y - 200) < 0.6);
  if (!p) throw new Error(`no ${net} pad near x=${x}`);
  return p;
};

await step('BAT_N bottom layer: delete stale lines, re-create to the rotated pad', async () => {
  const l2 = (await byNet('BAT_N')).filter(l => l.layer === 2);
  const stale = l2.filter(l => l.startX < 500);                      // old diagonal + old horizontal start
  if (stale.length !== 2 || !l2.some(l => l.primitiveId === '0cc9ab1d1842ecc2')) throw new Error('unexpected BAT_N L2 set: ' + l2.map(fmt).join(' ; '));
  const endX = stale.find(l => l.endX > 700).endX, endY = stale[0].endY;
  const pad = await padOf('BAT_N', 489.37);
  await eda.pcb_PrimitiveLine.delete(stale.map(l => l.primitiveId));
  const x1 = R(pad.x + (pad.y - endY));
  await eda.pcb_PrimitiveLine.create('BAT_N', 2, pad.x, pad.y, x1, endY, 10, false);
  await eda.pcb_PrimitiveLine.create('BAT_N', 2, x1, endY, endX, endY, 10, false);
  return { pad: [pad.x, pad.y], corner: [x1, endY], end: [endX, endY], deleted: stale.map(l => l.primitiveId) };
});

await step('delete leftover stubs (BAT_N top y=159, LED_A y=1120)', async () => {
  const stubs = [
    ...(await byNet('BAT_N')).filter(l => l.layer === 1 && Math.abs(l.endY - 159.0096) < 0.01 && l.endX < 540 && l.startX < 460),
    ...(await byNet('LED_A')).filter(l => Math.abs(l.startY - l.endY) < 0.01)
  ];
  if (stubs.length !== 3) throw new Error('expected 3 stubs, found: ' + stubs.map(fmt).join(' ; '));
  await eda.pcb_PrimitiveLine.delete(stubs.map(l => l.primitiveId));
  return stubs.map(fmt);
});

await step('STB_A: delete all, re-create R8.2 -> D2.2', async () => {
  const old = await byNet('STB_A');
  if (old.length < 4 || old.some(l => l.layer !== 1)) throw new Error('unexpected STB_A set: ' + old.map(fmt).join(' ; '));
  await eda.pcb_PrimitiveLine.delete(old.map(l => l.primitiveId));
  const pads = arr(await eda.pcb_PrimitivePad.getAll()).filter(p => p.net === 'STB_A' && Math.abs(p.y - 1320) < 0.6).sort((a, b) => a.x - b.x);
  if (pads.length !== 2) throw new Error('expected 2 STB_A pads, found ' + pads.length);
  const a = pads[0], b = pads[1], y = a.y, yTop = R(y + 28.28);
  const segs = [
    [a.x, y, R(a.x + 33.44), y], [R(a.x + 33.44), y, R(a.x + 61.72), yTop],
    [R(a.x + 61.72), yTop, R(b.x - 28.28), yTop], [R(b.x - 28.28), yTop, b.x, y]
  ];
  for (const s of segs) await eda.pcb_PrimitiveLine.create('STB_A', 1, s[0], s[1], s[2], s[3], 10, false);
  return { R8_2: [a.x, a.y], D2_2: [b.x, b.y], segments: segs.map(s => s.map(R)) };
});

if (report.errors.length) {
  report.skipped = 'pour/DRC/save skipped because a step failed';
} else {
  await step('pour rebuild', async () => eda.pcb_PrimitivePour.rebuildAllCopperRegions());
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-fix-drc-wait', 1500, r));
  await step('native DRC', async () => {
    const d = await eda.pcb_Drc.checkDetailed({ includeGroups: true });
    return {
      state: d.state, totalCount: d.totalCount, failedItems: d.failedItems, groups: d.groups,
      violations: arr(d.violations).map(v => ({ rule: v.ruleName, type: v.errorType, pos: [Math.round(v.position && v.position.x), Math.round(v.position && v.position.y)], obj1: `${v.obj1Type}:${v.obj1}`, obj2: `${v.obj2Type}:${v.obj2}`, why: v.explanation }))
    };
  });
  await step('save', async () => {
    const s = await eda.pcb_Document.save();
    if (s !== true) throw new Error('save returned ' + JSON.stringify(s));
    return s;
  });
}

try {
  report.lines = {};
  for (const net of ['BAT_P', 'BAT_N', 'LED_A', 'LED_K', 'STB_A', 'STDBY', 'CHRG', 'CHG_A']) report.lines[net] = (await byNet(net)).map(fmt);
  report.counts = { lines: (await allLines()).length, vias: (await eda.pcb_PrimitiveVia.getAllPrimitiveId()).length };
} catch (e) { report.readbackError = String(e && e.message || e); }
return report;
