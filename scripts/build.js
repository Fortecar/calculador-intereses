const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const inputFile = path.join(rootDir, 'index.html');
const outputFile = path.join(distDir, 'index.html');
const dataDir = path.join(rootDir, 'data');
const distDataDir = path.join(distDir, 'data');

if (!fs.existsSync(inputFile)) {
  console.error('Missing index.html in project root.');
  process.exit(1);
}

fs.mkdirSync(distDir, { recursive: true });
fs.copyFileSync(inputFile, outputFile);

if (fs.existsSync(dataDir) && fs.statSync(dataDir).isDirectory()) {
  fs.mkdirSync(distDataDir, { recursive: true });
  const dataFile = path.join(dataDir, 'intereses.json');
  if (fs.existsSync(dataFile)) {
    fs.copyFileSync(dataFile, path.join(distDataDir, 'intereses.json'));
  }
}

console.log('Build complete: dist/index.html');
