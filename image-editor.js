import { showToast, formatFileSize } from './utils.js';

// Image editor state
let currentImage = null;
let isCropping = false;
let cropStartX, cropStartY, cropEndX, cropEndY;

// DOM Elements
const cropBtn = document.getElementById('crop-btn');
const resizeBtn = document.getElementById('resize-btn');
const filterBtn = document.getElementById('filter-btn');
const stickersBtn = document.getElementById('stickers-btn');
const imageCanvas = document.getElementById('image-canvas');
const ctx = imageCanvas.getContext('2d');

// Initialize image editor
export function initImageEditor() {
  setupEventListeners();
}

function setupEventListeners() {
  // Crop button
  cropBtn.addEventListener('click', () => {
    isCropping = !isCropping;
    cropBtn.classList.toggle('active', isCropping);
    
    if (isCropping) {
      showToast('Click and drag to select crop area', 'info');
    }
  });

  // Resize button
  resizeBtn.addEventListener('click', () => {
    const width = prompt('Enter new width (in pixels):', imageCanvas.width);
    if (width && !isNaN(width)) {
      const height = prompt('Enter new height (in pixels):', imageCanvas.height);
      if (height && !isNaN(height)) {
        resizeImage(parseInt(width), parseInt(height));
      }
    }
  });

  // Filter button
  filterBtn.addEventListener('click', () => {
    showToast('Filter functionality coming soon', 'info');
  });

  // Stickers button
  stickersBtn.addEventListener('click', () => {
    showToast('Stickers functionality coming soon', 'info');
  });

  // Canvas mouse events for cropping
  imageCanvas.addEventListener('mousedown', startCrop);
  imageCanvas.addEventListener('mousemove', updateCrop);
  imageCanvas.addEventListener('mouseup', endCrop);
  imageCanvas.addEventListener('mouseleave', endCrop);
}

function startCrop(e) {
  if (!isCropping) return;
  
  const rect = imageCanvas.getBoundingClientRect();
  cropStartX = e.clientX - rect.left;
  cropStartY = e.clientY - rect.top;
  cropEndX = cropStartX;
  cropEndY = cropStartY;
  
  // Draw initial crop rectangle
  drawCropRectangle();
}

function updateCrop(e) {
  if (!isCropping || !cropStartX) return;
  
  const rect = imageCanvas.getBoundingClientRect();
  cropEndX = e.clientX - rect.left;
  cropEndY = e.clientY - rect.top;
  
  // Update crop rectangle
  drawCropRectangle();
}

function endCrop() {
  if (!isCropping || !cropStartX) return;
  
  // Ensure we have a valid crop area
  const width = Math.abs(cropEndX - cropStartX);
  const height = Math.abs(cropEndY - cropStartY);
  
  if (width > 10 && height > 10) {
    applyCrop();
  }
  
  // Reset cropping state
  cropStartX = null;
  cropStartY = null;
  isCropping = false;
  cropBtn.classList.remove('active');
  
  // Redraw the image without the crop rectangle
  redrawImage();
}

function drawCropRectangle() {
  // Redraw the original image
  redrawImage();
  
  // Draw the crop rectangle
  ctx.strokeStyle = '#4361ee';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(
    Math.min(cropStartX, cropEndX),
    Math.min(cropStartY, cropEndY),
    Math.abs(cropEndX - cropStartX),
    Math.abs(cropEndY - cropStartY)
  );
  
  // Draw semi-transparent overlay outside the crop area
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, imageCanvas.width, Math.min(cropStartY, cropEndY));
  ctx.fillRect(0, Math.min(cropStartY, cropEndY), Math.min(cropStartX, cropEndX), Math.abs(cropEndY - cropStartY));
  ctx.fillRect(Math.max(cropStartX, cropEndX), Math.min(cropStartY, cropEndY), imageCanvas.width - Math.max(cropStartX, cropEndX), Math.abs(cropEndY - cropStartY));
  ctx.fillRect(0, Math.max(cropStartY, cropEndY), imageCanvas.width, imageCanvas.height - Math.max(cropStartY, cropEndY));
}

function applyCrop() {
  const x = Math.min(cropStartX, cropEndX);
  const y = Math.min(cropStartY, cropEndY);
  const width = Math.abs(cropEndX - cropStartX);
  const height = Math.abs(cropEndY - cropStartY);
  
  // Get the cropped image data
  const imageData = ctx.getImageData(x, y, width, height);
  
  // Resize the canvas to the crop dimensions
  imageCanvas.width = width;
  imageCanvas.height = height;
  
  // Put the cropped image back on the canvas
  ctx.putImageData(imageData, 0, 0);
  
  showToast('Image cropped successfully', 'success');
}

function resizeImage(width, height) {
  if (width <= 0 || height <= 0) {
    showToast('Invalid dimensions', 'error');
    return;
  }
  
  // Create a temporary canvas
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  tempCanvas.width = width;
  tempCanvas.height = height;
  
  // Draw the image to the temporary canvas with the new dimensions
  tempCtx.drawImage(imageCanvas, 0, 0, width, height);
  
  // Resize the main canvas and draw the resized image
  imageCanvas.width = width;
  imageCanvas.height = height;
  ctx.drawImage(tempCanvas, 0, 0);
  
  showToast(`Image resized to ${width}×${height}`, 'success');
}

function redrawImage() {
  if (currentImage) {
    ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
    ctx.drawImage(currentImage, 0, 0);
  }
}

// Initialize image editor when the DOM is loaded
document.addEventListener('DOMContentLoaded', initImageEditor);