import { showToast } from './utils.js';

// Video editor state
let currentVideo = null;
let isTrimming = false;
let trimStart = 0;
let trimEnd = 0;

// DOM Elements
const trimBtn = document.getElementById('trim-btn');
const cutBtn = document.getElementById('cut-btn');
const addSubtitlesBtn = document.getElementById('add-subtitles-btn');
const videoPlayer = document.getElementById('video-player');
const videoTimeline = document.getElementById('video-timeline');

// Initialize video editor
export function initVideoEditor() {
  setupEventListeners();
}

function setupEventListeners() {
  // Trim button
  trimBtn.addEventListener('click', () => {
    isTrimming = !isTrimming;
    trimBtn.classList.toggle('active', isTrimming);
    
    if (isTrimming) {
      showToast('Select start and end points on the timeline', 'info');
      initTrimming();
    } else {
      resetTrimming();
    }
  });

  // Cut button
  cutBtn.addEventListener('click', () => {
    showToast('Cut functionality coming soon', 'info');
  });

  // Add subtitles button
  addSubtitlesBtn.addEventListener('click', () => {
    showToast('Subtitles functionality coming soon', 'info');
  });

  // Video player events
  videoPlayer.addEventListener('loadedmetadata', () => {
    initTimeline();
  });

  // Timeline click event
  videoTimeline.addEventListener('click', (e) => {
    if (!isTrimming) return;
    
    const rect = videoTimeline.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    const time = clickPosition * videoPlayer.duration;
    
    if (!trimStart) {
      trimStart = time;
      updateTimeline();
      showToast('Start point set. Click to set end point', 'info');
    } else if (!trimEnd) {
      trimEnd = time;
      applyTrim();
      isTrimming = false;
      trimBtn.classList.remove('active');
    }
  });
}

function initTimeline() {
  videoTimeline.innerHTML = '';
  
  const duration = videoPlayer.duration;
  if (!duration || isNaN(duration)) return;
  
  // Create timeline progress element
  const progress = document.createElement('div');
  progress.className = 'timeline-progress';
  videoTimeline.appendChild(progress);
  
  // Update progress as video plays
  videoPlayer.addEventListener('timeupdate', () => {
    const percent = (videoPlayer.currentTime / duration) * 100;
    progress.style.width = `${percent}%`;
  });
}

function initTrimming() {
  trimStart = 0;
  trimEnd = 0;
  updateTimeline();
}

function resetTrimming() {
  trimStart = 0;
  trimEnd = 0;
  updateTimeline();
}

function updateTimeline() {
  const duration = videoPlayer.duration;
  if (!duration || isNaN(duration)) return;
  
  // Clear any existing trim indicators
  document.querySelectorAll('.trim-marker').forEach(marker => marker.remove());
  
  // Add start marker if set
  if (trimStart) {
    const startMarker = document.createElement('div');
    startMarker.className = 'trim-marker start';
    startMarker.style.left = `${(trimStart / duration) * 100}%`;
    videoTimeline.appendChild(startMarker);
  }
  
  // Add end marker if set
  if (trimEnd) {
    const endMarker = document.createElement('div');
    endMarker.className = 'trim-marker end';
    endMarker.style.left = `${(trimEnd / duration) * 100}%`;
    videoTimeline.appendChild(endMarker);
  }
  
  // Highlight the area between markers
  if (trimStart && trimEnd) {
    const range = document.createElement('div');
    range.className = 'trim-range';
    range.style.left = `${(Math.min(trimStart, trimEnd) / duration) * 100}%`;
    range.style.width = `${(Math.abs(trimEnd - trimStart) / duration) * 100}%`;
    videoTimeline.appendChild(range);
  }
}

function applyTrim() {
  if (!trimStart || !trimEnd) return;
  
  const start = Math.min(trimStart, trimEnd);
  const end = Math.max(trimStart, trimEnd);
  
  // In a real app, we would use FFmpeg.js to actually trim the video
  // For this demo, we'll just update the playback to show the trimmed section
  videoPlayer.currentTime = start;
  videoPlayer.addEventListener('timeupdate', function trimCheck() {
    if (videoPlayer.currentTime >= end) {
      videoPlayer.pause();
      videoPlayer.removeEventListener('timeupdate', trimCheck);
    }
  });
  
  showToast(`Video trimmed to ${formatTime(start)}-${formatTime(end)}`, 'success');
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Initialize video editor when the DOM is loaded
document.addEventListener('DOMContentLoaded', initVideoEditor);