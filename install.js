/* BiteVoyage Market Finder: installer UX v2.3.6. Search engine unchanged. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const start = $('start'), button = $('install'), status = $('status'), manual = $('manual');
  const safe = $('install-safe') || document.querySelector('.safe');
  if (!start || !button || !status || !manual || !safe) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  let promptEvent = null, confirmed = standalone, pending = false, requesting = false;
  const date = new Date(Date.now() + 32400000).toISOString().slice(0, 10);
  const n = Number(date.slice(8)), d = n % 5 || 5;
  $('today').textContent = date + ' · ' + (n === 31 ? '31일 시장별 확인' : d + '·' + (d + 5) + '일장');
  const show = text => { status.textContent = text; };
  function past() { try { return localStorage.getItem('bv-market-installed') === '1'; } catch(e) { return false; } }
  function mark() { try { localStorage.setItem('bv-market-installed', '1'); } catch(e) {} }
  function update() {
    const installFirst = !!promptEvent && !confirmed && !pending && !requesting;
    start.classList.toggle('main', !installFirst);
    button.classList.toggle('main', installFirst);
    button.hidden = confirmed || requesting;
    button.textContent = installFirst ? '홈 화면에 오일장 추가' : '홈 화면 추가 방법';
    if (installFirst) {
      start.before(button, safe);
    } else {
      button.before(start);
      button.after(safe);
    }
  }
  if (ios) $('instructions').textContent = 'Safari 공유 버튼 → 홈 화면에 추가. 삭제하려면 홈 화면 아이콘을 길게 눌러 제거하세요.';
  else if (android) $('instructions').textContent = 'Chrome 메뉴(⋮) → 홈 화면에 추가 또는 앱 설치. 삭제하려면 아이콘을 길게 누르거나 앱 관리에서 제거하세요.';
  else $('instructions').textContent = 'Chrome 또는 Edge 주소창의 설치 아이콘이나 브라우저 메뉴를 이용하세요. 삭제는 앱 메뉴 또는 브라우저 앱 관리에서 가능합니다.';
  manual.open = false;
  if (standalone) {
    show('홈 화면에서 실행 중입니다.');
    // Preserve the original installed-app launch route, not the installer screen.
    if (!location.pathname.endsWith('/install.html')) {
      location.replace(start.href);
      return;
    }
  } else {
    show(past() ? '이전에 설치한 기록이 있습니다. 현재 설치 여부는 기기에서 확인해 주세요.' : '바로 검색하거나 홈 화면에 추가하는 방법을 확인할 수 있습니다.');
  }
  update();
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    if (confirmed || pending || requesting) return;
    promptEvent = e;
    show('이 브라우저에서 설치할 수 있습니다.');
    update();
  });
  button.addEventListener('click', async () => {
    if (confirmed || requesting) return;
    if (!promptEvent) { manual.open = true; manual.scrollIntoView({block:'nearest'}); return; }
    const p = promptEvent;
    promptEvent = null;
    requesting = true;
    show('설치 여부를 선택해 주세요.');
    update();
    try {
      await p.prompt();
      const result = await p.userChoice;
      if (!confirmed) {
        if (result.outcome === 'accepted') {
          pending = true;
          mark();
          show('설치 요청을 완료했습니다. 홈 화면에서 아이콘을 확인하세요.');
        } else {
          show('설치를 취소했습니다. 검색은 계속 이용할 수 있습니다.');
          manual.open = true;
        }
      }
    } catch(e) {
      if (!confirmed) { show('자동 설치창을 표시할 수 없습니다. 아래 설치 방법을 이용하세요.'); manual.open = true; }
    } finally { requesting = false; update(); }
  });
  window.addEventListener('appinstalled', () => {
    mark();
    confirmed = true;
    pending = false;
    promptEvent = null;
    manual.open = false;
    show('설치 완료. 홈 화면에서 아이콘을 확인하세요.');
    update();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
