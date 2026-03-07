const fs = require('fs');
const path = require('path');

const distIndex = path.join(__dirname, '..', 'dist', 'index.html');

if (!fs.existsSync(distIndex)) {
  console.log('dist/index.html not found, skipping SEO injection');
  process.exit(0);
}

let html = fs.readFileSync(distIndex, 'utf-8');

const SITE_URL = 'https://ticketing-simulator-fawn.vercel.app';
const GA_ID = 'G-TLSQQNCZNF';
const TITLE = '티켓팅 시뮬레이터 | Ticketing Simulator';
const DESCRIPTION = '콘서트 티켓팅 실전 연습 시뮬레이터 - 예매 버튼 클릭, 캡차 입력, 좌석 선택까지 실전 감각을 키우세요. Practice concert ticket booking with realistic simulation.';
const THEME_COLOR = '#6B3FA0';

const seoMeta = `
  <meta charset="utf-8" />
  <title>${TITLE}</title>
  <meta name="description" content="${DESCRIPTION}" />
  <meta name="keywords" content="티켓팅, 시뮬레이터, 콘서트, 예매, 연습, ticketing, simulator, concert, booking, practice, interpark" />
  <meta name="author" content="Ticketing Simulator" />
  <meta name="theme-color" content="${THEME_COLOR}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${SITE_URL}" />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${TITLE}" />
  <meta property="og:description" content="${DESCRIPTION}" />
  <meta property="og:url" content="${SITE_URL}" />
  <meta property="og:site_name" content="티켓팅 시뮬레이터" />
  <meta property="og:locale" content="ko_KR" />
  <meta property="og:locale:alternate" content="en_US" />
  <meta property="og:locale:alternate" content="ja_JP" />
  <meta property="og:locale:alternate" content="es_ES" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${TITLE}" />
  <meta name="twitter:description" content="${DESCRIPTION}" />

  <!-- Mobile -->
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="티켓팅 시뮬레이터" />

  <!-- Structured Data -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "티켓팅 시뮬레이터",
    "alternateName": "Ticketing Simulator",
    "description": "${DESCRIPTION}",
    "url": "${SITE_URL}",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Web",
    "inLanguage": ["ko", "en", "ja", "es"],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "KRW"
    }
  }
  </script>

  <!-- Google Analytics -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>
`;

// Set lang attribute on html tag (replace existing lang if present)
html = html.replace(/<html\s+lang="[^"]*"/, '<html lang="ko"');
if (!html.includes('<html lang="ko"')) {
  html = html.replace('<html', '<html lang="ko"');
}

// Remove any existing duplicate meta tags to avoid conflicts
html = html.replace(/<meta name="description"[^>]*>/g, '');
html = html.replace(/<meta property="og:[^"]*"[^>]*>/g, '');
html = html.replace(/<title>[^<]*<\/title>/g, '');

// Inject SEO meta tags
html = html.replace('</head>', `${seoMeta}</head>`);

fs.writeFileSync(distIndex, html, 'utf-8');
console.log('SEO meta tags injected into dist/index.html');
