import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api";
import "./DsaSheetsPage.css";

const preferredDsaOrder = [
  "Arrays",
  "Binary Search",
  "Strings",
  "Linked List",
  "Recursion",
  "Bit Manipulation",
  "Stack and Queue",
  "Sliding Window",
  "Heaps",
  "Greedy Algorithm",
  "Binary Trees",
  "Binary Search Trees",
  "Graphs",
  "Dynamic Programming",
  "Tries"
];

// Particle animation hook
function useParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = Math.max(window.innerHeight, document.body.scrollHeight);
    };
    setSize();
    window.addEventListener('resize', setSize);

    const particles = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.5,
        dy: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.1
      });
    }

    let animationFrameId;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.fill();

        p.x += p.dx;
        p.y += p.dy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener('resize', setSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return canvasRef;
}

export default function DsaSheetsPage() {
  const navigate = useNavigate();
  const canvasRef = useParticles();
  
  const [rows, setRows] = useState([]);
  const [overall, setOverall] = useState({ solved: 0, total: 0, percentage: 0, difficultyStats: {} });

  useEffect(() => {
    (async () => {
      try {
        const [rowRes, progressRes] = await Promise.all([
          api.get("/dsa/topics-with-progress"),
          api.get("/dsa/progress/overall")
        ]);
        setRows(rowRes.data);
        setOverall(progressRes.data);
      } catch (err) {
        console.error("Failed to load DSA stats", err);
      }
    })();
  }, []);

  const sortedRows = useMemo(() => {
    return rows.slice().sort((a, b) => {
      const ai = preferredDsaOrder.indexOf(a.name);
      const bi = preferredDsaOrder.indexOf(b.name);
      const safeAi = ai === -1 ? 999 : ai;
      const safeBi = bi === -1 ? 999 : bi;
      return safeAi - safeBi;
    });
  }, [rows]);

  const easySolved = overall.difficultyStats?.Easy?.solved || 0;
  const easyTotal = overall.difficultyStats?.Easy?.total || 51; // fallback
  const mediumSolved = overall.difficultyStats?.Medium?.solved || 0;
  const mediumTotal = overall.difficultyStats?.Medium?.total || 88;
  const hardSolved = overall.difficultyStats?.Hard?.solved || 0;
  const hardTotal = overall.difficultyStats?.Hard?.total || 42;
  const totalQuestionsTotal = overall.total || 181;

  // SVG Ring calculations
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ((overall.percentage || 0) / 100) * circumference;

  return (
    <div className="dsa-sheets-wrapper">
      <canvas ref={canvasRef} className="particles-canvas" />
      
      {/* Background Orbs */}
      <div className="glow-orb glow-orb-1"></div>
      <div className="glow-orb glow-orb-2"></div>
      <div className="glow-orb glow-orb-3"></div>

      <div className="dsa-sheets-container">
        
        {/* Outer Header Container */}
        <header className="dsa-header">
          <span className="dsa-eyebrow">DSA MODULE</span>
          <h1 className="dsa-title">
            <span className="dsa-title-gradient">DSA</span> Sheets
          </h1>
          <p className="dsa-subtitle">Master Data Structures and Algorithms with structured progress.</p>
        </header>

        {/* Top Grid */}
        <div className="dsa-top-grid">
          
          {/* Left: Overall Progress Card */}
          <div className="progress-card">
            <span className="progress-label">OVERALL PROGRESS</span>
            
            <div className="progress-ring-row">
              <div className="ring-wrapper">
                <svg width="110" height="110" viewBox="0 0 110 110" className="ring-svg">
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                  {/* Background Circle */}
                  <circle 
                    cx="55" cy="55" r="50" 
                    fill="transparent" 
                    strokeWidth="8" 
                    className="ring-bg" 
                  />
                  {/* Progress Circle */}
                  <circle 
                    cx="55" cy="55" r="50" 
                    fill="transparent" 
                    strokeWidth="8" 
                    className="ring-fill" 
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="ring-text">{overall.percentage || 0}%</div>
              </div>

              <div className="difficulty-bars">
                {/* Easy Bar */}
                <div className="diff-bar-item">
                  <span className="diff-label">Easy</span>
                  <div className="bar-track">
                    <div 
                      className="bar-fill fill-easy" 
                      style={{ width: `${easyTotal ? (easySolved / easyTotal) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="diff-count">{easySolved} / {easyTotal}</span>
                </div>
                {/* Medium Bar */}
                <div className="diff-bar-item">
                  <span className="diff-label">Medium</span>
                  <div className="bar-track">
                    <div 
                      className="bar-fill fill-medium" 
                      style={{ width: `${mediumTotal ? (mediumSolved / mediumTotal) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="diff-count">{mediumSolved} / {mediumTotal}</span>
                </div>
                {/* Hard Bar */}
                <div className="diff-bar-item">
                  <span className="diff-label">Hard</span>
                  <div className="bar-track">
                    <div 
                      className="bar-fill fill-hard" 
                      style={{ width: `${hardTotal ? (hardSolved / hardTotal) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="diff-count">{hardSolved} / {hardTotal}</span>
                </div>
              </div>
            </div>

            <div className="questions-total">
              {overall.solved} / {totalQuestionsTotal} Questions Total
            </div>
          </div>

          {/* Right: Quick Stats */}
          <div className="quick-stats-wrapper">
            <div className="stats-3-grid">
              <div className="dsa-stat-card">
                <div className="accent-bar accent-orange" />
                <span className="stat-card-label">TOTAL<br/>TOPICS</span>
                <span className="stat-card-value">{rows.length > 0 ? rows.length : 8}</span>
                <span className="stat-card-subtext">in this sheet</span>
              </div>
              <div className="dsa-stat-card">
                <div className="accent-bar accent-purple" />
                <span className="stat-card-label">SOLVED</span>
                <span className="stat-card-value">{overall.solved}</span>
                <span className="stat-card-subtext">questions done</span>
              </div>
              <div className="dsa-stat-card">
                <div className="accent-bar accent-teal" />
                <span className="stat-card-label">ACCURACY</span>
                <span className="stat-card-value">—</span>
                <span className="stat-card-subtext">not started yet</span>
              </div>
            </div>

            <div className="tip-card">
              <div className="tip-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <div className="tip-content">
                <h4>Start with Arrays</h4>
                <p>Most asked topic in tech interviews — 23 questions<br/>across all difficulties</p>
              </div>
            </div>
          </div>

        </div>

        {/* Topics List */}
        <div className="section-label">ALL TOPICS</div>
        <div className="topics-list">
          {sortedRows.map((row, index) => {
            const rEasySolved = row.difficultyStats?.Easy?.solved || 0;
            const rEasyTotal = row.difficultyStats?.Easy?.total || 0;
            const rMediumSolved = row.difficultyStats?.Medium?.solved || 0;
            const rMediumTotal = row.difficultyStats?.Medium?.total || 0;
            const rHardSolved = row.difficultyStats?.Hard?.solved || 0;
            const rHardTotal = row.difficultyStats?.Hard?.total || 0;
            const percentage = row.total ? (row.solved / row.total) * 100 : 0;

            return (
              <Link to={`/dashboard/topic/${row.id}`} key={row.id} className="topic-row">
                <div className="topic-row-top">
                  <div className="topic-row-left">
                    <span className="topic-number">{String(index + 1).padStart(2, '0')}</span>
                    <span className="topic-name">{row.name}</span>
                  </div>
                  <div className="topic-row-right">
                    <span className="topic-count">{row.solved} / {row.total}</span>
                    <span className="topic-arrow">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="topic-chips">
                  <div className="difficulty-chip chip-easy">
                    <span className="chip-dot"></span>
                    Easy {rEasySolved} / {rEasyTotal}
                  </div>
                  <div className="difficulty-chip chip-medium">
                    <span className="chip-dot"></span>
                    Medium {rMediumSolved} / {rMediumTotal}
                  </div>
                  <div className="difficulty-chip chip-hard">
                    <span className="chip-dot"></span>
                    Hard {rHardSolved} / {rHardTotal}
                  </div>
                </div>

                <div className="topic-progress-bottom">
                  <div className="topic-progress-fill" style={{ width: `${percentage}%` }} />
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
