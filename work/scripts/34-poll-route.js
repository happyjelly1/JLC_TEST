let status = await eda.pcb_Document.getAutoJobStatus('autoroute-1');
const start = Date.now();
while (status && (status.state === 'running' || status.state === 'pending' || status.state === 'queued') && Date.now() - start < 300000) {
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('route-poll-' + Math.random(), 1500, r));
  status = await eda.pcb_Document.getAutoJobStatus('autoroute-1');
}
return { status, elapsedMs: Date.now() - start };
