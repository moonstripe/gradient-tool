// Color conversion utilities
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    
    let h = 0;
    let s = max === 0 ? 0 : diff / max;
    let v = max;

    if (diff !== 0) {
        switch (max) {
            case r:
                h = ((g - b) / diff + (g < b ? 6 : 0)) / 6;
                break;
            case g:
                h = ((b - r) / diff + 2) / 6;
                break;
            case b:
                h = ((r - g) / diff + 4) / 6;
                break;
        }
    }

    return { h: h * 360, s: s * 100, v: v * 100 };
}

function hsvToRgb(h, s, v) {
    h /= 360;
    s /= 100;
    v /= 100;

    let r, g, b;
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
        case 0: r = v; g = t; b = p; break;
        case 1: r = q; g = v; b = p; break;
        case 2: r = p; g = v; b = t; break;
        case 3: r = p; g = q; b = v; break;
        case 4: r = t; g = p; b = v; break;
        case 5: r = v; g = p; b = q; break;
    }

    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}

function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    }).join('');
}

function hexToHsv(hex) {
    const rgb = hexToRgb(hex);
    return rgbToHsv(rgb.r, rgb.g, rgb.b);
}

function hsvToHex(h, s, v) {
    const rgb = hsvToRgb(h, s, v);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
}

// HSV Wheel Drawing
function drawHSVWheel(canvas, primaryColor, accentColor, palette) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw HSV color wheel
    for (let angle = 0; angle < 360; angle += 1) {
        const startAngle = (angle - 90) * Math.PI / 180;
        const endAngle = (angle + 1 - 90) * Math.PI / 180;

        // Draw gradient from center (low saturation) to edge (high saturation)
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        
        const color1 = hsvToHex(angle, 0, 100);
        const color2 = hsvToHex(angle, 100, 100);
        
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fill();
    }

    // Plot colors on the wheel
    function plotColor(hex, label, size = 8) {
        const hsv = hexToHsv(hex);
        const angle = (hsv.h - 90) * Math.PI / 180;
        const distance = (hsv.s / 100) * radius;
        const x = centerX + distance * Math.cos(angle);
        const y = centerY + distance * Math.sin(angle);

        // Draw marker
        ctx.fillStyle = hex;
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Draw label
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
        ctx.font = 'bold 12px sans-serif';
        ctx.strokeText(label, x + 12, y + 4);
        ctx.fillText(label, x + 12, y + 4);
    }

    // Plot all colors
    if (primaryColor) plotColor(primaryColor, 'P', 10);
    if (accentColor) plotColor(accentColor, 'A', 10);
    if (palette) {
        plotColor(palette.info, 'I', 7);
        plotColor(palette.success, 'S', 7);
        plotColor(palette.warning, 'W', 7);
        plotColor(palette.error, 'E', 7);
    }
}

// Generate palette based on primary and accent colors
function generatePalette(primaryHex, accentHex) {
    const primaryHSV = hexToHsv(primaryHex);
    const accentHSV = hexToHsv(accentHex);

    // Info: Cool blue tone (around 200 degrees hue)
    const info = hsvToHex(200, 90, 92);

    // Success: Green tone (around 140 degrees hue)
    const success = hsvToHex(140, 75, 76);

    // Warning: Orange/Yellow tone (around 38 degrees hue)
    const warning = hsvToHex(38, 95, 96);

    // Error: Red tone (around 0-10 degrees hue)
    const error = hsvToHex(4, 73, 94);

    return {
        primary: primaryHex,
        accent: accentHex,
        info,
        success,
        warning,
        error
    };
}

// Update UI with palette
function updatePalette(palette) {
    // Update color previews
    document.getElementById('primary-preview').style.backgroundColor = palette.primary;
    document.getElementById('accent-preview').style.backgroundColor = palette.accent;
    document.getElementById('info-preview').style.backgroundColor = palette.info;
    document.getElementById('success-preview').style.backgroundColor = palette.success;
    document.getElementById('warning-preview').style.backgroundColor = palette.warning;
    document.getElementById('error-preview').style.backgroundColor = palette.error;

    // Update color values
    document.getElementById('primary-value').textContent = palette.primary;
    document.getElementById('accent-value').textContent = palette.accent;
    document.getElementById('info-value').textContent = palette.info;
    document.getElementById('success-value').textContent = palette.success;
    document.getElementById('warning-value').textContent = palette.warning;
    document.getElementById('error-value').textContent = palette.error;

    // Update HSV wheel
    const canvas = document.getElementById('hsv-wheel');
    drawHSVWheel(canvas, palette.primary, palette.accent, palette);

    // Store current palette globally
    window.currentPalette = palette;

    // Update SCSS editor
    updateSCSSEditor(palette);
}

// Show toast notification
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Copy palette as CSS
function copyAsCSS() {
    const palette = window.currentPalette;
    const css = `:root {
  --color-primary: ${palette.primary};
  --color-accent: ${palette.accent};
  --color-info: ${palette.info};
  --color-success: ${palette.success};
  --color-warning: ${palette.warning};
  --color-error: ${palette.error};
}`;
    
    navigator.clipboard.writeText(css).then(() => {
        showToast('CSS copied to clipboard!');
    });
}

// Copy palette as JSON
function copyAsJSON() {
    const palette = window.currentPalette;
    const json = JSON.stringify(palette, null, 2);
    
    navigator.clipboard.writeText(json).then(() => {
        showToast('JSON copied to clipboard!');
    });
}

// Copy palette as SCSS
function copyAsSCSS() {
    const scss = document.getElementById('scss-editor').value;
    navigator.clipboard.writeText(scss).then(() => {
        showToast('SCSS copied to clipboard!');
    });
}

// Download palette as image
function downloadPalette() {
    const canvas = document.getElementById('hsv-wheel');
    const link = document.createElement('a');
    link.download = 'color-palette.png';
    link.href = canvas.toDataURL();
    link.click();
    showToast('Palette image downloaded!');
}

// Generate SCSS from palette
function generateSCSS(palette) {
    return `// Color Variables
$color-primary: ${palette.primary};
$color-accent: ${palette.accent};
$color-info: ${palette.info};
$color-success: ${palette.success};
$color-warning: ${palette.warning};
$color-error: ${palette.error};

// Button Styles
$button-padding: 12px 24px;
$button-border-radius: 8px;
$button-font-weight: 600;

// Alert Styles
$alert-padding: 15px 20px;
$alert-border-radius: 8px;
$alert-border-width: 4px;

// Card Styles
$card-padding: 25px;
$card-border-radius: 12px;
$card-border-width: 2px;

// Badge Styles
$badge-padding: 6px 14px;
$badge-border-radius: 20px;
$badge-font-size: 0.85rem;`;
}

// Update SCSS editor with current palette
function updateSCSSEditor(palette) {
    const scss = generateSCSS(palette);
    document.getElementById('scss-editor').value = scss;
    applySCSS(scss);
}

// Apply SCSS to live preview
function applySCSS(scssCode) {
    try {
        // Parse SCSS variables
        const variables = {};
        const lines = scssCode.split('\n');
        
        lines.forEach(line => {
            const match = line.match(/\$([a-zA-Z-]+):\s*([^;]+);/);
            if (match) {
                variables[match[1]] = match[2].trim();
            }
        });

        // Generate CSS from SCSS variables
        let css = `
            .preview-btn-primary {
                background: ${variables['color-primary'] || '#3b82f6'};
                color: white;
                padding: ${variables['button-padding'] || '12px 24px'};
                border-radius: ${variables['button-border-radius'] || '8px'};
                font-weight: ${variables['button-font-weight'] || '600'};
            }
            .preview-btn-accent {
                background: ${variables['color-accent'] || '#8b5cf6'};
                color: white;
                padding: ${variables['button-padding'] || '12px 24px'};
                border-radius: ${variables['button-border-radius'] || '8px'};
                font-weight: ${variables['button-font-weight'] || '600'};
            }
            .preview-btn-info {
                background: ${variables['color-info'] || '#0ea5e9'};
                color: white;
                padding: ${variables['button-padding'] || '12px 24px'};
                border-radius: ${variables['button-border-radius'] || '8px'};
                font-weight: ${variables['button-font-weight'] || '600'};
            }
            .preview-alert-success {
                background: ${variables['color-success'] || '#22c55e'}22;
                border-left-color: ${variables['color-success'] || '#22c55e'};
                color: ${variables['color-success'] || '#22c55e'};
                padding: ${variables['alert-padding'] || '15px 20px'};
                border-radius: ${variables['alert-border-radius'] || '8px'};
                border-left-width: ${variables['alert-border-width'] || '4px'};
            }
            .preview-alert-warning {
                background: ${variables['color-warning'] || '#f59e0b'}22;
                border-left-color: ${variables['color-warning'] || '#f59e0b'};
                color: ${variables['color-warning'] || '#f59e0b'};
                padding: ${variables['alert-padding'] || '15px 20px'};
                border-radius: ${variables['alert-border-radius'] || '8px'};
                border-left-width: ${variables['alert-border-width'] || '4px'};
            }
            .preview-alert-error {
                background: ${variables['color-error'] || '#ef4444'}22;
                border-left-color: ${variables['color-error'] || '#ef4444'};
                color: ${variables['color-error'] || '#ef4444'};
                padding: ${variables['alert-padding'] || '15px 20px'};
                border-radius: ${variables['alert-border-radius'] || '8px'};
                border-left-width: ${variables['alert-border-width'] || '4px'};
            }
            .preview-card {
                border-color: ${variables['color-primary'] || '#3b82f6'};
                padding: ${variables['card-padding'] || '25px'};
                border-radius: ${variables['card-border-radius'] || '12px'};
                border-width: ${variables['card-border-width'] || '2px'};
            }
            .preview-card h3 {
                color: ${variables['color-primary'] || '#3b82f6'};
            }
            .preview-badge {
                background: ${variables['color-accent'] || '#8b5cf6'};
                color: white;
                padding: ${variables['badge-padding'] || '6px 14px'};
                border-radius: ${variables['badge-border-radius'] || '20px'};
                font-size: ${variables['badge-font-size'] || '0.85rem'};
            }
        `;

        // Update or create style element
        let styleEl = document.getElementById('dynamic-scss-styles');
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'dynamic-scss-styles';
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = css;

        showToast('SCSS applied successfully!');
    } catch (error) {
        showToast('Error applying SCSS: ' + error.message);
        console.error('SCSS Error:', error);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const primaryColorInput = document.getElementById('primary-color');
    const primaryHexInput = document.getElementById('primary-hex');
    const accentColorInput = document.getElementById('accent-color');
    const accentHexInput = document.getElementById('accent-hex');
    const generateBtn = document.getElementById('generate-btn');

    // Sync color picker with hex input
    primaryColorInput.addEventListener('input', (e) => {
        primaryHexInput.value = e.target.value;
    });

    primaryHexInput.addEventListener('input', (e) => {
        if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
            primaryColorInput.value = e.target.value;
        }
    });

    accentColorInput.addEventListener('input', (e) => {
        accentHexInput.value = e.target.value;
    });

    accentHexInput.addEventListener('input', (e) => {
        if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
            accentColorInput.value = e.target.value;
        }
    });

    // Generate palette
    generateBtn.addEventListener('click', () => {
        const primaryHex = primaryColorInput.value;
        const accentHex = accentColorInput.value;
        const palette = generatePalette(primaryHex, accentHex);
        updatePalette(palette);
        showToast('Palette generated!');
    });

    // Export buttons
    document.getElementById('copy-css').addEventListener('click', copyAsCSS);
    document.getElementById('copy-json').addEventListener('click', copyAsJSON);
    document.getElementById('copy-scss').addEventListener('click', copyAsSCSS);
    document.getElementById('download-palette').addEventListener('click', downloadPalette);

    // Click on palette item to copy color
    document.querySelectorAll('.palette-item').forEach(item => {
        item.addEventListener('click', () => {
            const colorValue = item.querySelector('.color-value').textContent;
            navigator.clipboard.writeText(colorValue).then(() => {
                showToast(`Copied ${colorValue}!`);
            });
        });
    });

    // Initialize with default palette
    const defaultPalette = generatePalette(primaryColorInput.value, accentColorInput.value);
    updatePalette(defaultPalette);

    // SCSS Editor functionality
    const scssEditor = document.getElementById('scss-editor');
    const applyScssBtn = document.getElementById('apply-scss');

    // Initialize SCSS editor with default palette
    updateSCSSEditor(defaultPalette);

    // Apply SCSS button
    applyScssBtn.addEventListener('click', () => {
        const scss = scssEditor.value;
        applySCSS(scss);
    });

    // Real-time SCSS preview on typing (debounced)
    let scssTimeout;
    scssEditor.addEventListener('input', () => {
        clearTimeout(scssTimeout);
        scssTimeout = setTimeout(() => {
            const scss = scssEditor.value;
            applySCSS(scss);
        }, 500); // Wait 500ms after user stops typing
    });
});
