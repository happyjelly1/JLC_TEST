const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const proj = await eda.dmt_Project.getCurrentProjectInfo();
const board = proj.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const before = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'D2' });
const rep = await eda.sch_SourcePrimitiveComponent.replace({ ...identity, primitiveId: before.value.primitiveId, libraryUuid: '0819f05c4eef4c71ace90d822a990e87', name: '19-217/GHC-YR1S2/6T' });
if (!rep.ok) throw new Error('replace failed: ' + JSON.stringify(rep.error));
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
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
let schDrc = null, netlist = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { schDrc = 'ERR ' + e.message; }
try { netlist = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) {}
const lines = netlist ? netlist.split(/\r?\n/) : [];
const d2Nets = [];
for (let i = 0; i < lines.length; i++) if (lines[i].startsWith('D2-')) d2Nets.push(lines[i]);
const p = g.value.properties;
return { replaced: rep, updated: upd, d2: { mfr: p['Manufacturer Part'], lcsc: p['Supplier Part'], value: p['Value'], footprint: p['Footprint'], symbol: p['Symbol'] }, schDrc, d2Nets };
