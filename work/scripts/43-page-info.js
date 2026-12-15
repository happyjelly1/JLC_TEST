const pages = await eda.dmt_Schematic.getAllSchematicPagesInfo();
return pages.map(p => ({ name: p.name, keys: Object.keys(p.titleBlockData || {}), size: p.titleBlockData?.Size, width: p.titleBlockData?.Width, height: p.titleBlockData?.Height, titleBlock: p.showTitleBlock }));
