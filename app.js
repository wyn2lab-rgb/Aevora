const chatWindow = document.getElementById('chatWindow');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const dialog = document.getElementById('panelDialog');
const panelTitle = document.getElementById('panelTitle');
const panelBody = document.getElementById('panelBody');

function addMessage(text, who) {
  const item = document.createElement('div');
  item.className = `message ${who}`;
  const label = document.createElement('div');
  label.className = 'message-label';
  label.textContent = who === 'user' ? 'YOU' : 'AEVORA';
  const body = document.createElement('p');
  body.textContent = text;
  item.append(label, body);
  chatWindow.appendChild(item);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

const memoryKey = 'aevora-history-v02';
let history = [];
try { const saved = JSON.parse(localStorage.getItem(memoryKey) || '[]'); if (Array.isArray(saved)) history = saved.filter(m => ['user','assistant'].includes(m.role) && typeof m.content === 'string').slice(-100); } catch {}
for (const m of history) addMessage(m.content, m.role);
function remember(role, content) {
  history.push({role, content}); history = history.slice(-100);
  try { localStorage.setItem(memoryKey, JSON.stringify(history)); } catch { document.getElementById('statusDescription').textContent = 'Local storage unavailable; history may be lost.'; }
}
let endpoint = '', token = '', busy = false;
chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text || busy) return;
  addMessage(text, 'user');
  messageInput.value = '';
  remember('user', text);
  if (!endpoint || !token) { addMessage('AI is not connected. Your message was saved locally. Configure the connection in Settings.', 'assistant'); return; }
  busy = true;
  document.getElementById('statusText').textContent = 'Thinking';
  try {
    const res = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer '+token}, body:JSON.stringify({messages:history.slice(-20)}), signal:AbortSignal.timeout(45000)});
    if (!res.ok) throw new Error('Connection failed');
    const data = await res.json();
    if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Invalid reply');
    addMessage(data.reply,'assistant'); remember('assistant',data.reply);
  } catch { addMessage('AI connection failed. Check Settings and try again.', 'assistant'); }
  finally { busy = false; document.getElementById('statusText').textContent = 'Ready'; }
});

const panelDescriptions = {
  Home: 'Your Aevora home workspace.',
  Research: 'Research expeditions, source notes, findings and open questions will be organised here.',
  Memory: 'Aevora’s portable long-term memory and knowledge library will be developed here. This prototype does not yet sync to Google Drive.',
  Projects: 'Ongoing projects, milestones, tasks and development decisions will appear here.',
  Settings: 'Identity instructions, privacy controls, model connections and notification preferences will be configured here.'
};

function openPanel(name) {
  if (name === 'Home') return;
  panelTitle.textContent = name;
  panelBody.textContent = panelDescriptions[name] || 'This workspace is planned for a future development step.';
  if (name === 'Settings') {
    const connect = document.createElement('button'); connect.textContent = 'Configure AI connection';
    connect.onclick = () => {
      const url = prompt('HTTPS backend URL', endpoint);
      if (!url) return;
      try { const u = new URL(url); if (u.protocol !== 'https:' || u.username || u.password) throw Error(); endpoint = u.href; } catch { alert('Enter a valid HTTPS URL'); return; }
      token = prompt('Private backend access token (not your AI provider key)') || '';
      document.getElementById('statusText').textContent = token ? 'Configured (untested)' : 'Offline';
      dialog.close();
    };
    panelBody.append(document.createElement('br'),connect);
  }
  if (name === 'Memory') {
    const clear = document.createElement('button'); clear.textContent = 'Clear local conversation';
    clear.onclick = () => { if (busy) return; if (confirm('Clear saved conversation on this device?')) { localStorage.removeItem(memoryKey); history=[]; chatWindow.replaceChildren(); dialog.close(); } };
    panelBody.append(document.createElement('br'),clear);
  }
  dialog.showModal();
}
document.querySelectorAll('[data-panel]').forEach(button => {
  button.addEventListener('click', () => {
    const name = button.dataset.panel;
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.panel === name));
    openPanel(name);
  });
});
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());

let installPrompt;
const installButton = document.getElementById('installButton');
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(err => console.error('Service worker registration failed:', err));
  });
}
