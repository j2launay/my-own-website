import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import {
  aggregateKeys,
  buildAnalyticsKey,
  detectDevice,
  extractReferrerDomain,
  parseAnalyticsKey
} from '../netlify/functions/_shared/analytics-codec.ts';
import { computeHIndex, enrichPublications } from '../netlify/functions/publications.mts';
import { verifyBearerToken } from '../netlify/functions/stats.mts';

const root = process.cwd();

function checkJsSyntax() {
  const jsFiles = [
    'website.js',
    'js/i18n.js',
    'js/publications.js',
    'js/demo.js',
    'js/blog.js',
    'js/analytics.js'
  ];
  for (const rel of jsFiles) {
    execFileSync(process.execPath, ['--check', path.join(root, rel)], { stdio: 'pipe' });
  }
  console.log(`PASS: Syntax check passed for ${jsFiles.length} JS files`);
}

function checkFilesAndAssets() {
  assert.equal(
    fs.existsSync(path.join(root, 'netlify/functions/publications.js')),
    false,
    'Old netlify/functions/publications.js must be removed so publications.mts is not shadowed'
  );

  const pubs = JSON.parse(fs.readFileSync(path.join(root, 'data/publications.json'), 'utf8'));
  assert.equal(pubs.length, 16, 'Expected 16 curated publications');
  const mdpi2026 = pubs.find((p) => p.id === 'clinical-doc-2026');
  assert.ok(mdpi2026 && mdpi2026.openalexId === 'W7167918475', 'Expected clinical-doc-2026 with OpenAlex ID W7167918475');
  for (const p of pubs) {
    assert.ok(p.id && p.title && p.bibtex && p.abstract, `Publication ${p.id} missing fields`);
    if (p.image) {
      assert.ok(fs.existsSync(path.join(root, p.image)), `Missing publication image: ${p.image}`);
    }
  }

  const posts = JSON.parse(fs.readFileSync(path.join(root, 'data/posts.json'), 'utf8'));
  assert.equal(posts.length, 3, 'Expected 3 blog posts');
  for (const post of posts) {
    assert.ok(fs.existsSync(path.join(root, post.file)), `Missing markdown file: ${post.file}`);
    assert.ok(post.title?.en && post.title?.fr && post.title?.es, `Post ${post.slug} missing translations`);
  }

  const jev = JSON.parse(fs.readFileSync(path.join(root, 'data/jev-examples.json'), 'utf8'));
  assert.ok(Array.isArray(jev.models) && jev.models.length >= 3, 'Expected Jev models');
  assert.ok(Array.isArray(jev.examples) && jev.examples.length >= 12, 'Expected Jev examples');
  assert.ok(fs.existsSync(path.join(root, 'images/system1_xai.png')), 'Missing images/system1_xai.png');

  const css = fs.readFileSync(path.join(root, 'css/website.css'), 'utf8');
  const opens = (css.match(/\{/g) || []).length;
  const closes = (css.match(/\}/g) || []).length;
  assert.equal(opens, closes, `Unbalanced braces in css/website.css: ${opens} vs ${closes}`);

  for (const rel of ['index.html', 'website.js', 'netlify/functions/publications.mts']) {
    const txt = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.equal(txt.includes('juliendelaunay35000'), false, `Old email still present in ${rel}`);
  }
  console.log('PASS: Data JSON schemas, images, CSS braces, and markdown files verified');
}

function checkAnalyticsCodecAndAuth() {
  assert.deepEqual(verifyBearerToken(null, undefined), {
    ok: false,
    status: 503,
    error: 'STATS_SECRET is not configured in Netlify environment variables.'
  });
  assert.equal(verifyBearerToken(null, 'super-secret').status, 401);
  assert.equal(verifyBearerToken('Bearer wrong', 'super-secret').status, 401);
  assert.equal(verifyBearerToken('Bearer super-secret', 'super-secret').status, 200);

  assert.equal(extractReferrerDomain('https://scholar.google.com/citations?user=123'), 'scholar.google.com');
  assert.equal(extractReferrerDomain('https://julien-delaunay.netlify.app/publications.html'), 'direct');
  assert.equal(detectDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 390), 'mobile');
  assert.equal(detectDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1440), 'desktop');

  const k1 = buildAnalyticsKey({
    date: '2026-12-18',
    tsMs: 1700000000001,
    rand: 'a1b2c3',
    event: 'pageview',
    country: 'ES',
    city: 'Barcelona~Test',
    path: '/demo.html',
    referrer: 'linkedin.com',
    device: 'desktop',
    visitorHash: 'deadbeef',
    label: 'en'
  });
  assert.ok(k1.length < 300, 'Analytics key too long');
  const parsed = parseAnalyticsKey(k1);
  assert.equal(parsed.country, 'ES');
  assert.equal(parsed.city, 'Barcelona~Test');
  assert.equal(parsed.path, '/demo.html');
  assert.equal(parsed.referrer, 'linkedin.com');

  const k2 = buildAnalyticsKey({
    date: '2026-12-18',
    tsMs: 1700000000002,
    rand: 'd4e5f6',
    event: 'cv_download',
    country: 'FR',
    city: 'Rennes',
    path: '/index.html',
    referrer: 'direct',
    device: 'mobile',
    visitorHash: 'cafebabe',
    label: 'Academic_CV.pdf'
  });

  const agg = aggregateKeys([k1, k2], ['2026-12-17', '2026-12-18']);
  assert.equal(agg.summary.totalPageviews, 1);
  assert.equal(agg.summary.uniqueVisitors, 1);
  assert.equal(agg.summary.cvDownloads, 1);
  assert.equal(agg.countries[0].code, 'ES');
  assert.equal(agg.referrers[0].domain, 'linkedin.com');
  console.log('PASS: Analytics codec, aggregation, and auth verified');
}

async function checkOpenAlexEnrichment() {
  assert.equal(computeHIndex([10, 8, 5, 4, 3]), 4);
  assert.equal(computeHIndex([25, 8, 5, 3, 3]), 3);

  const result = await enrichPublications();
  assert.equal(result.metrics.totalPapers, 16);
  assert.ok(result.metrics.totalCitations >= 200, `Unexpected citation count: ${result.metrics.totalCitations}`);
  assert.ok(result.metrics.hIndex >= 7, `Unexpected h-index: ${result.metrics.hIndex}`);
  console.log(
    `PASS: Publications enrichment verified (${result.metrics.source}, papers=${result.metrics.totalPapers}, citations=${result.metrics.totalCitations}, hIndex=${result.metrics.hIndex})`
  );
}

async function checkLocalHttpRoutes() {
  const mime = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.md': 'text/markdown',
    '.png': 'image/png',
    '.jpeg': 'image/jpeg',
    '.pdf': 'application/pdf'
  };

  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const filePath = path.join(root, decodeURIComponent(rel));
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const routes = [
      '/',
      '/index.html',
      '/publications.html',
      '/demo.html',
      '/blog.html',
      '/stats.html',
      '/404.html',
      '/css/website.css',
      '/js/i18n.js',
      '/js/publications.js',
      '/js/demo.js',
      '/js/blog.js',
      '/js/analytics.js',
      '/website.js',
      '/data/publications.json',
      '/data/posts.json',
      '/data/jev-examples.json',
      '/posts/system1-decision-models-xai.md',
      '/posts/apart-sprints-2026-ai-safety.md',
      '/posts/clinical-llms-fhir-xai.md',
      '/images/system1_xai.png'
    ];
    for (const r of routes) {
      const resp = await fetch(`http://127.0.0.1:${port}${r}`);
      assert.equal(resp.status, 200, `Expected 200 for ${r}, got ${resp.status}`);
    }
    console.log(`PASS: All ${routes.length} static HTTP routes returned 200`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  checkJsSyntax();
  checkFilesAndAssets();
  checkAnalyticsCodecAndAuth();
  await checkOpenAlexEnrichment();
  await checkLocalHttpRoutes();
  console.log('ALL CHECKS PASSED');
}

main().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
