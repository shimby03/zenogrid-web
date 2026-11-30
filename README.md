# ZENOGRID 공식 홈페이지 — zenogrid.co.kr

- 정적 사이트: `index.html`, `style.css`, `js/main.js`, `assets/`
- 디자인: Figma `ZENOGRID_WEB` (PC 1440 · 54:11 / 모바일 390 · 70:6), 모션은 Figma Make `ZENOGRID_WEB_MAKE`에서 이식
- 스크롤: Lenis v1.3.29 (`js/lenis.min.js`)
- 폰트: Manrope, Noto Sans KR — `fonts/`에 자체 호스팅. 페이지에 쓰인 글자만 담은 서브셋이라,
  **문구를 새로 추가하면 서브셋을 다시 만들어야 함** (없는 글자는 시스템 글꼴로 표시됨).
  재생성: `pyftsubset <원본 TTF> --text-file=<페이지 글자 목록> --flavor=woff2 --layout-features='*' --no-hinting`
- 배포: GitHub Pages (`main` / root), 도메인 `CNAME` → zenogrid.co.kr
- 이전 사이트: `backup/old-site-2026-11-30` 브랜치에 보관
