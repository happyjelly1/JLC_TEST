const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
const page = pages[0];
const tabId = page.uuid + '@' + pid;
let saved = null, persist = null, closed = null, err = null;
try {
  saved = await eda.sch_Document.save();
  persist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
  closed = await eda.dmt_EditorControl.closeDocument(tabId);
} catch (e) { err = e.message; }
return { tabId, saved, persist, closed, err };
