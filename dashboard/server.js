import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.resolve(__dirname, '../output');

const app = express();
const PORT = 3001;

// ── CORS for Vite dev server ──────────────────────────────────────────────
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

// ── Static: serve the entire output/ directory ────────────────────────────
app.use('/output', express.static(OUTPUT_DIR));

// ── GET /api/weeks ─────────────────────────────────────────────────────────
// Returns list of week names that have a CSV file, e.g. ["week-1","week-2"]
app.get('/api/weeks', (req, res) => {
  try {
    const dirs = fs.readdirSync(OUTPUT_DIR, { withFileTypes: true })
      .filter(d => d.isDirectory() && /^week-\d+$/.test(d.name))
      .map(d => d.name)
      .filter(name => {
        const csv = path.join(OUTPUT_DIR, name, `${name}-content.csv`);
        return fs.existsSync(csv);
      })
      .sort((a, b) => {
        const na = parseInt(a.split('-')[1]);
        const nb = parseInt(b.split('-')[1]);
        return na - nb;
      });
    res.json(dirs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/weeks/:week ───────────────────────────────────────────────────
// Returns parsed CSV as JSON array
app.get('/api/weeks/:week', (req, res) => {
  const csvPath = path.join(OUTPUT_DIR, req.params.week, `${req.params.week}-content.csv`);
  if (!fs.existsSync(csvPath)) {
    return res.status(404).json({ error: 'CSV not found' });
  }
  const raw = fs.readFileSync(csvPath, 'utf-8');
  // Parse manually (avoid needing extra server-side dep)
  const lines = raw.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    // Handle commas inside quoted fields
    const cols = [];
    let cur = '';
    let inQ = false;
    for (const ch of line) {
      if (ch === '"') inQ = !inQ;
      else if (ch === ',' && !inQ) { cols.push(cur); cur = ''; }
      else cur += ch;
    }
    cols.push(cur);
    const row = Object.fromEntries(headers.map((h, i) => [h, (cols[i] || '').trim()]));

    // ── Normalize type aliases → canonical keys expected by the frontend ──
    // This is a safety net so badly-written CSVs still display correctly.
    const TYPE_ALIASES = {
      // cookbook
      'cookbooks': 'cookbook', 'notebook': 'cookbook', 'notebooks': 'cookbook', 'ipynb': 'cookbook',
      // tweet
      'tweets': 'tweet', 'twitter': 'tweet', 'thread': 'tweet', 'tweet thread': 'tweet',
      // linkedin
      'linkedin post': 'linkedin', 'linkedin-post': 'linkedin', 'linked in': 'linkedin',
      // blog_technical
      'tech blog': 'blog_technical', 'technical blog': 'blog_technical', 'technical': 'blog_technical',
      'blog': 'blog_technical', 'tech_blog': 'blog_technical',
      // blog_coding
      'coding blog': 'blog_coding', 'tutorial': 'blog_coding', 'dev blog': 'blog_coding',
      'coding_blog': 'blog_coding', 'blog_dev': 'blog_coding',
      // snippet
      'snippets': 'snippet', 'code snippet': 'snippet', 'code_snippet': 'snippet', 'code': 'snippet',
      // guide
      'guides': 'guide', 'programming guide': 'guide', 'integration guide': 'guide',
    };
    if (row.type && TYPE_ALIASES[row.type.toLowerCase()]) {
      row.type = TYPE_ALIASES[row.type.toLowerCase()];
    }

    return row;
  });
  res.json(rows);
});

// ── GET /api/snippet-code/:week/:file ─────────────────────────────────────
// Reads the HTML snippet file and extracts raw code from the <textarea>
app.get('/api/snippet-code/:week/:file', (req, res) => {
  const htmlPath = path.join(OUTPUT_DIR, req.params.week, 'snippets', req.params.file);
  if (!fs.existsSync(htmlPath)) {
    return res.status(404).json({ error: 'HTML file not found' });
  }
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const match = html.match(/<textarea[^>]*id="editorTextarea"[^>]*>([\s\S]*?)<\/textarea>/);
  const code = match
    ? match[1]
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim()
    : '';
  // Extract filename from title bar
  const fnMatch = html.match(/id="filename"[^>]*>([^<]+)<\/span>/);
  const filename = fnMatch ? fnMatch[1].trim() : req.params.file.replace('.html', '.py');
  res.json({ code, filename });
});

// ── GET /api/file-content ─────────────────────────────────────────────────
// Reads a markdown or notebook file and returns its content
// Query: ?path=output/week-1/blogs/technical/1-fallbacks-blog.md
app.get('/api/file-content', (req, res) => {
  const relPath = req.query.path;
  if (!relPath) return res.status(400).json({ error: 'Missing path query param' });

  // Security: only allow reading from output/ directory
  const absPath = path.resolve(__dirname, '..', relPath);
  if (!absPath.startsWith(path.resolve(__dirname, '..'))) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (!fs.existsSync(absPath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  const ext = path.extname(absPath).toLowerCase();
  const raw = fs.readFileSync(absPath, 'utf-8');

  if (ext === '.ipynb') {
    // Parse notebook and extract cells
    try {
      const nb = JSON.parse(raw);
      const cells = (nb.cells || []).map(cell => ({
        type: cell.cell_type,
        source: Array.isArray(cell.source) ? cell.source.join('') : (cell.source || ''),
        outputs: (cell.outputs || []).map(o => ({
          type: o.output_type,
          text: Array.isArray(o.text) ? o.text.join('') : (o.text || ''),
        })),
      }));
      return res.json({ fileType: 'notebook', cells, name: path.basename(absPath) });
    } catch {
      return res.status(500).json({ error: 'Could not parse notebook' });
    }
  }

  // Default: return raw markdown text
  return res.json({ fileType: 'markdown', content: raw, name: path.basename(absPath) });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Portkey Dashboard API running at http://localhost:${PORT}`);
  console.log(`   Serving output from: ${OUTPUT_DIR}\n`);
});
