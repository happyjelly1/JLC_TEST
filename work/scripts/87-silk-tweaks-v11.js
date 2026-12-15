// v1.1 silkscreen follow-up, found on the rendered PCB PDF:
//  - the chip-list line is wider than estimated and ran into the right board edge -> drop the spaces around '+'.
//  - designators touching their own footprint outline (outline sits ~11 mil below the pads): R7 D1 R8 D2 C4 U1 U2 U3.
//  - D3 moved left over Q1's designator -> Q1 label goes below the transistor.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/87-silk-tweaks-v11.js --timeout 180000
const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-silk-wait', 1000, r));

const out = { designators: [], errors: [] };
const plan = {
  '772f91bdf727c847e2': ['R7', 826, 1238], '76df63155030fc2ee23': ['D1', 1092, 1238],
  '49b18ebd3f3cbe92e2': ['R8', 1272, 1238], 'e4523270cf595f3ce23': ['D2', 1452, 1238],
  'd669c0c98fa9fb12e20': ['C4', 1502, 477], '2e584061f140e113e38': ['U2', 784, 1160],
  '50d562bc92ca9d2be2': ['U1', 1284, 760], '44e7c5b51abdce5ce19': ['Q1', 1740, 898],
  'dd83c3925994a76ce26': ['U3', 922, 311.02]
};
for (const [id, [des, x, y]] of Object.entries(plan)) {
  try {
    const a = arr(await eda.pcb_PrimitiveAttribute.get([id]))[0];
    if (!a || a.key !== 'Designator' || a.value !== des) throw new Error(`attr ${id} is '${a && a.key}'='${a && a.value}'`);
    await eda.pcb_PrimitiveAttribute.modify(id, { x, y, rotation: 0 });
    const b = arr(await eda.pcb_PrimitiveAttribute.get([id]))[0];
    out.designators.push(`${des}@${b.x},${b.y},r${b.rotation}`);
  } catch (e) { out.errors.push(`${des}: ${e && e.message || e}`); }
}
try {
  await eda.pcb_PrimitiveString.modify('694c424872ba6215', { text: 'TP4056+DW01A+FS8205A+TLC555' });
  const s = arr(await eda.pcb_PrimitiveString.get(['694c424872ba6215']))[0];
  out.chipLine = `'${s.text}' @${s.x},${s.y} fs${s.fontSize}/lw${s.lineWidth}`;
} catch (e) { out.errors.push('chip line: ' + (e && e.message || e)); }

if (!out.errors.length) {
  const d = await eda.pcb_Drc.checkDetailed({ includeGroups: true });
  out.drc = { state: d.state, totalCount: d.totalCount, failedItems: d.failedItems };
  out.saved = await eda.pcb_Document.save();
  const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light v1.1/export';
  const pdf = await eda.pcb_ManufactureData.getPdfFile('PCB_Documentation', 'paged', { displayAttributesAsMenu: false, showOutlineOnly: false });
  out.pdfSaved = pdf ? await eda.sys_FileSystem.saveFileToFileSystem(dir + '/Li-ion_555_Breathing_Light_PCB.pdf', pdf) : null;
  out.pdfSize = pdf ? pdf.size : null;
}
return out;
