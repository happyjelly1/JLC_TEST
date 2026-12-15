const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const pageId = page.uuid;
const tabId = await eda.dmt_EditorControl.openDocument(pageId);
const ready = await eda.dmt_EditorControl.waitForDocumentReady(tabId, 60000);
const active = await eda.dmt_EditorControl.activateDocument(tabId);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('sch-reload-wait', 700, r));
const after = await eda.dmt_Schematic.getSchematicPageInfo(pageId);
const dir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export';
const files = [], errors = [];
try {
  const png = await eda.sch_ManufactureData.getPngFile('schematic-final.png', { width: 2400 });
  if (png) files.push({ name: 'schematic-final.png', save: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/schematic-final.png', png), size: png.size });
} catch (e) { errors.push({ stage: 'png', error: e.message }); }
try {
  const pdf = await eda.sch_ManufactureData.getExportDocumentFile('Schematic_Documentation', 'PDF', undefined, 'Current Schematic Page');
  if (pdf) files.push({ name: 'Schematic_Documentation.pdf', save: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/Li-ion_555_Breathing_Light_Schematic.pdf', pdf), size: pdf.size });
  else errors.push({ stage: 'pdf', error: 'NO_FILE' });
} catch (e) { errors.push({ stage: 'pdf', error: e.message }); }
try {
  const svg = await eda.sch_ManufactureData.getSvgFile('Schematic');
  if (svg) files.push({ name: 'Schematic.svg', save: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/Li-ion_555_Breathing_Light_Schematic.svg', svg), size: svg.size });
} catch (e) { errors.push({ stage: 'svg', error: e.message }); }
try {
  const nl = await eda.sch_ManufactureData.getNetlistFile('Schematic_Netlist', 'Protel2');
  if (nl) files.push({ name: 'Netlist.net', save: await eda.sys_FileSystem.saveFileToFileSystem(dir + '/Li-ion_555_Breathing_Light_Netlist.net', nl), size: nl.size });
} catch (e) { errors.push({ stage: 'netlist', error: e.message }); }
return { ready, active, pageSize: after?.titleBlockData?.['Page Size'], size: after?.titleBlockData?.Size, width: after?.titleBlockData?.Width, height: after?.titleBlockData?.Height, files, errors };
