let info = null, pages = null, pcbs = null, ready = null;
for (let i = 0; i < 30; i++) {
  try { info = await eda.dmt_Project.getCurrentProjectInfo(); } catch (e) {}
  if (info && info.data && info.data.length) break;
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('inside-load-poll-' + i, 1000, r));
}
try { pages = await eda.dmt_Schematic.getAllSchematicPagesInfo(); } catch (e) { pages = 'ERR ' + e.message; }
try { pcbs = await eda.dmt_Pcb.getAllPcbsInfo(); } catch (e) { pcbs = 'ERR ' + e.message; }
try { ready = await eda.dmt_Project.getReadyState(); } catch (e) { ready = 'ERR ' + e.message; }
let schDrc = null, pcbDrc = null, counts = null, err = null;
try {
  if (Array.isArray(pages) && pages.length) {
    const tab = await eda.dmt_EditorControl.openDocument(pages[0].uuid);
    await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
    await eda.dmt_EditorControl.activateDocument(tab);
    await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
    schDrc = await eda.sch_Drc.check(true, false, true);
  }
  if (Array.isArray(pcbs) && pcbs.length) {
    const ptab = await eda.dmt_EditorControl.openDocument(pcbs[0].uuid);
    await eda.dmt_EditorControl.waitForDocumentReady(ptab, 60000);
    await eda.dmt_EditorControl.activateDocument(ptab);
    await new Promise(r => eda.sys_Timer.setTimeoutTimer('inside-pcb-wait', 1000, r));
    pcbDrc = await eda.pcb_Drc.check(true, false, true);
    counts = { comps: (await eda.pcb_PrimitiveComponent.getAllPrimitiveId()).length, lines: (await eda.pcb_PrimitiveLine.getAllPrimitiveId()).length, vias: (await eda.pcb_PrimitiveVia.getAllPrimitiveId()).length };
  }
} catch (e) { err = e.message; }
return { info: info ? { name: info.friendlyName, uuid: info.uuid, data: info.data?.length } : null, ready, pages: Array.isArray(pages) ? pages.map(p => p.name) : pages, pcbs: Array.isArray(pcbs) ? pcbs.map(p => p.name) : pcbs, schDrc, pcbDrc, counts, err };
