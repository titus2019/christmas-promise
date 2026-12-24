import fs from 'node:fs';
import vm from 'node:vm';
const file = process.argv[2];
if (!file) throw new Error('Usage: node check-inline-js.mjs <html-file>');
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('No inline JavaScript found in ' + file);
for (let i = 0; i < scripts.length; i++) new vm.Script(scripts[i][1], { filename: file + '#script-' + (i + 1) });
const required = [
  ['single showVerse function', (html.match(/function showVerse\\(/g) || []).length === 1],
  ['single pick function', (html.match(/async function pick\\(/g) || []).length === 1],
  ['single mode-change listener', (html.match(/data-mode[^\\n]*addEventListener/g) || []).length === 1],
  ['contextual study variation', html.includes('const getStudyBase=getStudy') && html.includes('Math.random()')],
  ['ready-card copy', html.includes('经文已准备好')],
  ['centered resource alert', /\\.resource-alert\\{[^}]*position:fixed[^}]*top:50%[^}]*left:50%/.test(html)],
  ['story disclaimer', html.includes('这是一段情境创作，不是圣经人物或真实见证。')]
];
const failures = required.filter(([, ok]) => !ok).map(([name]) => name);
if (failures.length) throw new Error('App regression checks failed: ' + failures.join(', '));
console.log('Inline JavaScript syntax and app regression checks passed (' + scripts.length + ' script block(s), ' + required.length + ' assertions).');
