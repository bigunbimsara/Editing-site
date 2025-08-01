import { toggleTheme, initTheme, showToast } from './utils.js';
import { initEditor } from './editor.js';
import { initAI } from './ai.js';
import { initImageEditor } from './image-editor.js';
import { initVideoEditor } from './video-editor.js';

// DOM Elements
const themeToggle = document.querySelector('.theme-toggle');
const exportBtn = document.getElementById('export-btn');
const shareBtn = document.getElementById('share-btn');
const exportModal = document.getElementById('export-modal');
const shareModal = document.getElementById('share-modal');
const exportOptions = document.querySelectorAll('.export-option');
const shareLink = document.getElementById('share-link');
const copyLinkBtn = document.getElementById('copy-link-btn');
const sidebarToggle = document.querySelector('.sidebar-toggle');
const sidebar = document.querySelector('.sidebar');

// Initialize the application
export function initApp() {
  // Initialize theme
  initTheme();
  
  // Initialize modules
  initEditor();
  initAI();
  initImageEditor();
  initVideoEditor();
  
  // Setup event listeners
  setupEventListeners();
}

function setupEventListeners() {
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
  
  // Export button
  exportBtn.addEventListener('click', () => {
    exportModal.classList.remove('hidden');
  });
  
  // Share button
  shareBtn.addEventListener('click', () => {
    shareModal.classList.remove('hidden');
    shareLink.value = `${window.location.origin}?project=${currentProject.id}`;
  });
  
  // Export options
  exportOptions.forEach(option => {
    option.addEventListener('click', () => {
      const format = option.dataset.format;
      exportContent(format);
      exportModal.classList.add('hidden');
    });
  });
  
  // Copy link button
  copyLinkBtn.addEventListener('click', () => {
    copyToClipboard(shareLink.value)
      .then(() => showToast('Link copied to clipboard', 'success'))
      .catch(() => showToast('Failed to copy link', 'error'));
  });
  
  // Modal close buttons
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.modal').classList.add('hidden');
    });
  });
  
  // Close modals when clicking outside
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  });
  
  // Sidebar toggle for mobile
  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('show');
  });
}

function exportContent(format) {
  switch (format) {
    case 'txt':
      exportAsText();
      break;
    case 'srt':
      exportAsSRT();
      break;
    case 'png':
      exportAsPNG();
      break;
    case 'mp4':
      exportAsMP4();
      break;
    default:
      showToast('Unsupported export format', 'error');
  }
}

function exportAsText() {
  const text = document.getElementById('editor-text').innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nexus-editor-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Exported as text file', 'success');
}

function exportAsSRT() {
  // In a real app, this would export subtitles
  const srtContent = `1\n00:00:00,000 --> 00:00:05,000\n${document.getElementById('editor-text').innerText}`;
  const blob = new Blob([srtContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nexus-editor-${new Date().toISOString().slice(0, 10)}.srt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Exported as SRT file', 'success');
}

function exportAsPNG() {
  const canvas = document.getElementById('image-canvas');
  if (!canvas || canvas.classList.contains('hidden')) {
    showToast('No image to export', 'error');
    return;
  }
  
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `nexus-editor-${new Date().toISOString().slice(0, 10)}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  showToast('Exported as PNG image', 'success');
}

function exportAsMP4() {
  // In a real app, this would use FFmpeg.js to export the video
  showToast('Video export requires FFmpeg.js integration', 'info');
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);