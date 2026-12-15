const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
let previewId = null, err = null, ready = null, active = null;
try {
  previewId = await eda.dmt_EditorControl.openPcb3DPreview(pcbTab);
  if (previewId) {
    ready = await eda.dmt_EditorControl.waitForDocumentReady(previewId, 60000);
    active = await eda.dmt_EditorControl.activateDocument(previewId);
  }
} catch (e) { err = e.message; }
if (previewId) await new Promise(r => eda.sys_Timer.setTimeoutTimer('preview-3d-wait', 6000, r));
let img = null, imgSize = null, imgType = null, save = null, imgErr = null;
if (previewId) {
  try {
    img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(previewId);
    imgSize = img?.size; imgType = img?.type;
    if (img) save = await eda.sys_FileSystem.saveFileToFileSystem('C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/pcb-3d.png', img);
  } catch (e) { imgErr = e.message; }
}
return { pcbTab, previewId, err, ready, active, imgSize, imgType, save, imgErr };
