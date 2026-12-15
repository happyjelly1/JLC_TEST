const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
let job = null, err = null;
try {
  job = await eda.pcb_Document.startAutoRouting({ layers: [1, 2], cornerStyle: 0, optimization: 1 });
} catch (e) { err = e.message; }
let status = null, statusErr = null;
if (job?.jobId) {
  try { status = await eda.pcb_Document.getAutoJobStatus(job.jobId); } catch (e) { statusErr = e.message; }
}
return { job, err, status, statusErr };
