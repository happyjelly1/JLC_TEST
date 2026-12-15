const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const pcbTab = pcb.uuid + '@' + pid;
await eda.dmt_EditorControl.waitForDocumentReady(pcbTab, 60000);
await eda.dmt_EditorControl.activateDocument(pcbTab);
const errors = [];
let usbDesignator = null, liLabel = null;
try {
  const ids = await eda.pcb_PrimitiveComponent.getAllPrimitiveId();
  const comps = await eda.pcb_PrimitiveComponent.get(ids);
  const arr = Array.isArray(comps) ? comps : Object.values(comps);
  const usb = arr.find(c => c.designator === 'USB1');
  const aid = await eda.pcb_PrimitiveAttribute.getAllPrimitiveId(usb.primitiveId);
  const attrs = await eda.pcb_PrimitiveAttribute.get(aid);
  const aarr = Array.isArray(attrs) ? attrs : Object.values(attrs);
  const des = aarr.find(a => a.getState_Key() === 'Designator');
  if (des) {
    await eda.pcb_PrimitiveAttribute.modify(des.getState_PrimitiveId(), { x: 260, y: 1110, rotation: 0 });
    const after = await eda.pcb_PrimitiveAttribute.get(des.getState_PrimitiveId());
    usbDesignator = { id: des.getState_PrimitiveId(), x: after.getState_X(), y: after.getState_Y(), rot: after.getState_Rotation() };
  }
} catch (e) { errors.push({ stage: 'usb-designator', error: e.message }); }
try {
  await eda.pcb_PrimitiveString.modify('e74a3b4993142689', { x: 600, y: 500 });
  const after = await eda.pcb_PrimitiveString.get('e74a3b4993142689');
  liLabel = { id: 'e74a3b4993142689', x: after.getState_X(), y: after.getState_Y(), text: after.getState_Text() };
} catch (e) { errors.push({ stage: 'li-label', error: e.message }); }
await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('label-adjust-drc-wait', 1200, r));
let drc = null, drcBool = null;
try { drc = await eda.pcb_Drc.check(true, false, true); drcBool = await eda.pcb_Drc.check(true, false, false); } catch (e) { errors.push({ stage: 'drc', error: e.message }); }
return { usbDesignator, liLabel, errors, drc, drcBool };
