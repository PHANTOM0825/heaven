const fs = require('fs');
const path = require('path');

const deps = ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'lucide-react', 'recharts', 'd3'];

deps.forEach(dep => {
  const pkgPath = path.join(__dirname, 'node_modules', dep, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    console.log(dep + ': ' + pkg.version);
  } else {
    console.log(dep + ': NOT INSTALLED');
  }
});
