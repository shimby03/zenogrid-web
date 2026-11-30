/* ZENOGRID — 인터랙션/애니메이션 (Figma Make: ZENOGRID_WEB_MAKE 이식) */
(function () {
  'use strict';
  // (no-js 제거와 히어로 등장 트리거는 <head> 인라인 스크립트에서 처리)
  var mobile = window.matchMedia('(max-width: 720px)');
  // 터치 기기(휴대폰·태블릿): 네이티브 스크롤 사용, 스크롤 연동 블러 생략 (매 프레임 블러 재계산은 모바일에서 버벅임 원인)
  var touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  var lite = touch || window.matchMedia('(max-width: 900px)').matches;

  // 히어로 등장 애니메이션: 캐릭터 이미지가 디코딩된 뒤 시작 (로딩 중 애니메이션이 먼저 돌며 끊기는 현상 방지)
  (function () {
    var root = document.documentElement;
    var start = function () { window.requestAnimationFrame(function () { root.classList.add('page-ready'); }); };
    var imgs = Array.prototype.slice.call(document.querySelectorAll('.hero__char img'));
    var waits = imgs.map(function (img) {
      if (img.decode) return img.decode().catch(function () {});
      return new Promise(function (r) { if (img.complete) r(); else { img.addEventListener('load', r); img.addEventListener('error', r); } });
    });
    var done = false;
    var go = function () { if (!done) { done = true; start(); } };
    Promise.all(waits).then(go);
    setTimeout(go, 1800); // 느린 네트워크에서도 너무 오래 기다리지 않음
  })();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;

  // 내비게이션: 스크롤 시 컴팩트 상태
  var nav = document.getElementById('nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 스크롤 리빌
  var reveals = document.querySelectorAll('.reveal');
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // 섹션 단위 진입 트랜지션
  var sections = document.querySelectorAll('.section');
  if (hasIO) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-section-in');
        sectionObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  } else {
    sections.forEach(function (section) { section.classList.add('is-section-in'); });
  }

  // 현재 보고 있는 섹션에 맞춰 메뉴 활성화
  var links = document.querySelectorAll('.nav__links a');
  if (hasIO) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { so.observe(s); });
  }

  // 스크롤에 따라 히어로 캐릭터 페이드/블러 아웃, About 배경 페이드/선명해짐
  var hero = document.getElementById('main');
  var chars = document.querySelector('.hero__chars');
  var about = document.getElementById('company');
  var aboutBg = document.querySelector('.about__bg');
  var ticking = false;

  var update = function () {
    ticking = false;
    if (reduceMotion.matches) return;

    var vh = window.innerHeight;
    var fadeDistance = hero.offsetHeight * 0.72;
    var progress = Math.max(0, Math.min(1, (window.scrollY - 60) / fadeDistance));
    chars.style.opacity = (1 - progress).toFixed(3);
    if (!lite) chars.style.filter = progress > 0 ? 'blur(' + (progress * 20).toFixed(2) + 'px)' : '';

    var rect = about.getBoundingClientRect();
    var range = Math.min(vh * 0.45, Math.max(180, rect.height * 0.5));
    var vis = Math.max(0, Math.min(1, (vh - rect.top) / range, rect.bottom / range));
    aboutBg.style.setProperty('--about-bg-opacity', vis.toFixed(3));
    if (!lite) aboutBg.style.setProperty('--about-bg-blur', (14 - vis * 12.5).toFixed(2) + 'px');
  };
  var requestUpdate = function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();

  // 관성 스크롤 (Lenis)
  var lenis = null;
  if (!reduceMotion.matches && !touch && window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.86,
      touchMultiplier: 1.05,
      anchors: false
    });
    lenis.on('scroll', requestUpdate);
    var raf = function (time) { lenis.raf(time); window.requestAnimationFrame(raf); };
    window.requestAnimationFrame(raf);
  }

  // 모바일 메뉴 열기/닫기
  var toggle = document.querySelector('.nav__toggle');
  var setMenu = function (open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  mobile.addEventListener('change', function () { setMenu(false); });

  // 메뉴/로고/맨 위로 링크: 부드러운 이동
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      if (nav.classList.contains('is-open')) setMenu(false);
      if (link.parentElement.classList.contains('nav__links')) {
        links.forEach(function (item) { item.classList.toggle('is-active', item === link); });
      }
      // 스크롤 후 내비가 컴팩트(72px)해지므로 그 높이 기준으로 위치 계산
      var top = target.id === 'main' ? 0
        : Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - (mobile.matches ? 64 : 72)));
      if (lenis) {
        lenis.scrollTo(top, { duration: 1.15 });
      } else {
        window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
      window.history.replaceState(null, '', link.getAttribute('href'));
    });
  });
})();
