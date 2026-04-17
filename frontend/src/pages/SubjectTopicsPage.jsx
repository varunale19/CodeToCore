import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../api";
import "./SubjectTopicsPage.css";

const ICON_MAP = {
  'Normalization': '📐',
  'SQL Queries': '🔍',
  'Transactions': '🔄',
  'default': '📚'
};

const TAGS_MAP = {
  'Normalization': ['1NF', '2NF', '3NF', 'BCNF'],
  'SQL Queries': ['SELECT', 'JOINs', 'GROUP BY'],
  'Transactions': ['ACID', 'Isolation', 'Deadlock'],
};

const DESC_MAP = {
  'Normalization': '1NF, 2NF, 3NF, BCNF — learn to eliminate redundancy and design efficient schemas.',
  'SQL Queries': 'SELECT, JOINs, GROUP BY, HAVING, subqueries — master query writing for interviews.',
  'Transactions': 'ACID properties, isolation levels, deadlocks, and concurrency control mechanisms.',
};

const META_MAP = {
  'Normalization': { q: 18, time: '~15 min' },
  'SQL Queries': { q: 22, time: '~20 min' },
  'Transactions': { q: 14, time: '~12 min' }
};

export default function SubjectTopicsPage() {
  const { subject } = useParams();
  const decodedSubject = decodeURIComponent(subject);
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTopic, setSelectedTopic] = useState(null);
  
  const canvasRef = useRef(null);

  useEffect(() => {
    loadTopics();
  }, [decodedSubject]);

  const loadTopics = async () => {
    try {
      const response = await api.get(`/public/topics/${encodeURIComponent(decodedSubject)}`);
      setTopics(response.data || []);
    } catch (error) {
      console.error("Failed to load topics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Canvas Animation Hook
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
      { x: 0.08, y: 0.2, r: 300, c: '#f97316', p: 0 },
      { x: 0.9, y: 0.55, r: 340, c: '#a855f7', p: 1 },
      { x: 0.5, y: 0.9, r: 260, c: '#14b8a6', p: 2 }
    ];
    
    let t = 0;
    let animId;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      orbs.forEach(o => {
        const ox = (o.x + Math.sin(t * 0.35 + o.p) * 0.05) * canvas.width;
        const oy = (o.y + Math.cos(t * 0.28 + o.p) * 0.05) * canvas.height;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        g.addColorStop(0, o.c + '15'); // hex alph '15'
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
  }, [loading]);

  const handleStartExam = () => {
    if (!selectedTopic) return;
    if (selectedTopic === "Complete DBMS Exam") {
      navigate(`/dashboard/exam/${encodeURIComponent(decodedSubject)}`);
    } else {
      navigate(`/dashboard/exam/${encodeURIComponent(decodedSubject)}/${encodeURIComponent(selectedTopic.name || selectedTopic)}`);
    }
    setSelectedTopic(null);
  };

  const isCompleteCard = (name) => {
    return name.includes("Complete");
  };

  if (loading) {
     return <div className="topic-exam-wrapper" style={{display:'flex', alignItems:'center', justifyContent: 'center'}}>Loading topics...</div>
  }

  return (
    <div className="topic-exam-wrapper">
      <canvas ref={canvasRef} className="topics-bg-canvas" id="bg"></canvas>
      <div className="topics-shell">
        
        {/* BREADCRUMB */}
        <div className="breadcrumb">
          <Link to="/dashboard" className="breadcrumb-link">Dashboard</Link>
          <span className="sep">›</span>
          <Link to="/dashboard/subjects" className="breadcrumb-link">Core Exams</Link>
          <span className="sep">›</span>
          <span className="current">{decodedSubject}</span>
        </div>

        {/* PAGE HEADER */}
        <div className="page-header">
          <div className="header-left">
            <div className="header-eyebrow">
              <span>Core Subject Exams</span>
              <span className="subj-pill">{decodedSubject}</span>
            </div>
            <h1><span className="grad">{decodedSubject}</span> Topics</h1>
            <p>Pick a topic to practice or take the full subject exam to test everything at once.</p>
          </div>
          <div className="nav-btns">
            <button className="local-back-btn" onClick={() => navigate("/dashboard/subjects")}>← Back to Subjects</button>
          </div>
        </div>

        {/* TOPICS GRID */}
        <div className="topics-grid">
          {topics.map((topicItem, i) => {
            const topic = topicItem.name || topicItem._id || topicItem;
            const completeClass = isCompleteCard(topic) ? " complete-card" : "";
            const progPct = isCompleteCard(topic) ? 0 : Math.floor(Math.random() * 80); // mock progress
            const icon = ICON_MAP[topic] || ICON_MAP['default'];
            const tags = TAGS_MAP[topic] || ['Core', 'Practice', 'Questions'];
            const desc = DESC_MAP[topic] || `Master the concepts of ${topic} for better interview readiness.`;
            const meta = topicItem.qCount != null 
              ? { q: topicItem.qCount, time: topicItem.time } 
              : (META_MAP[topic] || { q: 10, time: '~10 min' });

            return (
              <div key={topic} className={`topic-card${completeClass}`} onClick={() => setSelectedTopic(topicItem)}>
                <div className="inner-glow"></div>
                <div className="card-top">
                  <div className="icon-wrap">{icon}</div>
                  <div>
                    {isCompleteCard(topic) && <div className="full-exam-badge">⚡ Full Exam</div>}
                    <div className="topic-name">{topic}</div>
                    <div className="topic-desc">{desc}</div>
                  </div>
                  <div className="topic-tags">
                    {tags.map((t, idx) => <span key={idx} className="ttag">{t}</span>)}
                  </div>
                  
                  {isCompleteCard(topic) ? (
                    <div className="prog-bar-wrap">
                      <div className="prog-label-row"><span>Best Score</span><strong>0%</strong></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: `0%` }}></div></div>
                    </div>
                  ) : (
                    <div className="prog-bar-wrap">
                      <div className="prog-label-row"><span>Progress</span><strong>{progPct}%</strong></div>
                      <div className="prog-track"><div className="prog-fill" style={{ width: `${progPct}%` }}></div></div>
                    </div>
                  )}
                </div>
                
                <div className="card-footer">
                  <div className="footer-meta"><strong>{meta.q}</strong> questions · <strong>{meta.time}</strong></div>
                  <div className="arrow">→</div>
                </div>
              </div>
            )
          })}
        </div>



      </div>

      {/* MODAL */}
      {selectedTopic && (
        <div className="topics-modal-overlay" onClick={() => setSelectedTopic(null)}>
          <div className="topics-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="topics-modal-top-bar"></div>
            <div style={{ fontSize: '46px', marginBottom: '14px' }}>⚡</div>
            <h2 className="topics-modal-title">
              {selectedTopic.name || selectedTopic}
            </h2>
            <p className="topics-modal-text">
              Subject: <strong className="topics-modal-strong">{decodedSubject}</strong>
            </p>
            <p className="topics-modal-text topics-modal-spacing">
             {selectedTopic.qCount != null ? `${selectedTopic.qCount} questions · ${selectedTopic.time}` : (META_MAP[selectedTopic] ? `${META_MAP[selectedTopic].q} questions · ${META_MAP[selectedTopic].time}` : '10 questions · ~10 min')}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="topics-modal-button" onClick={handleStartExam}>▶ Start Exam</button>
              <button className="topics-modal-cancel" onClick={() => setSelectedTopic(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
