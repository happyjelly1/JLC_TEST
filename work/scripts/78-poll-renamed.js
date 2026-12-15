let info = null, pages = null, pcbs = null, ready = null;
for (let i = 0; i < 30; i++) {
  try { info = await eda.dmt_Project.getCurrentProjectInfo(); } catch (e) {}
  if (info && info.data && info.data.length) break;
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('renamed-load-poll-' + i, 1000, r));
}
try { pages = await eda.dmt_Schematic.getAllSchematicPagesInfo(); } catch (e) { pages = 'ERR ' + e.message; }
try { pcbs = await eda.dmt_Pcb.getAllPcbsInfo(); } catch (e) { pcbs = 'ERR ' + e.message; }
try { ready = await eda.dmt_Project.getReadyState(); } catch (e) { ready = 'ERR ' + e.message; }
return { info: info ? { name: info.friendlyName, uuid: info.uuid, data: info.data?.length } : null, ready, pages: Array.isArray(pages) ? pages.map(p => p.name) : pages, pcbs: Array.isArray(pcbs) ? pcbs.map(p => p.name) : pcbs };
