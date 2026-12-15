const friendlyName = 'Li-ion 555 Breathing Light';
const projectName = 'Li-ion-555-Breathing-Light';
const existing = await eda.dmt_Project.getAllProjectsUuid();
let projectId;
const created = await eda.dmt_Project.createProject(
  friendlyName,
  projectName,
  undefined,
  undefined,
  'Type-C 充电锂电池供电 555 呼吸灯板',
  undefined,
  'eprj3'
);
if (!created) throw new Error('createProject returned no project UUID');
projectId = created;
await new Promise(r => eda.sys_Timer.setTimeoutTimer('breath-project-wait', 2000, r));
if (!(await eda.dmt_Project.waitForReady(projectId, 60000))) {
  // some builds do not take the project UUID; try default wait
  await eda.dmt_Project.waitForReady();
}
const info = await eda.dmt_Project.getProjectInfo(projectId);
let opened = false;
try { opened = await eda.dmt_Project.openProject(projectId); } catch (e) { opened = 'open-error: ' + e.message; }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('breath-project-wait-2', 2500, r));
let current = null;
try { current = await eda.dmt_Project.getCurrentProjectInfo(); } catch (e) { current = { error: e.message }; }
return { projectId, info, opened, current, existingCount: existing ? existing.length : null };
