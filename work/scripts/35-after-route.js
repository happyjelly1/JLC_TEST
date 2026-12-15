const jobLog = await eda.pcb_Document.getAutoJobLog('autoroute-1');
const save = await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('drc-wait', 1500, r));
let drcBool = null, drcDetails = null, drcErr = null;
try {
  drcDetails = await eda.pcb_Drc.check(true, false, true);
  drcBool = await eda.pcb_Drc.check(true, false, false);
} catch (e) { drcErr = e.message; }
let lineCount = null, viaCount = null, netCount = null, countsErr = null;
try {
  lineCount = (await eda.pcb_PrimitiveLine.getAllPrimitiveId()).length;
  viaCount = (await eda.pcb_PrimitiveVia.getAllPrimitiveId()).length;
  const nl = JSON.parse(await eda.pcb_Net.getNetlist());
  netCount = Object.keys(nl.nets || {}).length;
} catch (e) { countsErr = e.message; }
return { save, jobLog, drcBool, drcDetails, drcErr, lineCount, viaCount, netCount, countsErr };
