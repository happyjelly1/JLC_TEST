const cfg = await eda.pcb_Drc.getCurrentRuleConfiguration();
const classes = await eda.pcb_Drc.getAllNetClasses();
let netRules = null;
try { netRules = await eda.pcb_Drc.getNetRules(); } catch (e) { netRules = 'ERR ' + e.message; }
return { classes, cfgKeys: cfg ? Object.keys(cfg) : null, cfg, netRules };
