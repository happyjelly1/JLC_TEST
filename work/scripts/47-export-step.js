const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const page = (await eda.dmt_Schematic.getAllSchematicPagesInfo())[0];
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
const ready = await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
const active = await eda.dmt_EditorControl.activateDocument(pcbTab);
let file = null, err = null, save = null;
try {
  file = await eda.pcb_ManufactureData.get3DFile('Li-ion_555_Breathing_Light_3D', 'step', ['Component Model', 'Via', 'Silkscreen', 'Wire In Signal Layer'], 'Outfit', true);
  if (file) save = await eda.sys_FileSystem.saveFileToFileSystem('C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/Li-ion_555_Breathing_Light_3D.step', file);
} catch (e) { err = e.message; }
return { ready, active, fileName: file?.name, size: file?.size, type: file?.type, save, err };
