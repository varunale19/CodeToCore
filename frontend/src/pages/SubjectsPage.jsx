import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import "./SubjectsPage.css";

const ICONS = {
  'DBMS': '🗄️',
  'Operating System': '⚙️',
  'Computer Networks': '🌐',
  'SQL': '📊',
  'CO': '🖥️',
  'OOPs': '🧩'
};

const DEFAULT_META = {
  'DBMS': ['Normalization', 'SQL', 'Transactions'],
  'Operating System': ['Scheduling', 'Memory', 'Deadlocks'],
  'Computer Networks': ['TCP/IP', 'OSI Model', 'Routing'],
  'SQL': ['JOINs', 'Subqueries', 'Aggregation'],
  'CO': ['Pipelining', 'Cache', 'ISA'],
  'OOPs': ['Inheritance', 'Polymorphism', 'Abstraction']
};

export default function SubjectsPage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState({ totalQuestions: 0, examsTaken: 0, avgAccuracy: 0 });
  const [selectedSubject, setSelectedSubject] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const [subRes, examRes] = await Promise.all([
          api.get("/public/subjects"),
          api.get("/user/exam-history").catch(() => ({ data: [] }))
        ]);
        
        const subjectsData = subRes.data || [];
        setSubjects(subjectsData);
        
        let tQuestions = 0;
        subjectsData.forEach(s => {
           tQuestions += (s.questionsCount ?? 0); 
        });

        const history = examRes.data || [];
        const examsTaken = history.length;
        const avgAcc = history.length > 0 
          ? Math.round(history.reduce((a, b) => a + (b.score || 0), 0) / examsTaken) 
          : 0;

        setStats({
          totalQuestions: tQuestions,
          examsTaken: examsTaken,
          avgAccuracy: avgAcc
        });
      } catch (error) {
        console.error("Failed to load subjects:", error);
      }
    })();
  }, []);

  useEffect(() => {
    // Canvas Animation
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    
    const COLS = ['#f97316', '#a855f7', '#ec4899', '#14b8a6'];
    const pts = Array.from({ length: 140 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      color: COLS[Math.floor(Math.random() * 4)],
      phase: Math.random() * Math.PI * 2,
      spd: Math.random() * 0.018 + 0.006
    }));
    
    const orbs = [
      { x: 0.1, y: 0.25, r: 300, c: '#a855f7', p: 0 },
      { x: 0.88, y: 0.6, r: 340, c: '#14b8a6', p: 1 },
      { x: 0.5, y: 0.9, r: 260, c: '#f97316', p: 2 }
    ];
    
    let t = 0;
    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      orbs.forEach(o => {
        const ox = (o.x + Math.sin(t * 0.35 + o.p) * 0.05) * canvas.width;
        const oy = (o.y + Math.cos(t * 0.28 + o.p) * 0.05) * canvas.height;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        g.addColorStop(0, o.c + '15'); // 15 hex = ~8% opacity
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
      
      pts.forEach(p => {
        const a = (Math.sin(t * p.spd * 60 + p.phase) + 1) / 2 * 0.65 + 0.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(a * 255).toString(16).padStart(2, '0');
        ctx.fill();
        
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      });
      
      t += 0.016;
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  const handleTopicWise = () => {
    if (selectedSubject) {
      navigate(`/dashboard/subjects/${encodeURIComponent(selectedSubject.name)}/topics`);
    }
  };

  const handleFullExam = () => {
    if (selectedSubject) {
      navigate(`/dashboard/exam/${encodeURIComponent(selectedSubject.name)}`);
    }
  };

  return (
    <div className="core-exam-wrapper">
      <canvas ref={canvasRef} className="core-bg-canvas" id="bg"></canvas>
      
      <div className="core-shell">

        {/* PAGE HEADER */}
        <div className="page-header">
          <div className="header-left">
            <span className="header-eyebrow">Core Subject Exams</span>
            <h1>Pick a <span className="grad">subject.</span></h1>
            <p>Topic-wise and full exams on DBMS, OS, Networks & more — designed to mirror real interview question patterns.</p>
          </div>
        </div>

        {/* STATS ROW */}
        <div className="stats-row">
          <div className="stat-chip">
            <div className="dot" style={{ background: 'var(--purple)', boxShadow: '0 0 6px var(--purple)' }}></div>
            <span>Subjects available:</span><strong>{subjects.length}</strong>
          </div>
          <div className="stat-chip">
            <div className="dot" style={{ background: 'var(--teal)', boxShadow: '0 0 6px var(--teal)' }}></div>
            <span>Total questions:</span><strong>{stats.totalQuestions}</strong>
          </div>
          <div className="stat-chip">
            <div className="dot" style={{ background: 'var(--orange)', boxShadow: '0 0 6px var(--orange)' }}></div>
            <span>Exams taken:</span><strong>{stats.examsTaken}</strong>
          </div>
          <div className="stat-chip">
            <div className="dot" style={{ background: 'var(--pink)', boxShadow: '0 0 6px var(--pink)' }}></div>
            <span>Avg accuracy:</span><strong>{stats.avgAccuracy}%</strong>
          </div>
        </div>

        {/* SUBJECTS GRID */}
        <div className="subjects-grid">
          {subjects.map((subj) => (
            <div className="subj-card" key={subj._id || subj.name} onClick={() => setSelectedSubject(subj)}>
              <div className="glow-inner"></div>
              <div className="subj-card-top">
                <div className="subj-icon-wrap">{ICONS[subj.name] || '📚'}</div>
                <div className="subj-info">
                  <div className="subj-name">{subj.name}</div>
                  <div className="subj-desc">
                    {subj.description || `Practice ${subj.name} core concepts and principles.`}
                  </div>
                </div>
                <div className="subj-meta">
                  {(DEFAULT_META[subj.name] || ['Concepts', 'Questions']).map((tag, idx) => (
                    <span key={idx} className="meta-tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="subj-card-footer">
                <div className="footer-left">
                  <strong>{subj.questionsCount ?? 0}</strong> questions · <strong>{subj.topicsCount ?? 0}</strong> topics
                </div>
                <div className="arrow-btn">→</div>
              </div>
            </div>
          ))}

          {subjects.length === 0 && (
            <div className="no-subjects-panel">
               <h3 style={{ margin: '0 0 8px 0' }}>Thinking...</h3>
               <p style={{ margin: 0, color: '#9ca3af' }}>Loading your subjects or none available.</p>
            </div>
          )}
        </div>



      </div>

      {/* MODAL OVERLAY */}
      {selectedSubject && (
        <div className="core-modal-overlay" onClick={() => setSelectedSubject(null)}>
          <div className="core-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="core-modal-icon">{ICONS[selectedSubject.name] || '📚'}</div>
            <h2 className="core-modal-title">{selectedSubject.name}</h2>
            <p className="core-modal-subtitle">Choose how you want to practice this subject.</p>
            
            <div className="core-modal-actions">
              <button className="btn-topic-exam" onClick={handleTopicWise}>
                📚 Topic-wise Exam
              </button>
              <button className="btn-full-exam" onClick={handleFullExam}>
                ⚡ Full Subject Exam
              </button>
              <button className="btn-cancel" onClick={() => setSelectedSubject(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
