const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcbs = await eda.dmt_Pcb.getAllPcbsInfo();
const pcb = pcbs[0];
let tabId = null, ready = null, active = null, imp = null, impErr = null;
try {
  tabId = await eda.dmt_EditorControl.openDocument(pcb.uuid);
  ready = await eda.dmt_EditorControl.waitForDocumentReady(tabId, 60000);
  active = await eda.dmt_EditorControl.activateDocument(tabId);
  imp = await eda.pcb_Document.importChanges(undefined, true);
} catch (e) { impErr = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('pcb-import-wait', 1500, r));
let ids = null, comps = null, allErr = null;
try {
  ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
  comps = await eda.pcb_PrimitiveComponent.get(ids);
} catch (e) { allErr = e.message; }
let summary = null;
if (comps) {
  const arr = Array.isArray(comps) ? comps : Object.values(comps);
  summary = arr.map(c => {
    const s = c?.getState_Designator ? c.getState_Designator() : c?.designator;
    return { d: s, keys: c && typeof c === 'object' ? Object.keys(c).slice(0, 15) : [] };
  });
}
return { projectId: pid, pcb: { uuid: pcb.uuid, name: pcb.name, parentBoard: pcb.parentBoardName }, tabId, ready, active, imp, impErr, idsCount: ids?.length, compCount: Array.isArray(comps) ? comps.length : (comps ? Object.keys(comps).length : null), allErr, summary };
