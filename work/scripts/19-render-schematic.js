const expDir = 'C:/Users/jelly/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export';
let dirOk = false, dirErr = null;
try { dirOk = await eda.sys_FileSystem.createDirectoryInFileSystem(expDir); } catch (e) { dirErr = e.message; }
let png = null, pngErr = null, saveOk = null;
try {
  png = await eda.sch_ManufactureData.getPngFile('schematic.png', { width: 2000 });
  if (png) saveOk = await eda.sys_FileSystem.saveFileToFileSystem(expDir + '/schematic.png', png);
} catch (e) { pngErr = e.message; }
return { dirOk, dirErr, pngName: png?.name, pngType: png?.type, pngSize: png?.size, pngErr, saveOk };
