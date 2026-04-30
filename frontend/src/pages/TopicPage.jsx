import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../api";
import LeetCodeLink from "../components/LeetCodeLink";
import YouTubeLink from "../components/YouTubeLink";
import { trackTopicVisit } from "../utils/analytics";
import "./TopicPage.css";

// Particle animation hook (reusing logic from DsaSheetsPage)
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

const diffMeta = {
  Easy: {
    title: "Easy",
    subtitle: "Foundational problems — great starting point",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    class: "diff-block-easy"
  },
  Medium: {
    title: "Medium",
    subtitle: "Core interview problems — most frequently asked",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
    class: "diff-block-medium"
  },
  Hard: {
    title: "Hard",
    subtitle: "Advanced problems — crack these to stand out",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    class: "diff-block-hard"
  }
};

export default function TopicPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const canvasRef = useParticles();
  
  const [data, setData] = useState({ solved: 0, total: 0, questions: [], name: 'ARRAYS' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDifficulty, setOpenDifficulty] = useState({
    Easy: false,
    Medium: false,
    Hard: false
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    
    console.log('TopicPage - Loading data for topicId:', topicId);
    
    try {
      // Get all topics first to find the correct topic
      const topicsRes = await api.get(`/dsa/topics`);
      const allTopics = topicsRes.data || [];
      const currentTopic = allTopics.find(t => t._id === topicId);
      
      if (!currentTopic) {
        throw new Error('Topic not found');
      }
      
      console.log('TopicPage - Found topic:', currentTopic);
      
      // Get questions for this specific topic
      const questionsRes = await api.get(`/dsa/topics/${topicId}/questions`);
      const questions = questionsRes.data?.questions || [];
      
      console.log('TopicPage - API responses:', { topic: currentTopic, questions: questionsRes.data });
      
      // Calculate solved count from user progress
      const solvedCount = questions.filter(q => q.solved).length;
      
      setData(prev => ({ 
        ...prev, 
        name: currentTopic.name,
        solved: solvedCount, 
        total: questions.length, 
        questions: questions 
      }));
      
      // Track user subject attempt when topic is loaded
      trackTopicVisit(topicId, currentTopic.name).catch(err => {
        console.log('Analytics tracking failed:', err);
      });
      
      setLoading(false);
      console.log('TopicPage - Real database data loaded successfully');
    } catch (err) {
      console.error('TopicPage - Error loading data:', err);
      setError('Failed to load topic data from database');
      setLoading(false);
      
      // Show specific error details
      if (err.response) {
        console.error('API Error Response:', err.response.data);
        if (err.response.status === 401) {
          setError('Authentication failed. Please login again.');
        } else if (err.response.status === 403) {
          setError('Access denied. You do not have permission to view this topic.');
        } else if (err.response.status === 404) {
          setError('Topic not found in database.');
        }
      }
    }
  };

  useEffect(() => {
    load();
  }, [topicId]);

  const updateProgress = async (questionId, payload) => {
    try {
      console.log('TopicPage - Updating progress for question:', questionId, payload);
      const response = await api.put(`/dsa/questions/${questionId}/progress`, payload);
      console.log('TopicPage - Progress update response:', response.data);
      load();
    } catch (error) {
      console.error('TopicPage - Error updating progress:', error);
      // Update local state even if API fails
      setData(prev => ({
        ...prev,
        questions: prev.questions.map(q => 
          q._id === questionId ? { ...q, ...payload } : q
        )
      }));
      console.log('TopicPage - Updated local state for question:', questionId);
    }
  };

  const grouped = {
    Easy: data.questions.filter((q) => q.difficulty === "Easy"),
    Medium: data.questions.filter((q) => q.difficulty === "Medium"),
    Hard: data.questions.filter((q) => q.difficulty === "Hard")
  };

  const scrollBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className="topic-page-wrapper">
      <canvas ref={canvasRef} className="particles-canvas" />
      
      {/* Background Glows */}
      <div className="glow-orb glow-orb-bg-1"></div>
      <div className="glow-orb glow-orb-bg-2"></div>

      <div className="topic-page-container">
        
        {/* Loading State */}
        {loading && (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '400px',
            color: '#e2e8f0'
          }}>
            <div style={{ fontSize: '18px', marginBottom: '16px' }}>Loading topic data...</div>
            <div style={{ fontSize: '14px', color: '#94a3b8' }}>Please wait while we fetch the problems</div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '400px',
            color: '#e2e8f0'
          }}>
            <div style={{ fontSize: '18px', marginBottom: '16px', color: '#ef4444' }}>Error: {error}</div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '20px' }}>Unable to load this topic</div>
            <button 
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '10px 20px',
                background: 'rgba(249, 115, 22, 0.1)',
                border: '1px solid rgba(249, 115, 22, 0.3)',
                borderRadius: '8px',
                color: '#f97316',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Back to Dashboard
            </button>
          </div>
        )}

        {/* Normal State */}
        {!loading && !error && (
          <>
            {/* Outer Header Section */}
            <header className="topic-header">
              <span className="topic-eyebrow">DSA MODULE · {data.name || "ARRAYS"}</span>
              <h1 className="topic-title">
                Topic <span className="topic-title-gradient">Problems</span>
              </h1>
              <p className="topic-subtitle">Solve all difficulty levels to master this topic.</p>
            </header>

        {/* Overall Progress Box */}
        <div className="overall-progress-box">
          <div className="prog-box-left">
            <span className="prog-box-label">OVERALL TOPIC PROGRESS</span>
            <span className="prog-box-subtext">{data.solved} of {data.total} questions solved</span>
          </div>
          <div className="prog-box-value">
            {data.solved} <span>/ {data.total}</span>
          </div>
        </div>

        {/* Difficulty Blocks */}
        <div className="difficulty-blocks">
          {["Easy", "Medium", "Hard"].map((level) => {
            const qs = grouped[level];
            const solved = qs.filter((q) => q.solved).length;
            const total = qs.length;
            const percentage = total === 0 ? 0 : Math.round((solved / total) * 100);
            const isOpen = openDifficulty[level];
            const meta = diffMeta[level];

            return (
              <div className={`diff-block ${meta.class} ${isOpen ? 'open' : ''}`} key={level}>
                
                {/* Header (Always Visible) */}
                <div 
                  className="diff-block-header"
                  onClick={() => {
                    setOpenDifficulty(prev => ({
                      ...prev,
                      [level]: !prev[level]
                    }));

                    // Same auto-scroll logic
                    if (!openDifficulty[level] && qs.length > 0) {
                      const firstProblem = qs.find(q => !q.solved) || qs[0];
                      if (firstProblem) {
                        setTimeout(() => {
                          const element = document.getElementById(`problem-${firstProblem.id}`);
                          if (element) {
                            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            element.style.background = 'rgba(255, 255, 255, 0.05)';
                            setTimeout(() => {
                              element.style.background = '';
                            }, 2000);
                          }
                        }, 100);
                      }
                    }
                  }}
                >
                  <div className="diff-head-left">
                    <div className="diff-icon-box">
                      {meta.icon}
                    </div>
                    <div className="diff-info">
                      <h3>{meta.title}</h3>
                      <p>{meta.subtitle}</p>
                    </div>
                  </div>
                  <div className="diff-head-right">
                    <div className="diff-count">
                      {solved} <span>/ {total}</span>
                    </div>
                    <div className="diff-percent-pill">
                      {percentage}%
                    </div>
                    <div className="diff-arrow">
                      ❯
                    </div>
                  </div>
                </div>

                {/* Content (Accordion) */}
                {isOpen && (
                  <div className="diff-accordion-content">
                    <table>
                      <thead>
                        <tr>
                          <th>Status</th>
                          <th>Question</th>
                          <th>LeetCode</th>
                          <th>YouTube</th>
                        </tr>
                      </thead>
                      <tbody>
                        {qs.map((q) => (
                          <tr key={q.id} id={`problem-${q.id}`}>
                            <td>
                              <input
                                className="status-checkbox"
                                type="checkbox"
                                checked={q.solved}
                                onChange={(e) => updateProgress(q.id, { solved: e.target.checked })}
                              />
                            </td>
                            <td>{q.title}</td>
                            <td>
                              {q.leetcodeUrl ? <LeetCodeLink href={q.leetcodeUrl} /> : "—"}
                            </td>
                            <td>
                              {q.youtubeUrl ? <YouTubeLink href={q.youtubeUrl} /> : "—"}
                            </td>
                          </tr>
                        ))}
                        {qs.length === 0 && (
                          <tr>
                            <td colSpan={4} style={{ textAlign: "center", fontStyle: "italic", color: "#71717a" }}>
                              No questions in this difficulty yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>

          </>
        )}
      </div>
    </div>
  );
}
