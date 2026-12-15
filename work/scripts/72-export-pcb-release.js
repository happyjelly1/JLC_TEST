const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('release-pcb-wait', 1000, r));
let pcbDrc = await eda.pcb_Drc.check(true, false, true);
let pcbSave = await eda.pcb_Document.save();
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export';
const files = [], errors = [];
async function saveFile(file, name) {
  if (!file) { errors.push({ name, error: 'NO_FILE_RETURNED' }); return; }
  try {
    const ok = await eda.sys_FileSystem.saveFileToFileSystem(dir + '/' + name, file);
    files.push({ name, size: file.size, saved: ok });
  } catch (e) { errors.push({ name, error: e.message }); }
}
try { const gerber = await eda.pcb_ManufactureData.getGerberFile('Li-ion_555_Breathing_Light_Gerber', false, 'mm', { integerNumber: 4, decimalNumber: 5 }, { metallicDrillingInformation: true, nonMetallicDrillingInformation: true, drillTable: true, flyingProbeTestingFile: false }); await saveFile(gerber, 'Li-ion_555_Breathing_Light_Gerber_release.zip'); } catch (e) { errors.push({ name: 'gerber', error: e.message }); }
try { const bom = await eda.pcb_ManufactureData.getBomFile('BOM', 'xlsx'); await saveFile(bom, 'Li-ion_555_Breathing_Light_BOM_release.xlsx'); } catch (e) { errors.push({ name: 'bom', error: e.message }); }
try { const pnp = await eda.pcb_ManufactureData.getPickAndPlaceFile('PickAndPlace', 'xlsx', 'mm'); await saveFile(pnp, 'Li-ion_555_Breathing_Light_PickAndPlace_release.xlsx'); } catch (e) { errors.push({ name: 'pnp', error: e.message }); }
try { const pdf = await eda.pcb_ManufactureData.getPdfFile('PCB_Documentation', 'paged', { displayAttributesAsMenu: false, showOutlineOnly: false }); await saveFile(pdf, 'Li-ion_555_Breathing_Light_PCB_release.pdf'); } catch (e) { errors.push({ name: 'pcb-pdf', error: e.message }); }
try { const step = await eda.pcb_ManufactureData.get3DFile('Li-ion_555_Breathing_Light_3D', 'step', ['Component Model', 'Via', 'Silkscreen', 'Wire In Signal Layer'], 'Outfit', true); await saveFile(step, 'Li-ion_555_Breathing_Light_3D_release.step'); } catch (e) { errors.push({ name: 'step', error: e.message }); }
return { pcbDrc, pcbSave, files, errors };
