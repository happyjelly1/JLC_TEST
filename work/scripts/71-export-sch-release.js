const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const schTab = page.uuid + '@' + pid;
await eda.dmt_EditorControl.openDocument(page.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(schTab, 60000);
await eda.dmt_EditorControl.activateDocument(schTab);
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schSave = await eda.sch_Document.save();
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
let schDrc = await eda.sch_Drc.check(true, false, true);
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export';
const files = [], errors = [];
async function saveFile(file, name) {
  if (!file) { errors.push({ name, error: 'NO_FILE_RETURNED' }); return; }
  try {
    const ok = await eda.sys_FileSystem.saveFileToFileSystem(dir + '/' + name, file);
    files.push({ name, size: file.size, saved: ok });
  } catch (e) { errors.push({ name, error: e.message }); }
}
try { const png = await eda.sch_ManufactureData.getPngFile('schematic-release.png', { width: 2400 }); await saveFile(png, 'schematic-release.png'); } catch (e) { errors.push({ name: 'schematic-png', error: e.message }); }
try { const pdf = await eda.sch_ManufactureData.getExportDocumentFile('Schematic_Documentation', 'PDF', undefined, 'Current Schematic Page'); await saveFile(pdf, 'Li-ion_555_Breathing_Light_Schematic_release.pdf'); } catch (e) { errors.push({ name: 'schematic-pdf', error: e.message }); }
try { const svg = await eda.sch_ManufactureData.getSvgFile('Schematic'); await saveFile(svg, 'Li-ion_555_Breathing_Light_Schematic_release.svg'); } catch (e) { errors.push({ name: 'schematic-svg', error: e.message }); }
try { const nl = await eda.sch_ManufactureData.getNetlistFile('Schematic_Netlist', 'Protel2'); await saveFile(nl, 'Li-ion_555_Breathing_Light_Netlist_release.net'); } catch (e) { errors.push({ name: 'netlist', error: e.message }); }
return { schSave, schDrc, files, errors };
