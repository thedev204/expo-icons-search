const fs = require('fs');


const data = JSON.parse(fs.readFileSync(__dirname + '/../icons-paths.json'));

function renderPathSvgFallback(setName, unicode, size, color) {
  const setData = data[setName];
  if (!setData) return null;
  const pathData = setData.paths[unicode];
  if (!pathData) return null;
  
  const viewBox = setData.viewBox || "0 0 1024 1024";
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}">
  <path d="${pathData}" fill="${color}" />
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

console.log(renderPathSvgFallback('AntDesign', 58880, 32, '#c0c0c0').substring(0, 200));
