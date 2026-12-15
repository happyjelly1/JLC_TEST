const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
const created = [], errors = [];
for (const t of [{x:480,y:80,text:'+'},{x:400,y:80,text:'-'}]) {
  try {
    const s = await eda.pcb_PrimitiveString.create(3, t.x, t.y, t.text, 'default', 45, 6, 3, 0, false, 0, false, false);
    created.push({ id: s?.getState_PrimitiveId?.(), text: t.text, x: t.x, y: t.y });
  } catch (e) { errors.push({ text: t.text, error: e.message }); }
}
await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('battery-mark-drc-wait', 1000, r));
let drc = null, drcBool = null;
try { drc = await eda.pcb_Drc.check(true, false, true); drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { errors.push({ stage: 'drc', error: e.message }); }
return { created, errors, drc, drcBool };
