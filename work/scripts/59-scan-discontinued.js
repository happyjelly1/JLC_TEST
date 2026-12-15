const ids = ['C277470','C15850','C49678','C83170','C84256','C72043','C331030','C173752','C2146','C17513','C17514','C149504','C17471','C17518','C27834','C17408','C3009730','C22355741','C6986','C16581','C18164398','C908265','C165948','C84267'];
const out = [];
for (const id of ids) {
  const d = await eda.lib_Device.getByLcscIds(id);
  const p = d?.otherProperty || {};
  out.push({ c: id, name: d?.name, lcscName: p['LCSC Part Name'], class: p['JLCPCB Part Class'], mpn: p['Manufacturer Part'], stockText: (p['LCSC Part Name']||'').includes('停产') ? 'DISCONTINUED' : '' });
}
return out;
