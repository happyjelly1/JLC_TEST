// v1.1 release export from the reopened project (PCB + schematic), into <project>/export.
// Run: lceda-pro invoke --session <id> --code-file work/scripts/88-export-v11-release.js --timeout 300000
const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pid = info.uuid;
const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light v1.1/export';
const files = [], errors = [];
async function saveFile(file, name) {
  if (!file) { errors.push({ name, error: 'NO_FILE_RETURNED' }); return; }
  try {
    const ok = await eda.sys_FileSystem.saveFileToFileSystem(dir + '/' + name, file);
    files.push({ name, size: file.size, saved: ok });
  } catch (e) { errors.push({ name, error: e.message }); }
}

// ---- PCB ----
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-export-pcb-wait', 1500, r));
const drc = await eda.pcb_Drc.checkDetailed({ includeGroups: true });
const pcbDrc = { state: drc.state, totalCount: drc.totalCount, failedItems: drc.failedItems };
try { const g = await eda.pcb_ManufactureData.getGerberFile('Li-ion_555_Breathing_Light_Gerber', false, 'mm', { integerNumber: 4, decimalNumber: 5 }, { metallicDrillingInformation: true, nonMetallicDrillingInformation: true, drillTable: true, flyingProbeTestingFile: false }); await saveFile(g, 'Li-ion_555_Breathing_Light_Gerber.zip'); } catch (e) { errors.push({ name: 'gerber', error: e.message }); }
try { const b = await eda.pcb_ManufactureData.getBomFile('BOM', 'xlsx'); await saveFile(b, 'Li-ion_555_Breathing_Light_BOM.xlsx'); } catch (e) { errors.push({ name: 'bom', error: e.message }); }
try { const p = await eda.pcb_ManufactureData.getPickAndPlaceFile('PickAndPlace', 'xlsx', 'mm'); await saveFile(p, 'Li-ion_555_Breathing_Light_PickAndPlace.xlsx'); } catch (e) { errors.push({ name: 'pickandplace', error: e.message }); }
try { const f = await eda.pcb_ManufactureData.getPdfFile('PCB_Documentation', 'paged', { displayAttributesAsMenu: false, showOutlineOnly: false }); await saveFile(f, 'Li-ion_555_Breathing_Light_PCB.pdf'); } catch (e) { errors.push({ name: 'pcb-pdf', error: e.message }); }
try { const s = await eda.pcb_ManufactureData.get3DFile('Li-ion_555_Breathing_Light_3D', 'step', ['Component Model', 'Via', 'Silkscreen', 'Wire In Signal Layer'], 'Outfit', true); await saveFile(s, 'Li-ion_555_Breathing_Light_3D.step'); } catch (e) { errors.push({ name: 'step', error: e.message }); }
let img3d = null;
try {
  const previewId = await eda.dmt_EditorControl.openPcb3DPreview(pcbTab);
  await eda.dmt_EditorControl.waitForDocumentReady(previewId, 60000);
  await eda.dmt_EditorControl.activateDocument(previewId);
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-export-3d-wait', 6000, r));
  const img = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(previewId);
  if (img) img3d = { size: img.size, saved: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/pcb-3d.png', img) };
  else errors.push({ name: 'pcb-3d.png', error: 'NO_IMAGE' });
} catch (e) { errors.push({ name: 'pcb-3d.png', error: e.message }); }

// ---- schematic (unchanged in v1.1; not saved, only exported) ----
let schDrc = null;
try {
  const page = (await eda.dmt_Schematic.getAllSchematicPagesInfo())[0];
  const schTab = page.uuid + '@' + pid;
  await eda.dmt_EditorControl.openDocument(page.uuid);
  await eda.dmt_EditorControl.waitForDocumentReady(schTab, 60000);
  await eda.dmt_EditorControl.activateDocument(schTab);
  await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
  schDrc = await eda.sch_Drc.check(true, false, true);
  try { const p = await eda.sch_ManufactureData.getPngFile('schematic.png', { width: 2400 }); await saveFile(p, 'schematic.png'); } catch (e) { errors.push({ name: 'sch-png', error: e.message }); }
  try { const f = await eda.sch_ManufactureData.getExportDocumentFile('Schematic_Documentation', 'PDF', undefined, 'Current Schematic Page'); await saveFile(f, 'Li-ion_555_Breathing_Light_Schematic.pdf'); } catch (e) { errors.push({ name: 'sch-pdf', error: e.message }); }
  try { const s = await eda.sch_ManufactureData.getSvgFile('Schematic'); await saveFile(s, 'Li-ion_555_Breathing_Light_Schematic.svg'); } catch (e) { errors.push({ name: 'sch-svg', error: e.message }); }
  try { const n = await eda.sch_ManufactureData.getNetlistFile('Schematic_Netlist', 'Protel2'); await saveFile(n, 'Li-ion_555_Breathing_Light_Netlist.net'); } catch (e) { errors.push({ name: 'netlist', error: e.message }); }
} catch (e) { errors.push({ name: 'schematic', error: e.message }); }
return { project: info.name, pcbDrc, schDrc, files, errors, img3d };
