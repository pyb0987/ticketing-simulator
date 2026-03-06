const fs = require('fs');
const path = require('path');

const distIndex = path.join(__dirname, '..', 'dist', 'index.html');

if (!fs.existsSync(distIndex)) {
  console.log('dist/index.html not found, skipping SEO injection');
  process.exit(0);
}

let html = fs.readFileSync(distIndex, 'utf-8');

const seoMeta = `
  <meta name="description" content="실전 티켓팅 연습 시뮬레이터 - 콘서트 예매 실전 감각을 키우세요" />
  <meta property="og:title" content="티켓팅 시뮬레이터" />
  <meta property="og:description" content="실전 티켓팅 연습 시뮬레이터 - 콘서트 예매 실전 감각을 키우세요" />
  <meta property="og:type" content="website" />
  <meta name="robots" content="index, follow" />
`;

html = html.replace('</head>', `${seoMeta}</head>`);
fs.writeFileSync(distIndex, html, 'utf-8');
console.log('SEO meta tags injected into dist/index.html');
