let info = null, lastErr = null;
for (let i = 0; i < 30; i++) {
  try {
    info = await eda.dmt_Project.getCurrentProjectInfo();
    lastErr = null;
  } catch (e) { lastErr = e.message; }
  if (info) break;
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('copy-load-poll-' + i, 1000, r));
}
let pages = null, pcbs = null, ready = null;
try { pages = await eda.dmt_Schematic.getAllSchematicPagesInfo(); } catch (e) { pages = 'ERR ' + e.message; }
try { pcbs = await eda.dmt_Pcb.getAllPcbsInfo(); } catch (e) { pcbs = 'ERR ' + e.message; }
try { ready = await eda.dmt_Project.getReadyState(); } catch (e) { ready = 'ERR ' + e.message; }
let drc = null, drcErr = null;
if (info && pages && !Array.isArray(pages) === false && pages.length) {
  try {
    const page = pages[0];
    const tab = await eda.dmt_EditorControl.openDocument(page.uuid);
    await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
    await eda.dmt_EditorControl.activateDocument(tab);
    await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
    drc = await eda.sch_Drc.check(true, false, true);
  } catch (e) { drcErr = e.message; }
}
return { info: info ? { name: info.friendlyName, uuid: info.uuid, data: info.data?.length } : null, lastErr, ready, pages: Array.isArray(pages) ? pages.map(p => ({ name: p.name, size: p.titleBlockData?.['Page Size']?.value })) : pages, pcbs: Array.isArray(pcbs) ? pcbs.map(p => p.name) : pcbs, drc, drcErr };
