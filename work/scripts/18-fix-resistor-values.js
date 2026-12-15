const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const info = await eda.dmt_Project.getCurrentProjectInfo();
const board = info.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const vals = { R1:'1kΩ', R7:'1kΩ', R8:'1kΩ', R2:'1MΩ', R3:'100kΩ', R4:'150Ω', R5:'150Ω', R6:'2.21kΩ', R9:'5.1kΩ', R10:'5.1kΩ', R11:'100Ω', R12:'2kΩ' };
const reserved = new Set(['Symbol','SymbolName','Device','DeviceName','Devices','Footprint','FootprintName','Footprints','Unique ID','Designator']);
const changed = [], errors = [];
for (const [dsn, v] of Object.entries(vals)) {
  const g = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: dsn });
  if (!g.ok) { errors.push({ dsn, error: g.error }); continue; }
  const props = {};
  for (const [k, val] of Object.entries(g.value.properties || {})) {
    if (!reserved.has(k) && val !== undefined && val !== null) props[k] = String(val);
  }
  props.Value = v;
  const u = await eda.sch_SourcePrimitiveComponent.update({ ...identity, primitiveId: g.value.primitiveId, properties: props });
  if (u.ok) changed.push({ dsn, value: props.Value }); else errors.push({ dsn, error: u.error });
}
await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
await eda.sch_Document.waitForAllDocsConsistent({ timeoutMs: 60000 });
let violations = null;
try { violations = await eda.sch_Drc.check(true, false, true); } catch (e) { violations = { error: e.message }; }
return { changed, errors, violations };
