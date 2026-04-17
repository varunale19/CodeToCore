const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.css')) {
      results.push(file);
    }
  });
  return results;
}

const cssFiles = walk('c:/Users/Ale Bhuvan/OneDrive/Desktop/rtrp-8/frontend/src');

cssFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;

  content = content.replace(/font-family:\s*([^;]+);?/g, (match, p1) => {
    // Skip if already has NumbersOnly
    if (p1.includes('NumbersOnly')) return match;
    // Skip variables like var(--font-family)
    if (p1.includes('var(')) return match;
    
    modified = true;
    return `font-family: "NumbersOnly", ${p1};`;
  });

  if (modified) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated: ' + file);
  }
});
console.log('Done!');
