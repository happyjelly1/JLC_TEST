const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const tab = await eda.dmt_EditorControl.openDocument(page.uuid);
const ready = await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
const active = await eda.dmt_EditorControl.activateDocument(tab);
let modified = null, err = null;
try {
  modified = await eda.dmt_Schematic.modifySchematicPageTitleBlock(true, {
    'Page Size': { showTitle: false, showValue: false, value: 'A3' },
    Size: { showTitle: false, showValue: false, value: 'A3' }
  });
} catch (e) { err = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('title-size-wait', 500, r));
const after = await eda.dmt_Schematic.getSchematicPageInfo(page.uuid);
return { ready, active, modified, err, after: { PageSize: after?.titleBlockData?.['Page Size'], Size: after?.titleBlockData?.Size, Width: after?.titleBlockData?.Width, Height: after?.titleBlockData?.Height } };
