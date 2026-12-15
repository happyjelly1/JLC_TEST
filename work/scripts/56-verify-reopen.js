await new Promise(r => eda.sys_Timer.setTimeoutTimer('reopen-wait', 2500, r));
const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const proj = await eda.dmt_Project.getCurrentProjectInfo();
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const schTab = await eda.dmt_EditorControl.openDocument(page.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(schTab, 60000);
await eda.dmt_EditorControl.activateDocument(schTab);
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schDrc = null, schErr = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { schErr = e.message; }
let netList = null, netErr = null;
try { netList = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) { netErr = e.message; }
const pageAfter = await eda.dmt_Schematic.getSchematicPageInfo(page.uuid);
const pcbs = await eda.dmt_Pcb.getAllPcbsInfo();
const pcb = pcbs[0];
const pcbTab = await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('reopen-pcb-wait', 1500, r));
let pcbDrc = null, pcbErr = null;
try { pcbDrc = await eda.pcb_Drc.check(true, false, true); } catch (e) { pcbErr = e.message; }
const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const comps = await eda.pcb_PrimitiveComponent.get(ids);
const arr = Array.isArray(comps) ? comps : Object.values(comps);
const lines = await eda.pcb_PrimitiveLine.getAllPrimitiveId();
const vias = await eda.pcb_PrimitiveVia.getAllPrimitiveId();
const pours = await eda.pcb_PrimitivePour.getAllPrimitiveId();
const netCount = netList ? (netList.match(/^\($/gm) || []).length : null;
return { project: { name: proj.friendlyName, uuid: pid }, page: { name: page.name, pageSize: pageAfter?.titleBlockData?.['Page Size']?.value, size: pageAfter?.titleBlockData?.Size?.value, width: pageAfter?.titleBlockData?.Width?.value, height: pageAfter?.titleBlockData?.Height?.value }, schDrc, schErr, netErr, netCount, pcb: { name: pcb.name, compCount: ids.length, designators: arr.map(c => c.designator).sort(), lineCount: lines.length, viaCount: vias.length, pourCount: pours.length, pcbDrc, pcbErr } };
