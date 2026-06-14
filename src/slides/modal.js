export function init() {
  /* ── Modal ── */
  const overlay   = document.getElementById('modalOverlay');
  const sheet     = document.getElementById('modalSheet');
  const formWrap  = document.getElementById('modalFormWrap');
  const success   = document.getElementById('modalSuccess');

  function openModal() {
    overlay.classList.add('is-open');
    sheet.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('f-name').focus(), 420);
  }
  function closeModal() {
    overlay.classList.remove('is-open');
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function handleOverlayClick(e) {
    if (e.target === overlay) closeModal();
  }
  function handleSubmit(e) {
    e.preventDefault();
    const name  = document.getElementById('f-name').value.trim();
    const email = document.getElementById('f-email').value.trim();
    const city  = document.getElementById('f-city').value.trim();
    if (!name || !email || !city) return;

    // POST to GHL webhook
    fetch('https://services.highintelligence.ai/webhook/deckmaster-leads-gta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, city }),
    }).catch(() => {}); // fire-and-forget; don't block UX on failure

    formWrap.classList.add('is-hidden');
    success.classList.add('is-visible');
    setTimeout(closeModal, 3500);
  }

  window.openModal = openModal;
  window.closeModal = closeModal;
  window.handleOverlayClick = handleOverlayClick;
  window.handleSubmit = handleSubmit;

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}
