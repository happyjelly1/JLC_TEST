const pid = (await eda.dmt_Project.getCurrentProjectInfo()).uuid;
const info = await eda.dmt_Project.getCurrentProjectInfo();
const board = info.data[0];
const identity = { projectId: pid, schematicName: board.schematic.name, pageName: board.schematic.page[0].name };
const lib = '0819f05c4eef4c71ace90d822a990e87';
const parts = [
  {d:'USB1', n:'TYPE-C-31-M-12', v:'USB-C 16P', x:110, y:340},
  {d:'U2', n:'TP4056-42-ESOP8', v:'TP4056', x:330, y:340},
  {d:'C6', n:'CL21A106KAYNNNE_C15850', v:'10uF', x:550, y:340},
  {d:'C7', n:'CC0805KRX7R9BB104', v:'100nF', x:770, y:340},
  {d:'U3', n:'DW01A_C18164398', v:'DW01A', x:1210, y:340},
  {d:'U4', n:'FS8205A_C908265', v:'FS8205A', x:1430, y:340},
  {d:'R6', n:'0805W8F2211T5E', v:'2.21k', x:110, y:520},
  {d:'C8', n:'CL21A106KAYNNNE_C15850', v:'10uF', x:330, y:520},
  {d:'R7', n:'0805W8F1001T5E', v:'1k', x:550, y:520},
  {d:'D1', n:'NCD0805R1', v:'RED', x:770, y:520},
  {d:'R8', n:'0805W8F1001T5E', v:'1k', x:990, y:520},
  {d:'D2', n:'19-217/GHC-YR1S2/3T', v:'GREEN', x:1210, y:520},
  {d:'J1', n:'S2B-PH-K-S(LF)(SN)', v:'Li-ion', x:1430, y:520},
  {d:'SW1', n:'SS-12D00-G3', v:'POWER', x:110, y:700},
  {d:'R11', n:'0805W8F1000T5E', v:'100R', x:330, y:700},
  {d:'R12', n:'CRCW08052K00FKEC', v:'2k', x:550, y:700},
  {d:'C9', n:'CC0805KRX7R9BB104', v:'100nF', x:770, y:700},
  {d:'R9', n:'0805W8F5101T5E', v:'5.1k', x:990, y:700},
  {d:'R10', n:'0805W8F5101T5E', v:'5.1k', x:1210, y:700},
  {d:'R1', n:'0805W8F1001T5E', v:'1k', x:1430, y:700},
  {d:'R2', n:'0805W8F1004T5E', v:'1M', x:110, y:880},
  {d:'C1', n:'CC0805KKX7R8BB225', v:'2.2uF', x:330, y:880},
  {d:'C3', n:'CL21A106KAYNNNE_C15850', v:'10uF', x:550, y:880},
  {d:'C4', n:'CC0805KRX7R9BB104', v:'100nF', x:770, y:880},
  {d:'C5', n:'CC0805KRX7R9BB103', v:'10nF', x:990, y:880},
  {d:'R3', n:'0805W8F1003T5E', v:'100k', x:1210, y:880},
  {d:'C2', n:'CL21A106KAYNNNE_C15850', v:'10uF', x:1430, y:880},
  {d:'Q1', n:'S8050 J3Y(RANGE:200-350)', v:'S8050', x:110, y:1020},
  {d:'R4', n:'0805 ±5% 150Ω', v:'150R', x:330, y:1020},
  {d:'R5', n:'0805 ±5% 150Ω', v:'150R', x:550, y:1020},
  {d:'D3', n:'TJ-L5FPTGCRMFCSFLC2R-A5', v:'RED 5mm', x:770, y:1020}
];
const placed = [], skipped = [], errors = [];
for (const p of parts) {
  const existing = await eda.sch_SourcePrimitiveComponent.get({ ...identity, designator: p.d });
  if (existing.ok) { skipped.push(p.d); continue; }
  try {
    const res = await eda.sch_SourcePrimitiveComponent.add({ ...identity, libraryUuid: lib, name: p.n, x: p.x, y: p.y, designator: p.d, rotation: 0, properties: { Value: p.v } });
    if (!res.ok) { errors.push({ d: p.d, error: res.error }); } else { placed.push({ d: p.d, id: res.value.primitiveId }); }
  } catch (e) { errors.push({ d: p.d, error: e.message }); }
}
let persist = null;
if (eda.sch_SourceDocument?.waitForPersistReady) persist = await eda.sch_SourceDocument.waitForPersistReady({ projectId: pid });
const all = await eda.dmt_Project.getCurrentProjectInfo();
return { placed, skipped, errors, persist, project: all.friendlyName };
