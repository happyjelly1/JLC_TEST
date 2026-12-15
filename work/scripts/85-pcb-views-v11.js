// v1.1: render top views of the PCB (whole board + zoomed areas) to <project>/export/v11-view-*.png for visual review.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/85-pcb-views-v11.js --timeout 180000
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-view-wait', 1500, r));
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light v1.1/export';
const views = [
  ['v11-view-0-board', -80, 2280, -80, 1460],
  ['v11-view-1-j1-sw1-usb', -60, 800, -80, 760],
  ['v11-view-2-top-row', 700, 1620, 1080, 1420],
  ['v11-view-3-d3-holes', 1450, 2220, 880, 1420],
  ['v11-view-4-text-555', 1180, 2220, 150, 980]
];
const out = [];
for (const [name, a, b, c, d] of views) {
  const rec = { name };
  try {
    await eda.dmt_EditorControl.zoomToRegion(a, b, c, d, tab);
    await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-view-' + name, 2500, r));
    const img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(tab);
    rec.size = img ? img.size : null;
    rec.saved = img ? await eda.sys_FileSystem.saveFileToFileSystem(dir + '/' + name + '.png', img) : null;
  } catch (e) { rec.error = String(e && e.message || e); }
  out.push(rec);
}
// leave the editor showing the whole board
await eda.dmt_EditorControl.zoomToRegion(-80, 2280, -80, 1460, tab);
return out;
