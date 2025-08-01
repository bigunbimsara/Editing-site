import { showToast } from './utils.js';

// Mock AI functions - in a real app, these would call an actual API
const aiFunctions = {
  grammar: (text) => {
    // This would call a real API in production
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("Here's the corrected version of your text with improved grammar and punctuation.");
      }, 1000);
    });
  },
  
  translate: (text) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("This is the translated version of your text in the selected language.");
      }, 1500);
    });
  },
  
  summarize: (text) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("This is a concise summary of the key points from your text.");
      }, 1200);
    });
  },
  
  expand: (text) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("This is an expanded version of your text with more details and explanations.");
      }, 1300);
    });
  }
};

// DOM Elements
const aiModal = document.getElementById('ai-modal');
const aiAssistBtn = document.getElementById('ai-assist-btn');
const aiOptions = document.querySelectorAll('.ai-option');
const aiResult = document.getElementById('ai-result');
const aiResultContent = document.getElementById('ai-result-content');
const aiReplaceBtn = document.getElementById('ai-replace-btn');
const aiInsertBtn = document.getElementById('ai-insert-btn');
const modalClose = document.querySelector('.modal-close');

// Initialize AI functionality
export function initAI() {
  setupEventListeners();
}

function setupEventListeners() {
  // Open AI modal
  aiAssistBtn.addEventListener('click', () => {
    aiModal.classList.remove('hidden');
    aiResult.classList.add('hidden');
  });

  // Close modal
  modalClose.addEventListener('click', () => {
    aiModal.classList.add('hidden');
  });

  // AI option selection
  aiOptions.forEach(option => {
    option.addEventListener('click', async () => {
      const action = option.dataset.action;
      const text = document.getElementById('editor-text').innerText;
      
      if (!text.trim()) {
        showToast('Please add some text to use AI features', 'error');
        return;
      }
      
      option.disabled = true;
      option.innerHTML = `<div class="spinner"></div><span>Processing...</span>`;
      
      try {
        const result = await aiFunctions[action](text);
        aiResultContent.innerHTML = result;
        aiResult.classList.remove('hidden');
        
        // Store the action for later use
        aiResultContent.dataset.action = action;
      } catch (error) {
        showToast('AI service is currently unavailable', 'error');
        console.error('AI error:', error);
      } finally {
        option.disabled = false;
        option.innerHTML = `
          <svg class="icon" width="24" height="24" viewBox="0 0 24 24">
            <use href="assets/icons/${getIconForAction(action)}.svg#icon"></use>
          </svg>
          <span>${option.textContent}</span>
        `;
      }
    });
  });

  // Apply AI results
  aiReplaceBtn.addEventListener('click', () => {
    document.getElementById('editor-text').innerHTML = aiResultContent.innerHTML;
    aiModal.classList.add('hidden');
    showToast('Content replaced with AI result', 'success');
  });

  aiInsertBtn.addEventListener('click', () => {
    const selection = window.getSelection();
    if (selection.rangeCount) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const div = document.createElement('div');
      div.innerHTML = aiResultContent.innerHTML;
      range.insertNode(div);
    } else {
      document.getElementById('editor-text').innerHTML += aiResultContent.innerHTML;
    }
    showToast('AI result inserted', 'success');
  });
}

function getIconForAction(action) {
  const icons = {
    grammar: 'check-circle',
    translate: 'languages',
    summarize: 'compress',
    expand: 'expand'
  };
  return icons[action] || 'sparkles';
}

// Initialize AI when the DOM is loaded
document.addEventListener('DOMContentLoaded', initAI);