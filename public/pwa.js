(() => {
  const VERSION = 'v003';
  const installButton = document.getElementById('install-app');
  const updateButton = document.getElementById('check-app-update');
  const status = document.getElementById('app-shell-status');
  let installPrompt = null;
  let registration = null;
  const tell = message => { status.hidden = false; status.textContent = message; };

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    installPrompt = null;
    tell('App installed.');
  });
  installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    installButton.hidden = true;
    try { await prompt.prompt(); await prompt.userChoice; }
    catch { tell('Open your browser menu to install the app.'); }
  });
  if ('serviceWorker' in navigator) {
    registration = navigator.serviceWorker.register('./sw.js').catch(() => null);
  }
  updateButton.addEventListener('click', async () => {
    updateButton.disabled = true;
    tell('Checking for updates…');
    try {
      const response = await fetch('./version.json?check=' + Date.now(), {cache:'no-store'});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const latest = (await response.json()).version;
      if (!/^v[0-9]{3,}$/.test(latest)) throw new Error('Invalid version');
      const reg = registration ? await registration : null;
      if (reg) await reg.update();
      if (latest !== VERSION) {
        tell('New version available. Reopening…');
        location.reload();
      } else tell('Already current (' + VERSION + ').');
    } catch (error) { tell('Could not check for updates. Reconnect and try again.'); }
    finally { updateButton.disabled = false; }
  });
})();
