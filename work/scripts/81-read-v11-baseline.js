// v1.1 baseline: open the PCB document and read back the objects that the v1.1 fix scripts will touch.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/81-read-v11-baseline.js
const info = await eda.dmt_Project.getCurrentProjectInfo();
const pcbs = await eda.dmt_Pcb.getAllPcbsInfo();
const pcb = pcbs[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-baseline-wait', 1000, r));

const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const compIds = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = arr(await eda.pcb_PrimitiveComponent.get(compIds));
const lineIds = await eda.pcb_PrimitiveLine.getAllPrimitiveId();
const lines = arr(await eda.pcb_PrimitiveLine.get(lineIds));
const viaIds = await eda.pcb_PrimitiveVia.getAllPrimitiveId();
const vias = arr(await eda.pcb_PrimitiveVia.get(viaIds));
const padIds = await eda.pcb_PrimitivePad.getAll();
const pads = arr(padIds);
const stringIds = await eda.pcb_PrimitiveString.getAllPrimitiveId();
const strings = arr(await eda.pcb_PrimitiveString.get(stringIds));

// designator attributes of the components the fix scripts touch
const touch = ['J1', 'D3', 'R7', 'D1', 'R8', 'D2', 'U2', 'U1', 'C4', 'USB1'];
const desigs = [];
for (const c of comps) {
  if (!touch.includes(c.designator)) continue;
  const ids = await eda.pcb_PrimitiveAttribute.getAllPrimitiveId(c.primitiveId);
  for (const a of arr(await eda.pcb_PrimitiveAttribute.get(ids))) {
    if (a.getState_Key && a.getState_Key() === 'Designator') desigs.push({ comp: c.designator, raw: a });
  }
}

const watchNets = ['BAT_P', 'BAT_N', 'LED_A', 'LED_K'];
const pick = (o, keys) => Object.fromEntries(keys.filter(k => k in o).map(k => [k, o[k]]));
const coordKeys = ['primitiveId', 'id', 'net', 'layer', 'layerId', 'line', 'width', 'lineWidth', 'x1', 'y1', 'x2', 'y2', 'locked'];
return {
  version: eda.sys_Environment.getEditorCurrentVersion(),
  project: { uuid: info.uuid, name: info.name },
  pcb: { uuid: pcb.uuid, title: pcb.title, name: pcb.name },
  counts: { comps: comps.length, lines: lines.length, vias: vias.length, pads: pads.length, strings: strings.length },
  sample: {
    component: comps.find(c => c.designator === 'J1'),
    line: lines[0],
    via: vias[0],
    pad: pads[0],
    string: strings[0]
  },
  comps: comps.map(c => pick(c, ['primitiveId', 'designator', 'x', 'y', 'rotation', 'layer'])),
  watchLines: lines.filter(l => watchNets.includes(l.net)).map(l => pick(l, coordKeys)),
  vias: vias.map(v => pick(v, ['primitiveId', 'net', 'x', 'y', 'holeDiameter', 'diameter'])),
  strings: strings.map(s => pick(s, ['primitiveId', 'x', 'y', 'text', 'fontSize', 'strokeWidth', 'angle', 'origin', 'layerId'])),
  desigs
};
