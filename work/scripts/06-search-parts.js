const queries = [
  '0805 1k resistor', '0805 1M resistor', '0805 100k resistor', '0805 150 ohm resistor',
  '0805 100 ohm resistor', '0805 2.4k resistor', '0805 5.1k resistor', '0805 2k resistor',
  '0805 2.2uF capacitor', '0805 10uF capacitor', '0805 100nF capacitor', '0805 10nF capacitor',
  '0805 red LED', '0805 green LED', '5mm red LED', 'S8050 SOT-23', 'slide switch SMD', 'slide switch SPDT'
];
const groups = await eda.lib_Device.batchSearchDevices({ queries: queries.map(wd => ({ wd, limit: 3 })) });
const out = groups.map(g => ({
  wd: g.wd, total: g.total,
  devices: g.devices.map(d => ({
    title: d.title, displayTitle: d.displayTitle, uuid: d.uuid,
    attrs: {
      supplierPart: d.attributes['Supplier Part'], mpn: d.attributes['Manufacturer Part'],
      pkg: d.attributes['Package'] || d.attributes['Supplier Footprint'],
      value: d.attributes['Value'], desc: d.description
    },
    symbol: d.symbol, footprint: d.footprint
  }))
}));
return out;
