const fs = require('fs');
const path = 'frontend/src/pages/SubjectTopicsPage.css';
let text = fs.readFileSync(path, 'utf8');

const modalCssOverrides = `

/* Modal Base Styling (extracted from inline styles) */
.topics-modal-title {
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 22px;
  margin-bottom: 8px;
  color: #fff;
}
.topics-modal-text {
  color: #6b7280;
  font-size: 13px;
  margin: 0 0 6px 0;
}
.topics-modal-spacing {
  margin-bottom: 28px;
}
.topics-modal-strong {
  color: #d1d5db;
}

/* Light Theme Modal Modal Info Fixes */
body.light-theme .topics-modal-title {
  color: #111827;
}
body.light-theme .topics-modal-strong {
  color: #374151;
}

/* Adjust Complete Badge and Best Score Box Info */
body.light-theme .topic-card.complete-card .ttag {
  background: #f3f4f6;
  border-color: #e5e7eb;
  color: #4b5563;
}

body.light-theme .topic-card.complete-card .prog-track {
  display: none;
}

body.light-theme .topic-card.complete-card .prog-label-row {
  margin-top: 10px;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 0;
  border: 1px solid #e5e7eb;
}

body.light-theme .topic-card.complete-card .prog-label-row strong {
  color: #ef4444; /* red 0% like the mockup */
}
`;

if (!text.includes('.topics-modal-title')) {
    fs.writeFileSync(path, text + '\n' + modalCssOverrides);
    console.log('Appended modal css overrides');
}
