// v1.1 fixes on PCB1 of project "Li-ion 555 Breathing Light v1.1" (refuses to run on any other project).
//  1) J1 turned 180 deg so the plug enters from the board edge; BAT_P / BAT_N tracks re-terminated; +/- silk moved.
//  2) D3 moved 80 mil left (clear of the top-right screw), LED tracks re-terminated; top mounting holes aligned.
//  3) D1 / R8 / D2 shifted 90 mil right (clear of U2 pads), their tracks and the VBUS via re-terminated.
//  4) Designators moved off pads and inside the board; small silkscreen texts enlarged to font 45 / stroke 6; title v1.1.
//  5) Pour rebuild, native DRC, save (save only when every step succeeded).
// Run: lceda-pro invoke --session <id> --code-file work/scripts/82-apply-v11-fixes.js --timeout 300000
const arr = v => (Array.isArray(v) ? v : Object.values(v || {}));
const one = async (cls, id) => {
  const o = arr(await cls.get([id]))[0];
  if (!o || o.primitiveId !== id) throw new Error('get failed for ' + id);
  return o;
};
const near = (a, b) => Math.abs(a - b) < 0.6;
const expectLine = async (id, sx, sy, ex, ey) => {
  const l = await one(eda.pcb_PrimitiveLine, id);
  if (!(near(l.startX, sx) && near(l.startY, sy) && near(l.endX, ex) && near(l.endY, ey))) {
    throw new Error(`line ${id} (${l.net}) is (${l.startX},${l.startY})->(${l.endX},${l.endY}), expected (${sx},${sy})->(${ex},${ey})`);
  }
  return l;
};
const modLine = (id, p) => eda.pcb_PrimitiveLine.modify(id, p);
const R = x => Math.round(x * 1e4) / 1e4;

const report = { steps: [], errors: [] };
async function step(name, fn) {
  try { const d = await fn(); report.steps.push({ name, ok: true, detail: d === undefined ? null : d }); return true; }
  catch (e) { const msg = String((e && e.message) || e); report.steps.push({ name, ok: false, error: msg }); report.errors.push(name + ': ' + msg); return false; }
}

const info = await eda.dmt_Project.getCurrentProjectInfo();
if (!/v1\.1/.test(info.name || '')) throw new Error('refusing to run: current project is ' + info.name);
const pcb = (await eda.dmt_Pcb.getAllPcbsInfo())[0];
const tab = pcb.uuid + '@' + info.uuid;
await eda.dmt_EditorControl.openDocument(pcb.uuid);
await eda.dmt_EditorControl.waitForDocumentReady(tab, 60000);
await eda.dmt_EditorControl.activateDocument(tab);
await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-apply-wait', 1000, r));

const comp = id => one(eda.pcb_PrimitiveComponent, id);
const padOf = async (net, pt) => {
  const p = arr(await eda.pcb_PrimitivePad.getAll()).find(o => o.net === net && near(o.x, pt[0]) && near(o.y, pt[1]));
  if (!p) throw new Error(`no ${net} pad near ${pt}`);
  return p;
};

// ---------- 1) J1 + battery tracks + polarity silk ----------
let batP, batN;
await step('J1 rotate 180', async () => {
  const c = await comp('2a66e92441c7c290');
  if (c.designator !== 'J1' || !(near(c.x, 450) && near(c.y, 200) && near(c.rotation, 0))) throw new Error('J1 not at the v1.0 pose');
  await eda.pcb_PrimitiveComponent.modify(c.primitiveId, { x: 450, y: 200, rotation: 180 });
  batP = await padOf('BAT_P', [410.63, 200]);   // was 489.37 before the turn
  batN = await padOf('BAT_N', [489.37, 200]);   // was 410.63 before the turn
  return { batP: [batP.x, batP.y], batN: [batN.x, batN.y] };
});

await step('BAT_P bottom-layer track to the new pad', async () => {
  const v = await expectLine('0f5da25cd1a4c593', 201.5695, 619.9984, 201.5695, 487.7988);
  const d = await expectLine('06b7040108f2f71d', 201.5695, 487.7988, 489.3688, 199.9995);
  const y0 = batP.y + (batP.x - v.startX);                       // 45 deg from the vertical onto the pad centre
  await modLine(v.primitiveId, { endY: y0 });
  await modLine(d.primitiveId, { startY: y0, endX: batP.x, endY: batP.y });
  return { corner: [v.startX, R(y0)], pad: [batP.x, batP.y] };
});

await step('BAT_N tracks to the new pad', async () => {
  const t1 = await expectLine('f56b875732554e8d', 410.629, 199.9995, 451.6189, 159.0096);   // top diag
  const t2 = await expectLine('55b73d8835ffeb81', 451.6189, 159.0096, 1005.57, 159.0096);    // top horiz
  const b1 = await expectLine('b12908f756a78e6c', 410.629, 199.9995, 450.73, 159.9043);      // bottom diag
  const b2 = await expectLine('99ca18caf95c8788', 450.73, 159.9043, 735.26, 159.9043);       // bottom horiz
  const tx = batN.x + (batN.y - t1.endY), bx = batN.x + (batN.y - b1.endY);
  await modLine(t1.primitiveId, { startX: batN.x, startY: batN.y, endX: tx });
  await modLine(t2.primitiveId, { startX: tx });
  await modLine(b1.primitiveId, { startX: batN.x, startY: batN.y, endX: bx });
  await modLine(b2.primitiveId, { startX: bx });
  return { top: [R(tx), t1.endY], bottom: [R(bx), b1.endY] };
});

await step('polarity silk above J1', async () => {
  // left-to-right: "+" over the BAT_P pin, "-" over the BAT_N pin, just above the connector outline (y = 263)
  await eda.pcb_PrimitiveString.modify('d4963ca7ef9d1f60', { x: R(batP.x - 13.5), y: 275, rotation: 0 });
  await eda.pcb_PrimitiveString.modify('1b3ada31d0a6d500', { x: R(batN.x - 9), y: 275, rotation: 0 });
  return { plus: [R(batP.x - 13.5), 275], minus: [R(batN.x - 9), 275] };
});

// ---------- 2) D3 + LED tracks + mounting holes ----------
await step('D3 move 80 mil left + LED tracks', async () => {
  const c = await comp('36eb4815518d4906');
  if (c.designator !== 'D3' || !(near(c.x, 1820) && near(c.y, 1230))) throw new Error('D3 not at the v1.0 pose');
  await eda.pcb_PrimitiveComponent.modify(c.primitiveId, { x: 1740, y: 1230, rotation: 0 });
  const a = await expectLine('bf56686384c91a55', 1769.9955, 1229.9969, 1659.9958, 1119.9972);   // LED_A diag
  await expectLine('627b6ebbd1f8adc8', 1659.9958, 1119.9972, 1579.3677, 1119.9966);             // LED_A stub (ends in R4.2)
  const k1 = await expectLine('3ba4d5d93e27cf8b', 1869.9953, 1229.9969, 1706.6357, 1066.6373);  // LED_K diag
  const k2 = await expectLine('58e35acfb288bf75', 1706.6357, 1066.6373, 1706.6357, 999.9966);   // LED_K vert
  const kx = k2.startX, ky = k1.startY - (k1.startX - 80 - kx);                                 // 45 deg from the pad onto x = kx
  await modLine(a.primitiveId, { startX: R(a.startX - 80), endX: 1580 });                        // ends inside R4.2 pad
  await eda.pcb_PrimitiveLine.delete(['627b6ebbd1f8adc8']);
  await modLine(k1.primitiveId, { startX: R(k1.startX - 80), endX: kx, endY: R(ky) });
  await modLine(k2.primitiveId, { startY: R(ky) });
  return { ledA: [1580, 1120], ledK: [kx, R(ky)] };
});

await step('top mounting holes to y = 1220', async () => {
  const out = [];
  for (const id of ['204b0f6d4241dc1b', 'dc6065cfcb0bd132']) {
    const p = await one(eda.pcb_PrimitivePad, id);
    if (!(near(p.y, 1210) && p.net === '')) throw new Error(`hole pad ${id} unexpected: (${p.x},${p.y}) net '${p.net}'`);
    await eda.pcb_PrimitivePad.modify(id, { y: 1220 });
    const q = await one(eda.pcb_PrimitivePad, id);
    out.push([id, q.x, q.y]);
  }
  return out;
});

// ---------- 3) top row: D1 / R8 / D2 +90 mil ----------
const DX = 90;
await step('D1 / R8 / D2 shift +90 mil', async () => {
  const out = {};
  for (const [des, id, x0] of [['D1', '76df63155030fc2e', 1030], ['R8', '49b18ebd3f3cbe92', 1210], ['D2', 'e4523270cf595f3c', 1390]]) {
    const c = await comp(id);
    if (c.designator !== des || !(near(c.x, x0) && near(c.y, 1320))) throw new Error(des + ' not at the v1.0 pose');
    await eda.pcb_PrimitiveComponent.modify(id, { x: x0 + DX, y: 1320, rotation: 0 });
    const c2 = await comp(id);
    out[des] = [c2.x, c2.y, c2.rotation];
  }
  return out;
});

await step('CHRG / CHG_A / STDBY / STB_A tracks follow', async () => {
  const shift = (l, s, e) => modLine(l.primitiveId, {
    startX: R(l.startX + (s ? DX : 0)), startY: l.startY, endX: R(l.endX + (e ? DX : 0)), endY: l.endY
  });
  await shift(await expectLine('9a6c27c6b2529848', 955.85, 1320, 986.69, 1320), false, true);            // CHRG -> D1.1
  await shift(await expectLine('9a4fdb8f5df5bf70', 926.52, 1357.15, 1036.19, 1357.15), false, true);     // CHG_A over D1
  await shift(await expectLine('f6dbb6dc0edb8e85', 1036.19, 1357.15, 1073.29, 1320), true, true);        // CHG_A -> D1.2
  await shift(await expectLine('596e8917078620e3', 1008.47, 1269.27, 1309.75, 1269.27), false, true);   // STDBY under the row
  await shift(await expectLine('d089e93f8f926355', 1309.75, 1269.27, 1360.47, 1320), true, true);        // STDBY -> D2.1
  const stba = arr(await eda.pcb_PrimitiveLine.get(await eda.pcb_PrimitiveLine.getAllPrimitiveId())).filter(l => l.net === 'STB_A');
  if (stba.length !== 4) throw new Error('expected 4 STB_A lines, found ' + stba.length);
  for (const l of stba) {
    if (!(l.startX > 1240 && l.startX < 1430 && l.endX > 1240 && l.endX < 1430 && l.startY > 1310 && l.endY > 1310)) {
      throw new Error(`STB_A line ${l.primitiveId} outside the R8..D2 area: (${l.startX},${l.startY})->(${l.endX},${l.endY})`);
    }
    await shift(l, true, true);                                                                          // R8.2 -> D2.2
  }
  return { stbA: stba.length };
});

await step('VBUS via + tracks to the new R8.1', async () => {
  const via = await one(eda.pcb_PrimitiveVia, 'e682781be37e7be4');
  if (!(via.net === 'VBUS' && near(via.x, 1120.6672) && near(via.y, 1327.1266))) throw new Error('VBUS via not at the v1.0 pose');
  const l2h = await expectLine('633f35e14ac81d2f', 774.1, 1351.6166, 1096.18, 1351.6166);                 // bottom horiz
  const l2d = await expectLine('330a3cc7300a7256', 1096.18, 1351.6166, 1120.6672, 1327.1266);             // bottom diag
  const l1a = await expectLine('348940fed805435d', 1120.6672, 1327.1266, 1121.21, 1327.1266);             // top stub
  await expectLine('c27c52202ba9da64', 1121.21, 1327.1266, 1128.33, 1319.9966);                           // top diag
  const l1h = await expectLine('b85fd81de3fcf89c', 1128.33, 1319.9966, 1170.63, 1319.9966);               // top horiz -> R8.1
  // via in the gap between the D1 and R8 silkscreen outlines (1198 .. 1230), at the old height
  const vx = 1214.21, vy = via.y, dy = vy - l1h.startY;
  await eda.pcb_PrimitiveVia.modify(via.primitiveId, { x: vx, y: vy });
  await modLine(l2h.primitiveId, { endX: R(vx - dy) });
  await modLine(l2d.primitiveId, { startX: R(vx - dy), endX: vx, endY: vy });
  await modLine(l1a.primitiveId, { startX: vx, startY: vy, endX: R(vx + dy), endY: l1h.startY });
  await eda.pcb_PrimitiveLine.delete(['c27c52202ba9da64']);                                       // merged into l1a
  await modLine(l1h.primitiveId, { startX: R(vx + dy), endX: R(l1h.endX + DX) });
  return { via: [vx, vy], corner: [R(vx + dy), l1h.startY], r8_1: [R(l1h.endX + DX), l1h.endY] };
});

// ---------- 4) designators + silkscreen texts ----------
await step('designators', async () => {
  const plan = {
    '772f91bdf727c847e2': ['R7', 826, 1252], '76df63155030fc2ee23': ['D1', 1092, 1252],
    '49b18ebd3f3cbe92e2': ['R8', 1272, 1252], 'e4523270cf595f3ce23': ['D2', 1452, 1252],
    '2e584061f140e113e38': ['U2', 792, 1160], '50d562bc92ca9d2be2': ['U1', 1292, 760],
    'd669c0c98fa9fb12e20': ['C4', 1502, 485], 'a6e50521ab456aaae2': ['USB1', 236, 1110],
    '36eb4815518d4906e16': ['D3', 1880, 1212], '2a66e92441c7c290e28': ['J1', 326.89, 454.095]
  };
  const out = [];
  for (const [id, [des, x, y]] of Object.entries(plan)) {
    const a = await one(eda.pcb_PrimitiveAttribute, id);
    if (a.value !== des || a.key !== 'Designator') throw new Error(`attr ${id} is '${a.key}'='${a.value}', expected Designator ${des}`);
    await eda.pcb_PrimitiveAttribute.modify(id, { x, y, rotation: 0 });
    const b = await one(eda.pcb_PrimitiveAttribute, id);
    out.push(`${des}@${b.x},${b.y},r${b.rotation}`);
  }
  return out;
});

await step('silkscreen texts', async () => {
  const plan = {
    '014b756b4dd0b631': { x: 1240, y: 380, text: '555 BREATHING LIGHT  v1.1' },
    'ae5063a94a43ab2b': { x: 1240, y: 335, fontSize: 45, lineWidth: 6 },   // CHARGE: RED   FULL: GREEN
    '28b0c60120804351': { x: 1240, y: 290, fontSize: 45, lineWidth: 6 },   // USB-C 5V  |  1S Li-ion 3.7V
    '694c424872ba6215': { x: 1240, y: 245, fontSize: 45, lineWidth: 6 },   // TP4056 + DW01A + FS8205A + TLC555
    'b297c31aba5f172f': { fontSize: 45, lineWidth: 6 },                    // USB-C 5V
    'ed1bc956042bd488': { fontSize: 45, lineWidth: 6 },                    // POWER
    'e74a3b4993142689': { fontSize: 45, lineWidth: 6 }                     // Li-ion 3.7V
  };
  const out = [];
  for (const [id, p] of Object.entries(plan)) {
    await eda.pcb_PrimitiveString.modify(id, p);
    const s = await one(eda.pcb_PrimitiveString, id);
    out.push(`'${s.text}' @${s.x},${s.y} fs${s.fontSize}/lw${s.lineWidth}`);
  }
  return out;
});

// ---------- 5) pour, DRC, save ----------
if (report.errors.length) {
  report.skipped = 'pour/DRC/save skipped because a step failed';
} else {
  await step('pour rebuild', async () => eda.pcb_PrimitivePour.rebuildAllCopperRegions());
  await new Promise(r => eda.sys_Timer.setTimeoutTimer('v11-drc-wait', 1500, r));
  await step('native DRC', async () => {
    const d = await eda.pcb_Drc.checkDetailed({ includeGroups: true });
    const vs = arr(d.violations).map(v => ({ rule: v.ruleName, type: v.errorType, pos: [Math.round(v.position && v.position.x), Math.round(v.position && v.position.y)], obj1: `${v.obj1Type}:${v.obj1}`, obj2: `${v.obj2Type}:${v.obj2}`, why: v.explanation }));
    return { state: d.state, totalCount: d.totalCount, failedItems: d.failedItems, groups: d.groups, violations: vs.slice(0, 60) };
  });
  await step('save', async () => {
    const s = await eda.pcb_Document.save();
    if (s !== true) throw new Error('save returned ' + JSON.stringify(s));
    return s;
  });
}

// ---------- read-back of everything that was touched ----------
const lines = ['0f5da25cd1a4c593', '06b7040108f2f71d', 'f56b875732554e8d', '55b73d8835ffeb81', 'b12908f756a78e6c', '99ca18caf95c8788',
  'bf56686384c91a55', '3ba4d5d93e27cf8b', '58e35acfb288bf75', '9a6c27c6b2529848', '9a4fdb8f5df5bf70', 'f6dbb6dc0edb8e85',
  '596e8917078620e3', 'd089e93f8f926355', '633f35e14ac81d2f', '330a3cc7300a7256', '348940fed805435d', 'b85fd81de3fcf89c'];
report.lines = [];
for (const id of lines) {
  const l = await one(eda.pcb_PrimitiveLine, id);
  report.lines.push(`${l.net} L${l.layer} (${R(l.startX)},${R(l.startY)})->(${R(l.endX)},${R(l.endY)}) w${R(l.lineWidth)}`);
}
report.stbA = arr(await eda.pcb_PrimitiveLine.get(await eda.pcb_PrimitiveLine.getAllPrimitiveId())).filter(l => l.net === 'STB_A')
  .map(l => `(${R(l.startX)},${R(l.startY)})->(${R(l.endX)},${R(l.endY)})`);
report.counts = {
  lines: (await eda.pcb_PrimitiveLine.getAllPrimitiveId()).length,
  vias: (await eda.pcb_PrimitiveVia.getAllPrimitiveId()).length,
  comps: (await eda.pcb_PrimitiveComponent.getAllPrimitiveId()).length
};
return report;
