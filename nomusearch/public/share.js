// 공유 버튼: 링크 복사 + Web Share API(카카오톡 등 앱 공유 시트)
// 이벤트 위임이라 검색 결과처럼 동적으로 그려지는 버튼에도 동작한다.
(function () {
  function shareUrl(btn) {
    return btn.dataset.shareUrl || location.href;
  }
  const MSG = {
    ja: ['リンクをコピーしました', 'リンクをコピーしてください。'],
    en: ['Link copied', 'Copy this link:'],
    vi: ['Đã sao chép liên kết', 'Sao chép liên kết này:'],
    zh: ['链接已复制', '复制此链接：'],
    th: ['คัดลอกลิงก์แล้ว', 'คัดลอกลิงก์นี้:'],
    id: ['Tautan disalin', 'Salin tautan ini:'],
    uz: ['Havola nusxalandi', 'Ushbu havolani nusxalang:'],
    ne: ['लिङ्क कपी भयो', 'यो लिङ्क कपी गर्नुहोस्:'],
    km: ['បានចម្លងតំណហើយ', 'ចម្លងតំណនេះ៖'],
    ko: ['링크가 복사됐습니다', '아래 링크를 복사해 주세요.'],
  };
  const msg = i => (MSG[document.documentElement.lang] || MSG.ko)[i];
  function flash(btn, msg) {
    const orig = btn.textContent;
    btn.textContent = msg;
    btn.disabled = true;
    setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 1800);
  }
  async function copyLink(btn) {
    const url = shareUrl(btn);
    try {
      await navigator.clipboard.writeText(url);
      flash(btn, msg(0));
    } catch {
      // 클립보드 API가 막힌 환경(비보안 컨텍스트 등) 폴백
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        flash(btn, msg(0));
      } catch {
        prompt(msg(1), url);
      }
      ta.remove();
    }
  }
  document.addEventListener('click', async e => {
    const copyBtn = e.target.closest('[data-share-copy]');
    if (copyBtn) { copyLink(copyBtn); return; }
    const nativeBtn = e.target.closest('[data-share-native]');
    if (!nativeBtn) return;
    const data = {
      title: nativeBtn.dataset.shareTitle || document.title,
      text: nativeBtn.dataset.shareText || '',
      url: shareUrl(nativeBtn),
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* 사용자가 공유 시트를 닫은 경우 */ }
    } else {
      copyLink(nativeBtn);
    }
  });
})();
