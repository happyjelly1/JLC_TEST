const pcbs = await eda.dmt_Pcb.getAllPcbsInfo();
const pcb = pcbs[0];
const tabId = pcb.uuid + '@' + (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
let zoomed = null, err = null;
try { zoomed = await eda.dmt_EditorControl.zoomToRegion(0, 500, -950, -1350, tabId); } catch (e) { err = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('zoom-wait', 1000, r));
let img = null, save = null, imgErr = null;
try {
  img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(tabId);
  if (img) save = await eda.sys_FileSystem.saveFileToFileSystem('C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/usb-preview.png', img);
} catch (e) { imgErr = e.message; }
return { tabId, zoomed, err, imgType: img?.type, imgSize: img?.size, save, imgErr };
