const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const schs = await eda.dmt_Schematic.getAllSchematicsInfo();
const sch = schs[0];
const page = sch.page[0];
const pageId = page.uuid;
const pageBefore = await eda.dmt_Schematic.getSchematicPageInfo(pageId);
let tabId = null, ready = null, modified = null, modErr = null;
try {
  tabId = await eda.dmt_EditorControl.openDocument(pageId);
  ready = await eda.dmt_EditorControl.waitForDocumentReady(tabId, 30000);
  modified = await eda.dmt_Schematic.modifySchematicPageTitleBlock(true, {
    Size: { showTitle: false, showValue: false, value: 'A3' }
  });
} catch (e) { modErr = e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('a3-wait', 1000, r));
const pageAfter = await eda.dmt_Schematic.getSchematicPageInfo(pageId);
return { pid, schName: sch.name, pageName: page.name, pageId, tabId, ready, modified, modErr, beforeSize: pageBefore?.titleBlockData?.Size, afterSize: pageAfter?.titleBlockData?.Size, afterWidth: pageAfter?.titleBlockData?.Width, afterHeight: pageAfter?.titleBlockData?.Height };
