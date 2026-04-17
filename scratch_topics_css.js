const fs = require('fs');
const path = 'frontend/src/pages/SubjectTopicsPage.css';
let text = fs.readFileSync(path, 'utf8');

const lightThemeCss = `
/* ========================================= */
/* LIGHT THEME OVERRIDES                     */
/* ========================================= */
body.light-theme .topic-exam-wrapper {
  background: #f4f5f7;
  color: var(--white);
  --card: #ffffff;
  --border: #eef0f3;
  --muted: #6b7280;
  --light: #374151;
  --white: #111827;
}

body.light-theme .topics-bg-canvas {
  opacity: 0;
  visibility: hidden;
}

body.light-theme .breadcrumb-link {
  color: #6b7280;
}

body.light-theme .breadcrumb-link:hover {
  color: #111827;
}

body.light-theme .breadcrumb .sep {
  color: #cbd5e1;
}

body.light-theme .header-left h1 .grad {
  background: linear-gradient(90deg, var(--orange), var(--pink));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

body.light-theme .subj-pill {
  background: rgba(249, 115, 22, 0.1);
  border-color: rgba(249, 115, 22, 0.2);
}

body.light-theme .topic-card {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.03);
  border-color: var(--border);
}

body.light-theme .topic-card:hover {
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.06);
  border-color: color-mix(in srgb, var(--ac) 40%, transparent);
  background: #ffffff;
}

body.light-theme .inner-glow,
body.light-theme .icon-wrap::after {
  display: none;
}

body.light-theme .icon-wrap {
  background: color-mix(in srgb, var(--ac) 8%, transparent);
  border-color: transparent;
}

body.light-theme .topic-card.complete-card .card-top {
  background: linear-gradient(145deg, rgba(236, 72, 153, 0.02), rgba(249, 115, 22, 0.02));
}

body.light-theme .topic-card.complete-card .ttag {
  background: transparent;
  border-color: var(--border);
  color: #4b5563;
}

body.light-theme .ttag {
  background: color-mix(in srgb, var(--ac) 8%, transparent);
  border-color: color-mix(in srgb, var(--ac) 15%, transparent);
}

body.light-theme .card-footer {
  border-top-color: #f1f3f5;
}

body.light-theme .footer-meta strong {
  color: #111827;
}

body.light-theme .arrow {
  background: color-mix(in srgb, var(--ac) 5%, transparent);
  border-color: color-mix(in srgb, var(--ac) 15%, transparent);
}

body.light-theme .topic-card:hover .arrow {
  color: #ffffff;
}

body.light-theme .prog-track {
  background: #e5e7eb;
}

body.light-theme .cta-box {
  background: #ffffff;
  border-color: rgba(249, 115, 22, 0.2);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
}

body.light-theme .btn-ghost {
  border-color: #e5e7eb;
  color: #4b5563;
}

body.light-theme .btn-ghost:hover {
  border-color: #d1d5db;
  color: #111827;
  background: #f3f4f6;
}

body.light-theme .local-back-btn {
  border-color: #e5e7eb;
  color: #4b5563;
}

body.light-theme .local-back-btn:hover {
  border-color: #d1d5db;
  color: #111827;
  background: #f3f4f6;
}

body.light-theme .topics-modal-content {
  background: #ffffff;
  border-color: #e5e7eb;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.1);
}

body.light-theme .topics-modal-cancel {
  border-color: #e5e7eb;
  color: #4b5563;
  background: #ffffff;
}

body.light-theme .topics-modal-cancel:hover {
  border-color: #d1d5db;
  color: #111827;
  background: #f3f4f6;
}
`;

if (!text.includes('body.light-theme .topic-exam-wrapper')) {
    fs.writeFileSync(path, text + '\n' + lightThemeCss);
    console.log('Appended light theme css to SubjectTopicsPage.css');
} else {
    console.log('Light theme styling already exists');
}
