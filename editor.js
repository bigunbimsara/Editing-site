import { showToast, formatDate, generateId } from './utils.js';

// Editor state
let currentProject = {
  id: generateId(),
  name: 'Untitled Project',
  type: 'text',
  content: '',
  lastModified: new Date(),
  thumbnail: 'text'
};

let projects = [];
let activeTool = 'text';

// DOM Elements
const editorText = document.getElementById('editor-text');
const editorImage = document.getElementById('editor-image');
const editorVideo = document.getElementById('editor-video');
const imageDropzone = document.getElementById('image-dropzone');
const videoDropzone = document.getElementById('video-dropzone');
const imageUpload = document.getElementById('image-upload');
const videoUpload = document.getElementById('video-upload');
const imageCanvas = document.getElementById('image-canvas');
const videoPlayer = document.getElementById('video-player');
const videoTimeline = document.getElementById('video-timeline');
const toolSwitcher = document.querySelector('.tool-switcher');
const toolBtns = document.querySelectorAll('.tool-btn');
const textToolbar = document.getElementById('text-toolbar');
const imageToolbar = document.getElementById('image-toolbar');
const videoToolbar = document.getElementById('video-toolbar');
const fontFamily = document.getElementById('font-family');
const fontSize = document.getElementById('font-size');
const saveProjectBtn = document.getElementById('save-project-btn');
const newProjectBtn = document.getElementById('new-project-btn');
const projectList = document.querySelector('.project-list');

// Initialize the editor
export function initEditor() {
  loadProjects();
  setupEventListeners();
  updateUI();
}

function setupEventListeners() {
  // Tool switching
  toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeTool = btn.dataset.tool;
      updateUI();
      currentProject.type = activeTool;
      saveCurrentState();
    });
  });

  // Text editor commands
  document.querySelectorAll('[data-command]').forEach(btn => {
    btn.addEventListener('click', () => {
      const command = btn.dataset.command;
      document.execCommand(command, false, null);
      editorText.focus();
    });
  });

  // Font family and size changes
  fontFamily.addEventListener('change', () => {
    document.execCommand('fontName', false, fontFamily.value);
    editorText.focus();
  });

  fontSize.addEventListener('change', () => {
    document.execCommand('fontSize', false, fontSize.value);
    editorText.focus();
  });

  // Image upload
  imageDropzone.addEventListener('click', () => imageUpload.click());
  imageUpload.addEventListener('change', handleImageUpload);
  imageDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    imageDropzone.classList.add('dragover');
  });
  imageDropzone.addEventListener('dragleave', () => {
    imageDropzone.classList.remove('dragover');
  });
  imageDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    imageDropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      imageUpload.files = e.dataTransfer.files;
      handleImageUpload({ target: imageUpload });
    }
  });

  // Video upload
  videoDropzone.addEventListener('click', () => videoUpload.click());
  videoUpload.addEventListener('change', handleVideoUpload);
  videoDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    videoDropzone.classList.add('dragover');
  });
  videoDropzone.addEventListener('dragleave', () => {
    videoDropzone.classList.remove('dragover');
  });
  videoDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    videoDropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      videoUpload.files = e.dataTransfer.files;
      handleVideoUpload({ target: videoUpload });
    }
  });

  // Project management
  saveProjectBtn.addEventListener('click', saveProject);
  newProjectBtn.addEventListener('click', createNewProject);

  // Content changes
  editorText.addEventListener('input', () => {
    currentProject.content = editorText.innerHTML;
    currentProject.lastModified = new Date();
    saveCurrentState();
  });
}

function updateUI() {
  // Update active tool
  toolBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tool === activeTool);
  });

  // Show/hide editor sections
  editorText.classList.toggle('hidden', activeTool !== 'text');
  editorImage.classList.toggle('hidden', activeTool !== 'image');
  editorVideo.classList.toggle('hidden', activeTool !== 'video');

  // Show/hide toolbars
  textToolbar.classList.toggle('hidden', activeTool !== 'text');
  imageToolbar.classList.toggle('hidden', activeTool !== 'image');
  videoToolbar.classList.toggle('hidden', activeTool !== 'video');

  // Update content based on current project
  if (activeTool === 'text') {
    editorText.innerHTML = currentProject.content || '<h1>Welcome to Nexus Editor</h1><p>Start typing here or upload content to begin editing.</p>';
  }
}

function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.match('image.*')) {
    showToast('Please select an image file', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    imageDropzone.classList.add('hidden');
    imageCanvas.classList.remove('hidden');

    const img = new Image();
    img.onload = () => {
      const ctx = imageCanvas.getContext('2d');
      imageCanvas.width = img.width;
      imageCanvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Update project state
      currentProject.content = imageCanvas.toDataURL('image/png');
      currentProject.thumbnail = 'image';
      currentProject.lastModified = new Date();
      saveCurrentState();
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function handleVideoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.match('video.*')) {
    showToast('Please select a video file', 'error');
    return;
  }

  const videoUrl = URL.createObjectURL(file);
  videoDropzone.classList.add('hidden');
  videoPlayer.src = videoUrl;
  document.getElementById('video-player-container').classList.remove('hidden');

  // Update project state
  currentProject.content = videoUrl;
  currentProject.thumbnail = 'video';
  currentProject.lastModified = new Date();
  saveCurrentState();
}

function saveCurrentState() {
  // In a real app, you might save to IndexedDB or localStorage
  // For now, we'll just update the current project in memory
  updateProjectListUI();
}

function loadProjects() {
  // In a real app, load from IndexedDB or localStorage
  // For now, we'll just use the default project
  projects = [currentProject];
  updateProjectListUI();
}

function saveProject() {
  // In a real app, save to IndexedDB or localStorage
  const existingIndex = projects.findIndex(p => p.id === currentProject.id);
  
  if (existingIndex >= 0) {
    projects[existingIndex] = { ...currentProject };
  } else {
    projects.push({ ...currentProject });
  }
  
  showToast('Project saved successfully', 'success');
  updateProjectListUI();
}

function createNewProject() {
  currentProject = {
    id: generateId(),
    name: 'Untitled Project',
    type: 'text',
    content: '',
    lastModified: new Date(),
    thumbnail: 'text'
  };
  
  projects.push({ ...currentProject });
  activeTool = 'text';
  updateUI();
  updateProjectListUI();
  showToast('New project created', 'success');
}

function updateProjectListUI() {
  projectList.innerHTML = '';
  
  projects.forEach(project => {
    const projectEl = document.createElement('div');
    projectEl.className = `project-item ${project.id === currentProject.id ? 'active' : ''}`;
    projectEl.innerHTML = `
      <div class="project-thumbnail">
        <svg class="icon" width="24" height="24" viewBox="0 0 24 24">
          <use href="assets/icons/file-${project.thumbnail}.svg#icon"></use>
        </svg>
      </div>
      <div class="project-info">
        <h4>${project.name}</h4>
        <span>${formatDate(project.lastModified)}</span>
      </div>
    `;
    
    projectEl.addEventListener('click', () => {
      currentProject = { ...project };
      activeTool = project.type;
      updateUI();
      updateProjectListUI();
    });
    
    projectList.appendChild(projectEl);
  });
}

// Initialize the editor when the DOM is loaded
document.addEventListener('DOMContentLoaded', initEditor);