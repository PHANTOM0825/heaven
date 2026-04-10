const fs = require('fs');
const path = require('path');

const pkgPath = path.join(__dirname, 'node_modules', 'react-router-dom', 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
console.log('Version:', pkg.version);
console.log('Exports:', JSON.stringify(pkg.exports, null, 2));

// Check main entry
if (pkg.main) console.log('Main:', pkg.main);
if (pkg.module) console.log('Module:', pkg.module);

// Also check what react-router is
const rrPath = path.join(__dirname, 'node_modules', 'react-router', 'package.json');
if (fs.existsSync(rrPath)) {
  const rr = JSON.parse(fs.readFileSync(rrPath, 'utf8'));
  console.log('\nreact-router version:', rr.version);
}
