const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
let imp = null, impErr = null;
try { imp = await eda.pcb_Document.importChanges(undefined, true); } catch (e) { impErr = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('import-d2-wait', 2500, r));
const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const d2 = arr.find(c => c.designator === 'D2');
let d2info = null;
if (d2) {
  const pins = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(d2.primitiveId);
  d2info = { id: d2.primitiveId, x: d2.x, y: d2.y, rot: d2.rotation, footprint: d2.footprint, name: d2.name, pads: pins.map(p => ({ num: p.getState_PadNumber(), net: p.getState_Net(), x: p.getState_X(), y: p.getState_Y(), pad: p.getState_Pad() })) };
}
const lines = await eda.pcb_PrimitiveLine.getAllPrimitiveId();
const vias = await eda.pcb_PrimitiveVia.getAllPrimitiveId();
let drc = null, drcBool = null, drcErr = null;
try { drc = await eda.pcb_Drc.check(true, false, true); drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { drcErr = e.message; }
return { imp, impErr, compCount: ids.length, d2info, lineCount: lines.length, viaCount: vias.length, drc, drcBool, drcErr };
