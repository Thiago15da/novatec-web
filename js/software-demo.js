(() => {
  const dialog = document.querySelector('#crm-workspace');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const frame = dialog.querySelector('iframe');
  let opener;
  let formOpen = false;
  dialog.hidden = false;

  document.querySelectorAll('[data-crm-open]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      if (!frame.hasAttribute('src')) frame.src = link.href;
      dialog.showModal();
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  function dismissForm() {
    frame.contentWindow.postMessage({ type: 'novatec-crm-dismiss-form' }, '*');
  }

  dialog.addEventListener('cancel', event => {
    if (!formOpen) return;
    event.preventDefault();
    dismissForm();
  });
  dialog.addEventListener('close', () => {
    if (formOpen) dismissForm();
    opener?.focus({ preventScroll: true });
  });

  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow) return;
    if (event.data?.type === 'novatec-crm-form-state') formOpen = event.data.open === true;
    if (event.data?.type === 'novatec-crm-close-form') dismissForm();
    if (event.data?.type === 'novatec-crm-close' && dialog.open) dialog.close();
  });
})();
