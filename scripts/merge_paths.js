const fs = require('fs');

const iconsData = JSON.parse(fs.readFileSync(__dirname + '/../icons-data.json'));
const pathsData = JSON.parse(fs.readFileSync(__dirname + '/../icons-paths.json'));

let missingPaths = 0;
let totalIcons = 0;

for (const [iconName, entries] of Object.entries(iconsData)) {
  for (const entry of entries) {
    totalIcons++;
    const setPaths = pathsData[entry.set];
    if (setPaths && setPaths.paths && setPaths.paths[entry.unicode]) {
      entry.path = setPaths.paths[entry.unicode];
      if (setPaths.viewBox) {
        entry.viewBox = setPaths.viewBox;
      }
    } else {
      missingPaths++;
    }
  }
}

fs.writeFileSync(__dirname + '/../icons-data.json', JSON.stringify(iconsData));

console.log(`Merged paths. Total icons: ${totalIcons}. Missing paths: ${missingPaths}`);
