const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const tab = await eda.dmt_EditorControl.openDocument(page.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schDrc = null, netlist = null, drcErr = null, netErr = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { drcErr = e.message; }
try { netlist = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) { netErr = e.message; }
const lines = netlist ? netlist.split(/\r?\n/) : [];
const d2Nets = [];
let currentNet = null;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (l === '(' && lines[i+1] && lines[i+1].trim() && !lines[i+1].includes('-')) currentNet = lines[i+1].trim();
  if (l.startsWith('D2-')) d2Nets.push({ net: currentNet, pin: l.trim() });
}
return { schDrc, drcErr, netErr, netlistLength: netlist ? netlist.length : null, d2Nets };
