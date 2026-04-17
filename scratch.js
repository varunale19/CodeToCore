const fs = require('fs');
const path = 'frontend/src/pages/ExamPage.jsx';

let text = fs.readFileSync(path, 'utf8');

// 1. Replace first comment
text = text.replace('/* PREMIUM WHITE THEME HERO SECTION */}', '<>\n            {/* PREMIUM WHITE THEME HERO SECTION */}');

// 2. Replace second comment and wrap
const oldMid1 = ') : (\r\n          /* ORIGINAL DARK THEME EXAM INTERFACE */}';
const newMid1 = '          </>\r\n        ) : (\r\n          <>\r\n            {/* ORIGINAL DARK THEME EXAM INTERFACE */}';
const oldMid2 = ') : (\n          /* ORIGINAL DARK THEME EXAM INTERFACE */}';
const newMid2 = '          </>\n        ) : (\n          <>\n            {/* ORIGINAL DARK THEME EXAM INTERFACE */}';

if (text.includes(oldMid1)) {
    text = text.replace(oldMid1, newMid1);
} else if (text.includes(oldMid2)) {
    text = text.replace(oldMid2, newMid2);
}

// 3. Remove duplicates and add closing fragment
let lines = text.split(/\r?\n/);

let startDupIndex = -1;
let endDupIndex = -1;

for (let i = 0; i < lines.length; i++) {
    if (lines[i] === '        {!questions.length && (') {
        // Find the second instance of this, since the first is at line 396
        if (i > 500) {
            startDupIndex = i;
            break;
        }
    }
}

if (startDupIndex !== -1) {
    // find end of duplicate which is `        )}` before `        {/* ═══ SCREEN 3: RESULTS ═══ */}`
    for (let i = startDupIndex; i < lines.length; i++) {
        if (lines[i] && lines[i].includes('        {/* ═══ SCREEN 3: RESULTS ═══ */}')) {
            endDupIndex = i - 2; // skip back over empty line and the  `        )}`
            break;
        }
    }
    
    if (endDupIndex !== -1 && startDupIndex !== -1) {
        lines.splice(startDupIndex, (endDupIndex - startDupIndex) + 1);
    }
}

// 4. Wrap false branch closing
for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i] === '      </div>') {
        // found exam-shell closing
        lines.splice(i, 0, '          </>\r\n        )}');
        break;
    }
}

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Fixed ExamPage.jsx!');
