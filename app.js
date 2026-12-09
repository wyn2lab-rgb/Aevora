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

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  messageInput.value = '';
  addMessage('I have received your message in this local prototype. The AI service connection is a later development step.', 'assistant');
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
