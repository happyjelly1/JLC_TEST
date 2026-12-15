const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcbs ? null : (await eda.dmt_Pcb.getAllPcbsInfo())[0]);
const pcbTab = pcb.uuid + '@' + pid;
let active = null, ready = null;
try { ready = await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000); active = await eda.dmt_EditorControl.activateDocument(pcbTab); } catch (e) {}
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export';
const files = [], errors = [];
async function saveFile(file, name) {
  if (!file) { errors.push({ name, error: 'NO_FILE_RETURNED' }); return; }
  try {
    const ok = await eda.sys_FileSystem.saveFileToFileSystem(dir + '/' + name, file);
    files.push({ name, actualName: file.name, type: file.type, size: file.size, saved: ok });
  } catch (e) { errors.push({ name, error: e.message }); }
}
try {
  const gerber = await eda.pcb_ManufactureData.getGerberFile('Li-ion_555_Breathing_Light_Gerber', false, 'mm', { integerNumber: 4, decimalNumber: 5 }, { metallicDrillingInformation: true, nonMetallicDrillingInformation: true, drillTable: true, flyingProbeTestingFile: false });
  await saveFile(gerber, 'Li-ion_555_Breathing_Light_Gerber.zip');
} catch (e) { errors.push({ name: 'gerber', error: e.message }); }
try {
  const bom = await eda.pcb_ManufactureData.getBomFile('BOM', 'xlsx');
  await saveFile(bom, 'Li-ion_555_Breathing_Light_BOM.xlsx');
} catch (e) { errors.push({ name: 'bom', error: e.message }); }
try {
  const pnp = await eda.pcb_ManufactureData.getPickAndPlaceFile('PickAndPlace', 'xlsx', 'mm');
  await saveFile(pnp, 'Li-ion_555_Breathing_Light_PickAndPlace.xlsx');
} catch (e) { errors.push({ name: 'pnp', error: e.message }); }
try {
  const pdf = await eda.pcb_ManufactureData.getPdfFile('PCB_Documentation', 'paged', { displayAttributesAsMenu: false, showOutlineOnly: false });
  await saveFile(pdf, 'Li-ion_555_Breathing_Light_PCB.pdf');
} catch (e) { errors.push({ name: 'pdf', error: e.message }); }
return { ready, active, files, errors };
