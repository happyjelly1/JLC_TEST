const d = await eda.lib_Device.getByLcscIds('C17471');
const p = d?.otherProperty || {};
const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const info = await eda.dmt_Project.getCurrentProjectInfo();
const board = info.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const added = [], errors = [];
for (const [dsn, x] of [['R4', 330], ['R5', 550]]) {
  const existing = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: dsn });
  if (existing.ok) continue;
  const res = await eda.sch_SourcePrimitiveComponent.add({ ...identity, libraryUuid: d.libraryUuid, name: d.name, x, y: 1020, designator: dsn, rotation: 0, properties: { Value: '150R' } });
  if (!res.ok) errors.push({ dsn, error: res.error }); else added.push({ dsn, id: res.value.primitiveId });
}
let persist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
return { part: { name: d?.name, c: p['Supplier Part'], mpn: p['Manufacturer Part'], fp: p['Supplier Footprint'] }, added, errors, persist };
