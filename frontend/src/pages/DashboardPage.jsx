import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import "./DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // Retrieve user payload from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const username = user.username || user.name || user.email?.split('@')[0] || "Student";

  const [dsaScore, setDsaScore] = useState(0);
  const [examScore, setExamScore] = useState(0);

  useEffect(() => {
    const fetchScores = async () => {
      try {
        const [dsaRes, examRes] = await Promise.all([
          api.get("/dsa/progress/overall"),
          api.get("/exam/progress/overall")
        ]);
        setDsaScore(dsaRes.data.percentage || 0);
        setExamScore(examRes.data.percentage || 0);
      } catch (e) {
        console.error("Could not load dynamic scores", e);
      }
    };
    fetchScores();
  }, []);

  // Canvas animation logic ported from HTML snippet
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const COLORS = ['#f97316','#a855f7','#ec4899','#14b8a6'];

    const particles = Array.from({length: 160}, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
    }));

    const orbs = [
      { x: 0.15, y: 0.3,  r: 300, color: '#f97316', phase: 0 },
      { x: 0.85, y: 0.6,  r: 340, color: '#a855f7', phase: 1 },
      { x: 0.5,  y: 0.85, r: 260, color: '#14b8a6', phase: 2 },
    ];

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      orbs.forEach(o => {
        const ox = (o.x + Math.sin(t * 0.4 + o.phase) * 0.05) * canvas.width;
        const oy = (o.y + Math.cos(t * 0.3 + o.phase) * 0.05) * canvas.height;
        const g  = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        g.addColorStop(0, o.color + '18');
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });

      particles.forEach(p => {
        const alpha = (Math.sin(t * p.speed * 60 + p.phase) + 1) / 2 * 0.7 + 0.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2,'0');
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      });

      t += 0.016;
      animationFrameId = requestAnimationFrame(draw);
    }
    
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="dashboard-shell-page">
      <canvas id="dashboard-canvas" ref={canvasRef}></canvas>

      <div className="dashboard-content-shell">
        {/* We omitted your HTML <nav> because App.jsx explicitly renders the global <Navbar /> 
            above this component. If you wish to use your specific HTML <nav>, you can move those 
            styles into Navbar.jsx! */}

        <div className="hero">
          <span className="hero-eyebrow">Welcome back, {username}</span>
          <h1>Choose your <span className="grad">path.</span></h1>
          <p className="hero-sub">Practice DSA by topic or take timed exams for core subjects.</p>
        </div>

        <div className="divider">pick one to begin</div>

        <div className="paths">

          {/* DSA Card */}
          <div 
            className="path-card dsa" 
            onClick={() => navigate("/dashboard/dsa")}
          >
            <div className="card-glow"></div>
            <div className="prog-ring">
              <svg viewBox="0 0 58 58" width="58" height="58">
                <circle className="track" cx="29" cy="29" r="24"/>
                <circle className="fill" cx="29" cy="29" r="24"
                  strokeDasharray="150.8" strokeDashoffset={150.8 - (150.8 * Math.max(dsaScore || 0, 1.5)) / 100} 
                  style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}/>
              </svg>
              <div className="prog-label">{Math.round(dsaScore)}%</div>
            </div>
            <div className="card-icon">📋</div>
            <h2>DSA Sheets</h2>
            <p>Easy, Medium, and Hard problems with progress tracking across all major topics.</p>
            <div className="tag-row">
              <span className="tag">Arrays</span>
              <span className="tag">Trees</span>
              <span className="tag">DP</span>
              <span className="tag">Graphs</span>
              <span className="tag">+8 more</span>
            </div>
            <button className="card-btn">Start Practicing &rarr;</button>
          </div>

          {/* Core Subject Card */}
          <div 
            className="path-card core"
            onClick={() => navigate("/dashboard/subjects")}
          >
            <div className="card-glow"></div>
            <div className="prog-ring">
              <svg viewBox="0 0 58 58" width="58" height="58">
                <circle className="track" cx="29" cy="29" r="24"/>
                <circle className="fill" cx="29" cy="29" r="24"
                  strokeDasharray="150.8" strokeDashoffset={150.8 - (150.8 * Math.max(examScore || 0, 1.5)) / 100}
                  style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}/>
              </svg>
              <div className="prog-label">{Math.round(examScore)}%</div>
            </div>
            <div className="card-icon">🎓</div>
            <h2>Core Subject Exams</h2>
            <p>DBMS, OS, Networks, SQL — topic-wise and full exams mirroring real interview patterns.</p>
            <div className="tag-row">
              <span className="tag">DBMS</span>
              <span className="tag">OS</span>
              <span className="tag">Networks</span>
              <span className="tag">OOPs</span>
            </div>
            <button className="card-btn">Take an Exam &rarr;</button>
          </div>

        </div>
      </div>
    </div>
  );
}
