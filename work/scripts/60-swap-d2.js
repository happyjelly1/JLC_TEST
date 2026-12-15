const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const proj = await eda.dmt_Project.getCurrentProjectInfo();
const board = proj.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const comp = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'D2' });
if (!comp.ok) throw new Error('D2 not found: ' + JSON.stringify(comp.error));
const rep = await eda.sch_SourcePrimitiveComponent.replace({ ...identity, primitiveId: comp.value.primitiveId, libraryUuid: '0819f05c4eef4c71ace90d822a990e87', name: 'NCD0603G1' });
if (!rep.ok) throw new Error('replace failed: ' + JSON.stringify(rep.error));
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
// refresh properties and set Value GREEN, preserving all other business attributes
const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'D2' });
const reserved = new Set(['Symbol','SymbolName','Device','DeviceName','Devices','Footprint','FootprintName','Footprints','Unique ID','Designator']);
const props = {};
for (const [k, v] of Object.entries(g.value.properties || {})) {
  if (!reserved.has(k) && v !== undefined && v !== null) props[k] = String(v);
}
props.Value = 'GREEN';
const upd = await eda.sch_SourcePrimitiveComponent.update({ ...identity, primitiveId: g.value.primitiveId, properties: props });
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schDrc = null, netlist = null, netErr = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { schDrc = 'ERR ' + e.message; }
try { netlist = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) { netErr = e.message; }
let d2Info = g.value.properties;
let d2NetLines = [];
if (netlist) {
  const lines = netlist.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) if (lines[i].includes('D2-')) d2NetLines.push({ i, line: lines[i], prev: lines[i-1] || '' });
}
return { replaced: rep, updated: upd, d2Props: { mfr: d2Info['Manufacturer Part'], lcsc: d2Info['Supplier Part'], value: d2Info['Value'], footprint: d2Info['Footprint'] }, schDrc, netErr, d2NetLines };
