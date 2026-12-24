import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2] || 'public';
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'books.json'), 'utf8'));
if (!Array.isArray(manifest) || manifest.length !== 66) throw new Error(`Expected 66 books; got ${manifest?.length}`);
const codes = new Set(); let total = 0;
for (const book of manifest) {
  if (!book || typeof book.book_code !== 'string' || typeof book.book !== 'string' || !Number.isInteger(Number(book.verses)) || Number(book.verses) < 1 || codes.has(book.book_code)) throw new Error('Invalid or duplicate book manifest entry');
  codes.add(book.book_code);
  const file = path.join(root, 'data', 'books', `${book.book_code}.jsonl`);
  const raw = fs.readFileSync(file, 'utf8');
  const rows = raw.split(/\r?\n/).filter(Boolean).map((line, i) => { try { return JSON.parse(line); } catch { throw new Error(`${book.book_code}.jsonl line ${i+1} is invalid JSON`); } });
  if (rows.length !== Number(book.verses)) throw new Error(`${book.book_code}: manifest ${book.verses}, file ${rows.length}`);
  const seen = new Set();
  for (const row of rows) {
    if (row.book_code !== book.book_code || row.book !== book.book || !Number.isInteger(row.chapter) || !Number.isInteger(row.verse) || typeof row.text !== 'string' || !row.text.trim()) throw new Error(`${book.book_code}: invalid verse row`);
    const key = `${row.chapter}:${row.verse}`;
    if (seen.has(key)) throw new Error(`${book.book_code}: duplicate ${key}`);
    seen.add(key);
  }
  total += rows.length;
}
if (total !== 31103) throw new Error(`Expected 31,103 verses; got ${total}`);
console.log(`Validated ${manifest.length} books and ${total.toLocaleString('en-US')} verses.`);
