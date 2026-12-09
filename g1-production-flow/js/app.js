(() => {
  const status = document.querySelector('.copy-status');
  function copyWithSelection(text) {
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw new Error('Copy failed');
    } finally {
      field.remove();
      if (active) active.focus({preventScroll:true});
    }
  }
  document.querySelectorAll('.path-copy').forEach(button => {
    let reset;
    button.addEventListener('click', async () => {
      const path = button.querySelector('code').textContent;
      try {
        try {
          if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(path);
        } catch (_) {
          copyWithSelection(path);
        }
        clearTimeout(reset);
        document.querySelectorAll('.path-copy').forEach(other => {
          delete other.dataset.copied;
        });
        button.dataset.copied = 'true';
        status.textContent = '';
        reset = setTimeout(() => {
          delete button.dataset.copied;
        }, 2000);
      } catch (_) {
        status.textContent = 'コピーできませんでした。パスの文字を選択してコピーしてください。';
      }
    });
  });
})();
const storageGuide = document.getElementById('storage-guide');
document.querySelector('.storage-info').addEventListener('click', () => {
  storageGuide.showModal();
});
document.querySelector('.step-nav a[href="#adjust"]').addEventListener('click', () => {
  document.getElementById('adjust').open = true;
});
const updateDate = document.querySelector('.document-updated time');

async function showLatestUpdate() {
  const publishedHost = 'nooooozycloud-spec.github.io';
  if (!updateDate || location.hostname !== publishedHost) return;

  const commits = new URL('https://api.github.com/repos/nooooozycloud-spec/g1-template-production-flow/commits');
  commits.search = new URLSearchParams({ sha: 'main', path: 'g1-production-flow', per_page: '1' });

  try {
    const response = await fetch(commits);
    if (!response.ok) return;

    const [latest] = await response.json();
    const instant = new Date(latest?.commit?.committer?.date);
    if (!Number.isFinite(instant.getTime())) return;

    const formatter = new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, value]));
    updateDate.dateTime = [parts.year, parts.month, parts.day].join('-');
    updateDate.textContent = [parts.year, parts.month, parts.day].join('/');
  } catch {
    // Keep the update date recorded in the HTML when GitHub is unavailable.
  }
}

showLatestUpdate();