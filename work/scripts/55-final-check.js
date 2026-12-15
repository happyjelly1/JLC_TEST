const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const schTab = page.uuid + '@' + pid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
// Schematic DRC
await eda.dmt_EditorControl.openDocument(page.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(schTab, 60000);
await eda.dmt_EditorControl.activateDocument(schTab);
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schDrc = null, schDrcErr = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { schDrcErr = e.message; }
const schPersist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
// PCB DRC and save
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('final-check-wait', 1000, r));
let pcbDrc = null, pcbDrcErr = null, saved = null;
try { pcbDrc = await eda.pcb_Drc.check(true, false, true); } catch (e) { pcbDrcErr = e.message; }
try { saved = await eda.pcb_Document.save(); } catch (e) { pcbDrcErr = e.message; }
const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
const lineIds = await eda.pcb_PrimitiveLine.getAllPrimitiveId();
const viaIds = await eda.pcb_PrimitiveVia.getAllPrimitiveId();
const pourIds = await eda.pcb_PrimitivePour.getAllPrimitiveId();
return { schDrc, schDrcErr, schPersist, pcbDrc, pcbDrcErr, saved, compCount: ids.length, lineCount: lineIds.length, viaCount: viaIds.length, pourCount: pourIds.length };
