const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
let consist = null;
try { consist = await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 }); } catch (e) { consist = { error: e.message }; }
let violations = null, drcError = null;
try { violations = await eda.sch_Drc.check(true, false, true); } catch (e) { drcError = e.message; }
let netlist = null, netErr = null;
try { netlist = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) { netErr = e.message; }
return { consist, violations, drcError, netlist, netErr };
