const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcbs ? null : (await eda.dmt_Pcb.getAllPcbsInfo())[0]);
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.activateDocument(pcbTab);
await eda.pcb_PrimitiveComponent.modify('e4523270cf595f3c', { x: 1390, y: 1320, rotation: 0 });
await new Promise(r => eda.sys_Timer.setTimeoutTimer('d2-move-wait', 1500, r));
let drc = null, drcBool = null;
try { drc = await eda.pcb_Drc.check(true, false, true); drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { drc = 'ERR ' + e.message; }
const lines = await eda.pcb_PrimitiveLine.getAllPrimitiveId();
return { drc, drcBool, lineCount: lines.length, d2: await eda.pcb_PrimitiveComponent.get('e4523270cf595f3c') };
