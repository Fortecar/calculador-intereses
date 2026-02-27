const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const inputFile = path.join(rootDir, 'index.html');
const outputFile = path.join(distDir, 'index.html');

if (!fs.existsSync(inputFile)) {
  console.error('Missing index.html in project root.');
  process.exit(1);
}

fs.mkdirSync(distDir, { recursive: true });
fs.copyFileSync(inputFile, outputFile);

console.log('Build complete: dist/index.html');
