const fs = require('fs');
const path = 'frontend/src/pages/SubjectsPage.css';
let text = fs.readFileSync(path, 'utf8');

const lightThemeCss = `
/* ========================================= */
/* LIGHT THEME OVERRIDES                     */
/* ========================================= */
body.light-theme .core-exam-wrapper {
  background: #f4f5f7;
  --card: #ffffff;
  --border: #eef0f3;
  --muted: #6b7280;
  --light: #374151;
  --white: #111827;
}

body.light-theme .core-bg-canvas {
  opacity: 0;
  visibility: hidden;
}

body.light-theme .header-left h1 .grad {
  background: var(--orange);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

body.light-theme .stat-chip {
  background: #ffffff;
  border-color: var(--border);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

body.light-theme .stat-chip span {
  color: #8b92a0; /* little darker than var(--muted) for readability */
}

body.light-theme .subjects-grid {
  /* No special override needed usually, but just in case */
}

body.light-theme .subj-card {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.03);
  border-color: var(--border);
}

body.light-theme .subj-card:hover {
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.06);
  border-color: color-mix(in srgb, var(--accent) 40%, transparent);
  background: #ffffff;
}

body.light-theme .glow-inner,
body.light-theme .subj-icon-wrap::after {
  display: none;
}

body.light-theme .subj-icon-wrap {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  border-color: transparent;
}

body.light-theme .subj-card-footer {
  border-top-color: #f1f3f5;
}

body.light-theme .arrow-btn {
  background: color-mix(in srgb, var(--accent) 5%, transparent);
  border-color: color-mix(in srgb, var(--accent) 15%, transparent);
}

body.light-theme .core-modal-overlay {
  background: rgba(255, 255, 255, 0.5);
}

body.light-theme .core-modal-content {
  background: #ffffff;
  border-color: #e5e7eb;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.1);
}

body.light-theme .core-modal-title {
  color: #111827;
}

body.light-theme .btn-cancel {
  border-color: #e5e7eb;
  color: #4b5563;
  background: #ffffff;
}

body.light-theme .btn-cancel:hover {
  background: #f3f4f6;
}

body.light-theme .cta-box {
  background: #ffffff;
  border-color: rgba(168, 85, 247, 0.2);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
}

body.light-theme .cta-text h3 {
  color: #111827;
}

body.light-theme .no-subjects-panel {
  background: #ffffff;
  border-color: #e2e8f0;
}
`;

if (!text.includes('body.light-theme .core-exam-wrapper')) {
    fs.writeFileSync(path, text + '\n' + lightThemeCss);
    console.log('Appended light theme css to SubjectsPage.css');
} else {
    console.log('Light theme css already exists');
}
