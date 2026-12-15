const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const proj = await eda.dmt_Project.getCurrentProjectInfo();
const board = proj.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const before = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'D2' });
if (!before.ok) throw new Error('D2 not found: ' + JSON.stringify(before.error));
const oldId = before.value.primitiveId;
const rm = await eda.sch_SourcePrimitiveComponent.remove({ ...identity, primitiveId: oldId, withWires: false });
if (!rm.ok) throw new Error('remove failed: ' + JSON.stringify(rm.error));
const add = await eda.sch_SourcePrimitiveComponent.add({ ...identity, libraryUuid: '0819f05c4eef4c71ace90d822a990e87', name: '19-217/GHC-YR1S2/6T', x: 1210, y: 520, designator: 'D2', rotation: 0, properties: { Value: 'GREEN' } });
if (!add.ok) throw new Error('add failed: ' + JSON.stringify(add.error));
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let schDrc = null, netlist = null, drcErr = null, netErr = null;
try { schDrc = await eda.sch_Drc.check(true, false, true); } catch (e) { drcErr = e.message; }
try { netlist = await eda.sch_Netlist.getNetlist('Protel2'); } catch (e) { netErr = e.message; }
const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'D2' });
const lines = netlist ? netlist.split(/\r?\n/) : [];
const d2Nets = [];
for (let i = 0; i < lines.length; i++) if (lines[i].startsWith('D2-')) d2Nets.push(lines[i]);
const p = g.value.properties;
return { removed: rm, added: add, d2: { unique: p['Unique ID'], mfr: p['Manufacturer Part'], lcsc: p['Supplier Part'], value: p['Value'], footprint: p['Footprint'] }, schDrc, drcErr, netErr, d2Nets };
