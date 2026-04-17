const fs = require('fs');

const cssPath = 'c:/Users/Ale Bhuvan/OneDrive/Desktop/rtrp-8/frontend/src/pages/ExamPage.css';
let css = fs.readFileSync(cssPath, 'utf8');

// 1. Add new variables to .exam-app-wrapper
const newVars = `
  --overlay-vlight: rgba(255, 255, 255, 0.025);
  --overlay-light: rgba(255, 255, 255, 0.04);
  --overlay-med: rgba(255, 255, 255, 0.06);
  --border-light: rgba(255, 255, 255, 0.12);
  --border-med: rgba(255, 255, 255, 0.2);
}`;
css = css.replace(/--skip:\s*#f59e0b;\n}/, '--skip: #f59e0b;' + newVars);

// 2. Replace rgba occurences
css = css.replace(/rgba\(255, 255, 255, 0\.025?\)/g, 'var(--overlay-vlight)');
css = css.replace(/rgba\(255, 255, 255, 0\.03\)/g, 'var(--overlay-vlight)');
css = css.replace(/rgba\(255, 255, 255, 0\.04\)/g, 'var(--overlay-light)');
css = css.replace(/rgba\(255, 255, 255, 0\.05\)/g, 'var(--overlay-light)');
css = css.replace(/rgba\(255, 255, 255, 0\.06\)/g, 'var(--overlay-med)');
css = css.replace(/rgba\(255, 255, 255, 0\.1\)/g, 'var(--border-light)');
css = css.replace(/rgba\(255, 255, 255, 0\.12\)/g, 'var(--border-light)');
css = css.replace(/rgba\(255, 255, 255, 0\.2\)/g, 'var(--border-med)');

// 3. Fix .modal-box
css = css.replace(/background:\s*rgba\(13,\s*13,\s*13,\s*0\.98\);/, 'background: var(--card);');

// 4. Add light theme
const lightThemeCSS = `

[data-theme="light"] .exam-app-wrapper {
  background: #f8fafc;
  color: #0f172a;
  --card: #ffffff;
  --border: rgba(15, 23, 42, 0.08);
  --muted: #64748b;
  --light: #334155;
  --white: #0f172a;
  --correct: #16a34a;
  --wrong: #dc2626;
  --skip: #d97706;
  
  --overlay-vlight: rgba(15, 23, 42, 0.025);
  --overlay-light: rgba(15, 23, 42, 0.04);
  --overlay-med: rgba(15, 23, 42, 0.06);
  --border-light: rgba(15, 23, 42, 0.12);
  --border-med: rgba(15, 23, 42, 0.2);
}

/* Fix shadows and specifics for premium look in light mode */
[data-theme="light"] .q-btn.current {
  color: #ffffff;
}

[data-theme="light"] .instr-card,
[data-theme="light"] .sidebar-card,
[data-theme="light"] .timer-card,
[data-theme="light"] .q-card,
[data-theme="light"] .score-main,
[data-theme="light"] .stat-tile,
[data-theme="light"] .section-card,
[data-theme="light"] .modal-box {
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

[data-theme="light"] .q-number-badge {
  color: #ffffff;
}

[data-theme="light"] .opt-letter {
  color: var(--muted);
}
[data-theme="light"] .option-row.selected .opt-letter {
  color: #ffffff;
}

`;

css = css + lightThemeCSS;

fs.writeFileSync(cssPath, css);
console.log('Done!');
