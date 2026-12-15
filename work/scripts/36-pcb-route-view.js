const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tabId = pcb.uuid + '@' + pid;
const z = await eda.dmt_EditorControl.zoomToRegion(-80, 2280, -80, 1460, tabId);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('pcb-route-view-wait', 1500, r));
const img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(tabId);
let save = null;
if (img) save = await eda.sys_FileSystem.saveFileToFileSystem('C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/pcb-routed.png', img);
return { z, imgType: img?.type, imgSize: img?.size, save };
