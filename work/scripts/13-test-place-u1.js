const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const info = await eda.dmt_Project.getCurrentProjectInfo();
const board = info.data[0];
const schematicName = board.schematic.name;
const pageName = board.schematic.page[0].name;
const identity = { projectId: pid, schematicName, pageName };
const res = await eda.sch_SourcePrimitiveComponent.add({
  ...identity,
  libraryUuid: '0819f05c4eef4c71ace90d822a990e87',
  name: 'TLC555CDR',
  x: 990, y: 340, designator: 'U1', rotation: 0,
  properties: { Value: 'TLC555' }
});
let comp = null, pins = null, persist = null;
if (res.ok) {
  if (eda.sch_SourceDocument?.waitForPersistReady) {
    persist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
  }
  const got = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: 'U1' });
  comp = got.ok ? got.value : got;
  if (comp?.primitiveId) {
    const pg = await eda.sch_SourcePin.getGeometry({ ...identity, primitiveId: comp.primitiveId });
    pins = pg.ok ? pg.value : pg;
  }
}
return { schematicName, pageName, res, persist, comp, pins };
