const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
let previewId = await eda.dmt_EditorControl.openPcb3DPreview(pcbTab);
let ready = null, active = null, err = null;
try {
  ready = await eda.dmt_EditorControl.waitForDocumentReady(previewId, 60000);
  active = await eda.dmt_EditorControl.activateDocument(previewId);
} catch (e) { err = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('preview-3d-final-wait', 5000, r));
let img = null, save = null, imgErr = null;
try {
  img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(previewId);
  if (img) save = await eda.sys_FileSystem.saveFileToFileSystem('C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/pcb-3d-final.png', img);
} catch (e) { imgErr = e.message; }
return { previewId, ready, active, err, imgSize: img?.size, imgType: img?.type, save, imgErr };
