// v1.1: fit-to-view capture of the PCB canvas + PCB documentation PDF, for visual review and for docs/.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/86-pcb-preview-v11.js --timeout 180000
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-preview-wait', 1500, r));
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light v1.1/export';
const out = {};
const bounds = await eda.dmt_EditorControl.zoomToAllPrimitives(tab);
out.bounds = bounds;
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-preview-fit', 2500, r));
const img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(tab);
out.image = img ? { size: img.size, type: img.type, saved: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/v11-view-fit.png', img) } : null;
const pdf = await eda.pcb_ManufactureData.getPdfFile('PCB_Documentation', 'paged', { displayAttributesAsMenu: false, showOutlineOnly: false });
out.pdf = pdf ? { size: pdf.size, saved: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/Li-ion_555_Breathing_Light_PCB.pdf', pdf) } : null;
return out;
