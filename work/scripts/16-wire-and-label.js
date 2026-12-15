const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const info = await eda.dmt_Project.getCurrentProjectInfo();
const board = info.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const nets = {
  U1: {'1':'GND','2':'TIM','3':'OUT555','4':'VCC','5':'CV555','6':'TIM','7':'DIS555','8':'VCC'},
  U2: {'1':'GND','2':'PROG','3':'GND','4':'VBUS','5':'BAT_P','6':'STDBY','7':'CHRG','8':'VBUS','9':'GND'},
  U3: {'1':'DOUT','2':'CS','3':'COUT','4':'NC','5':'DW_VDD','6':'BAT_N'},
  U4: {'1':'BAT_N','2':'DRAIN','3':'GND','4':'COUT','5':'DRAIN','6':'DOUT'},
  Q1: {'1':'FILT','2':'EMIT','3':'LED_K'},
  D1: {'1':'CHRG','2':'CHG_A'},
  D2: {'1':'STDBY','2':'STB_A'},
  D3: {'1':'LED_A','2':'LED_K'},
  USB1: {'A1B12':'GND','A4B9':'VBUS','B8':'NC','A5':'CC1','B7':'NC','A6':'NC','A7':'NC','B6':'NC','A8':'NC','B5':'CC2','B4A9':'VBUS','B1A12':'GND','4':'GND','3':'GND','2':'GND','1':'GND'},
  J1: {'1':'BAT_P','2':'BAT_N'},
  SW1: {'1':'BAT_P','2':'VCC','3':'NC'},
  R1: {'1':'VCC','2':'DIS555'}, R2: {'1':'DIS555','2':'TIM'}, R3: {'1':'OUT555','2':'FILT'},
  R4: {'1':'VCC','2':'LED_A'}, R5: {'1':'EMIT','2':'GND'}, R6: {'1':'PROG','2':'GND'},
  R7: {'1':'VBUS','2':'CHG_A'}, R8: {'1':'VBUS','2':'STB_A'}, R9: {'1':'CC1','2':'GND'},
  R10: {'1':'CC2','2':'GND'}, R11: {'1':'BAT_P','2':'DW_VDD'}, R12: {'1':'CS','2':'GND'},
  C1: {'1':'TIM','2':'GND'}, C2: {'1':'FILT','2':'GND'}, C3: {'1':'VCC','2':'GND'}, C4: {'1':'VCC','2':'GND'},
  C5: {'1':'CV555','2':'GND'}, C6: {'1':'VBUS','2':'GND'}, C7: {'1':'VBUS','2':'GND'},
  C8: {'1':'BAT_P','2':'GND'}, C9: {'1':'DW_VDD','2':'BAT_N'}
};
const L = 25;
const stats = { wires: 0, labels: 0, nc: 0 };
const errors = [];
const details = [];
for (const [designator, pinNets] of Object.entries(nets)) {
  const compRes = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator });
  if (!compRes.ok) { errors.push({ designator, stage: 'get', error: compRes.error }); continue; }
  const primitiveId = compRes.value.primitiveId;
  const geoRes = await eda.sch_SourcePin.getGeometry({ ...identity, primitiveId });
  if (!geoRes.ok) { errors.push({ designator, stage: 'geometry', error: geoRes.error }); continue; }
  for (const pin of geoRes.value) {
    const num = pin.pinNumber;
    const net = pinNets[num];
    if (net === undefined) { errors.push({ designator, pin: num, error: { code: 'NO_NET_MAPPING', message: 'Pin missing from net map' } }); continue; }
    const x = pin.x, y = pin.y;
    if (net === 'NC') {
      try {
        const r = await eda.sch_SourcePin.setNoConnect({ ...identity, primitiveId, pinId: pin.pinId, noConnect: true });
        if (r.ok) stats.nc++; else errors.push({ designator, pin: num, stage: 'nc', error: r.error });
      } catch (e) { errors.push({ designator, pin: num, stage: 'nc', error: e.message }); }
      continue;
    }
    let ex = x, ey = y, rot = 0;
    if (pin.side === 'left') { ex = x - L; rot = 180; }
    else if (pin.side === 'right') { ex = x + L; rot = 0; }
    else if (pin.side === 'top') { ey = y + L; rot = 90; }
    else if (pin.side === 'bottom') { ey = y - L; rot = 270; }
    else { errors.push({ designator, pin: num, error: { code: 'BAD_SIDE', message: String(pin.side) } }); continue; }
    const w = await eda.sch_SourcePrimitiveWire.add({ ...identity, line: [[x, y], [ex, ey]] });
    if (w.ok) stats.wires++; else { errors.push({ designator, pin: num, stage: 'wire', error: w.error }); continue; }
    const l = await eda.sch_SourcePrimitiveAttribute.addNetLabel({ ...identity, net, x: ex, y: ey, rotation: rot });
    if (l.ok) stats.labels++; else errors.push({ designator, pin: num, stage: 'label', error: l.error });
    if (details.length < 8) details.push({ designator, pin: num, net, side: pin.side, x, y, ex, ey, rot });
  }
}
const persist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
return { identity, stats, errors, details, persist };
