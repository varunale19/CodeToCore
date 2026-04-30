import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { trackSubjectAttempt } from "../utils/analytics";
import "./ExamPage.css";

const DEFAULT_QUESTION_SECONDS = 20;

function formatTime(totalSeconds) {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.max(0, totalSeconds) % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function ExamPage() {
  const { subject, topic } = useParams();
  const decodedSubject = useMemo(() => decodeURIComponent(subject), [subject]);
  const decodedTopic = useMemo(() => (topic ? decodeURIComponent(topic) : null), [topic]);
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [examStarted, setExamStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visited, setVisited] = useState({});
  
  const [questionDuration, setQuestionDuration] = useState(DEFAULT_QUESTION_SECONDS);
  const [questionTimer, setQuestionTimer] = useState(DEFAULT_QUESTION_SECONDS);
  const [remainingByQuestionId, setRemainingByQuestionId] = useState({});
  const [examTimer, setExamTimer] = useState(0);
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [initialExamTotal, setInitialExamTotal] = useState(0);
  const [resultFilter, setResultFilter] = useState("all");
  const [expandedId, setExpandedId] = useState("");

  const canvasRef = useRef(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let url = `/exam/questions/${encodeURIComponent(decodedSubject)}`;
      if (decodedTopic && decodedTopic !== "Complete Subject Exam") {
        url += `?topic=${encodeURIComponent(decodedTopic)}`;
      }
      const res = await api.get(url);
      const configUrl =
        `/exam/config/${encodeURIComponent(decodedSubject)}` +
        (decodedTopic && decodedTopic !== "Complete Subject Exam"
          ? `?topic=${encodeURIComponent(decodedTopic)}`
          : "");
      const configRes = await api.get(configUrl).catch(() => ({ data: { secondsPerQuestion: DEFAULT_QUESTION_SECONDS } }));
      const dynamicSeconds = Number(configRes?.data?.secondsPerQuestion) || DEFAULT_QUESTION_SECONDS;

      setQuestions(res.data || []);
      setQuestionDuration(dynamicSeconds);
      const total = (res.data?.length || 0) * dynamicSeconds;
      setExamTimer(total);
      setInitialExamTotal(total);
      setQuestionTimer(dynamicSeconds);
      setLoading(false);
    })();
  }, [decodedSubject, decodedTopic]);

  // Exam Timers
  useEffect(() => {
    if (!examStarted || result) return;
    if (examTimer <= 0) {
      submit();
      return;
    }
    const id = setTimeout(() => setExamTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [examTimer, examStarted, result]);

  useEffect(() => {
    if (!examStarted || result) return;
    if (questionTimer <= 0) {
      goToNextQuestion();
      return;
    }
    const id = setTimeout(() => setQuestionTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [questionTimer, examStarted, result, currentIndex]);

  // Canvas Animation Hook
  useEffect(() => {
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
    const pts = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      color: COLS[Math.floor(Math.random() * 4)],
      phase: Math.random() * Math.PI * 2,
      spd: Math.random() * 0.016 + 0.005
    }));
    
    const orbs = [
      { x: 0.05, y: 0.2, r: 280, c: '#f97316', p: 0 },
      { x: 0.92, y: 0.65, r: 320, c: '#a855f7', p: 1 },
      { x: 0.5, y: 0.92, r: 250, c: '#14b8a6', p: 2 }
    ];
    
    let t = 0;
    let animId;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      orbs.forEach(o => {
        const ox = (o.x + Math.sin(t * 0.35 + o.p) * 0.05) * canvas.width;
        const oy = (o.y + Math.cos(t * 0.28 + o.p) * 0.05) * canvas.height;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        g.addColorStop(0, o.c + '14'); // rgba logic handled with hex string
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
      pts.forEach(p => {
        const a = (Math.sin(t * p.spd * 60 + p.phase) + 1) / 2 * 0.6 + 0.1;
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

  const startExam = () => {
    if (!questions.length) return;
    setExamStarted(true);
    setCurrentIndex(0);
    setQuestionTimer(questionDuration);
    setVisited({ [questions[0]._id]: true });
    setRemainingByQuestionId({ [questions[0]._id]: questionDuration });
  };

  const submit = async () => {
    saveCurrentQuestionRemaining();
    const { data } = await api.post(`/exam/submit/${encodeURIComponent(decodedSubject)}`, {
      answers,
      topic: decodedTopic && decodedTopic !== "Complete Subject Exam" ? decodedTopic : null
    });
    setResult(data);
    
    // Track the analytics attempt exactly when the exam finishes
    try {
      const subjectsResponse = await api.get('/public/subjects');
      const subjects = subjectsResponse.data || [];
      const currentSubject = subjects.find(s => s.name === decodedSubject);
      
      if (currentSubject) {
        trackSubjectAttempt(currentSubject._id, currentSubject.name).catch(err => {
          console.log('Analytics tracking failed:', err);
        });
      }
    } catch (error) {
      console.error("Failed to fetch subject ID for tracking", error);
    }
  };

  const requestSubmit = () => {
    setSubmitConfirmOpen(true);
  };

  const saveCurrentQuestionRemaining = () => {
    const q = questions[currentIndex];
    if (!q) return;
    setRemainingByQuestionId((prev) => ({
      ...prev,
      [q._id]: questionTimer
    }));
  };

  const markVisited = (index) => {
    const q = questions[index];
    if (!q) return;
    setVisited((prev) => ({ ...prev, [q._id]: true }));
  };

  const goToQuestion = (index) => {
    if (index < 0 || index >= questions.length) return;
    saveCurrentQuestionRemaining();
    setCurrentIndex(index);
    markVisited(index);
    const nextQ = questions[index];
    const nextRemaining = remainingByQuestionId[nextQ._id];
    setQuestionTimer(nextRemaining ?? questionDuration);
  };

  const goToNextQuestion = () => {
    if (currentIndex >= questions.length - 1) {
      submit();
      return;
    }
    goToQuestion(currentIndex + 1);
  };

  const currentQuestion = questions[currentIndex];
  
  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q._id] !== undefined).length,
    [questions, answers]
  );
  const skippedCount = useMemo(
    () => questions.filter((q) => visited[q._id] && answers[q._id] === undefined).length,
    [questions, visited, answers]
  );
  const unansweredCount = Math.max(0, questions.length - answeredCount);
  const totalTimeUsed = Math.max(0, initialExamTotal - examTimer);

  const getNavState = (q, index) => {
    if (index === currentIndex) return "current";
    if (answers[q._id] !== undefined) return "answered";
    if (visited[q._id]) return "skipped";
    return "";
  };

  if (loading) {
     return <div className="exam-app-wrapper" style={{display:'flex', alignItems:'center', justifyContent: 'center'}}>Loading data...</div>
  }

  return (
    <div className="exam-app-wrapper">
      <canvas ref={canvasRef} className="exam-bg-canvas" id="bg"></canvas>
      <div className="exam-shell">

        {/* Global Navbar covers the top, so we only need Header space */}
        <div className="page-title-bar">
          <div className="exam-label">Core Subject Exam</div>
          <h1>{decodedTopic ? `${decodedTopic} — ${decodedSubject}` : `${decodedSubject} Full Exam`}</h1>
          <div className="sub" id="exam-subtitle">
            {!examStarted && !result && 'Read the instructions carefully before starting.'}
            {examStarted && !result && 'Exam in progress · Good luck!'}
            {result && 'Exam completed · Here\'s how you did.'}
          </div>
        </div>

        {!questions.length && (
           <div className="instr-wrap" style={{textAlign:'center', padding:'100px 40px'}}>
              <h2>No questions found for this topic.</h2>
           </div>
        )}

        {/* ═══ SCREEN 1: INSTRUCTIONS ═══ */}
        {!!questions.length && !examStarted && !result && (
          <div id="screen-instructions">
            <div className="instr-wrap">
              <div className="instr-card">
                <div className="instr-accent"></div>
                <div className="instr-body">
                  <div className="instr-title">📋 Exam Instructions</div>
                  <div class="instr-sub">Read carefully before starting the exam.</div>
                  <div className="instr-stats">
                    <div className="istat">
                      <div className="istat-val orange">{questions.length}</div>
                      <div className="istat-label">Questions</div>
                    </div>
                    <div className="istat">
                      <div className="istat-val purple">{questionDuration}s</div>
                      <div className="istat-label">Per question</div>
                    </div>
                    <div className="istat">
                      <div className="istat-val teal">{formatTime(initialExamTotal)}</div>
                      <div className="istat-label">Total time</div>
                    </div>
                  </div>
                  <div className="instr-list">
                    <div className="instr-item">
                      <div className="instr-dot"></div>
                      <p>Each question has a <strong style={{color:'var(--white)'}}>{questionDuration}-second timer</strong> and auto-advances to the next question.</p>
                    </div>
                    <div className="instr-item">
                      <div className="instr-dot"></div>
                      <p>Total timer runs <strong style={{color:'var(--white)'}}>continuously</strong> for the entire exam duration.</p>
                    </div>
                    <div className="instr-item">
                      <div className="instr-dot"></div>
                      <p>Answered, Skipped, and Current questions are <strong style={{color:'var(--white)'}}>color-coded</strong> in the navigator.</p>
                    </div>
                    <div className="instr-item">
                      <div className="instr-dot"></div>
                      <p>You can move between questions using the <strong style={{color:'var(--white)'}}>sidebar number buttons</strong>.</p>
                    </div>
                    <div className="instr-item">
                      <div className="instr-dot"></div>
                      <p><strong style={{color:'var(--wrong)'}}>Do not refresh</strong> during the exam — your progress will be lost.</p>
                    </div>
                  </div>
                  <button className="start-btn" onClick={startExam}>▶ Start Exam</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ SCREEN 2: QUESTION ═══ */}
        {!!questions.length && examStarted && !result && currentQuestion && (
          <div id="screen-question">
            <div className="exam-layout-grid">

              {/* SIDEBAR */}
              <div className="exam-side-col">
                <div className="sidebar-card">
                  <div className="sidebar-card-accent"></div>
                  <div className="sidebar-body">
                    <div className="sidebar-title">Question Navigator</div>
                    <div className="legend">
                      <div className="leg-item"><div className="leg-dot" style={{background:'var(--correct)'}}></div>Answered</div>
                      <div className="leg-item"><div className="leg-dot" style={{background:'var(--skip)'}}></div>Skipped</div>
                      <div className="leg-item"><div className="leg-dot" style={{background:'var(--purple)'}}></div>Current</div>
                    </div>
                    <div className="q-nav">
                      {questions.map((q, idx) => {
                        const s = getNavState(q, idx);
                        return (
                          <button key={q._id} className={`q-btn ${s}`} onClick={() => goToQuestion(idx)}>
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                    <div className="stats-row-s">
                      <div className="stat-s"><span>Answered:</span><strong style={{color:'var(--correct)'}}>{answeredCount}</strong></div>
                      <div className="stat-s"><span>Skipped:</span><strong style={{color:'var(--skip)'}}>{skippedCount}</strong></div>
                      <div className="stat-s"><span>Total:</span><strong style={{color:'var(--white)'}}>{questions.length}</strong></div>
                    </div>
                    <button className="submit-exam-btn" onClick={requestSubmit}>Submit Exam</button>
                  </div>
                </div>
              </div>

              {/* MAIN */}
              <div className="q-main">
                {/* Timers */}
                <div className="timers">
                  <div className={`timer-card q-timer ${questionTimer <= 5 ? 'warning' : ''}`}>
                    <div className="timer-card-inner">
                      <div className="timer-label">QUESTION TIMER</div>
                      <div className="timer-val">{questionTimer}s</div>
                    </div>
                  </div>
                  <div className="timer-card t-timer">
                    <div className="timer-card-inner">
                      <div className="timer-label">TOTAL TIME LEFT</div>
                      <div className="timer-val">{formatTime(examTimer)}</div>
                    </div>
                  </div>
                </div>

                {/* Question Card */}
                <div className="q-card">
                  <div className="q-card-accent"></div>
                  <div className="q-card-body">
                    <div className="q-number-badge">{currentIndex + 1}</div>
                    <div className="q-text">{currentQuestion.question}</div>
                    <div className="options-wrap">
                      {currentQuestion.options.map((opt, i) => (
                        <div 
                          key={i} 
                          className={`option-row ${answers[currentQuestion._id] === i ? 'selected' : ''}`}
                          onClick={() => setAnswers(p => ({ ...p, [currentQuestion._id]: i }))}
                        >
                          <div className="opt-letter">{String.fromCharCode(65 + i)}</div>
                          <div className="opt-text">{opt}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Nav buttons */}
                <div className="q-footer-btns">
                  <button className="nav-btn-q btn-prev" onClick={() => goToQuestion(currentIndex - 1)} disabled={currentIndex===0}>
                    ← Previous
                  </button>
                  {currentIndex === questions.length - 1 ? (
                    <button className="nav-btn-q btn-finish" onClick={requestSubmit}>
                      Finish & Submit →
                    </button>
                  ) : (
                    <button className="nav-btn-q btn-next" onClick={goToNextQuestion}>
                      Next →
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ═══ SCREEN 3: RESULTS ═══ */}
        {result && (
          <div id="screen-results">
            <div className="results-wrap">
              {/* Score hero */}
              <div className="score-hero">
                <div className="score-main">
                  <div className="score-main-accent"></div>
                  <div className="score-main-body">
                    <div className="ring-wrap">
                      <svg viewBox="0 0 110 110" width="110" height="110">
                        <defs>
                          <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#f97316"/>
                            <stop offset="100%" stopColor="#ec4899"/>
                          </linearGradient>
                        </defs>
                        <circle className="ring-track" cx="55" cy="55" r="46"/>
                        <circle className="ring-fill" cx="55" cy="55" r="46"
                          style={{
                             strokeDasharray: 289,
                             strokeDashoffset: 289 - (289 * Math.max(result.percentage || 0, 1.5) / 100),
                             stroke: "url(#rg)"
                          }} />
                      </svg>
                      <div className="ring-label">
                        <div className="ring-pct" style={{color:'var(--orange)'}}>{Math.round(result.percentage)}%</div>
                        <div className="ring-sub">Score</div>
                      </div>
                    </div>
                    <div className="score-info">
                      <div className="score-label">Total Score</div>
                      <div className="score-val">{result.score} <span>/ {result.total}</span></div>
                      <div className="score-sub">{result.correct} correct out of {result.total}</div>
                      <div className={`score-badge ${result.percentage >= 80 ? 'badge-good' : result.percentage >= 50 ? 'badge-avg' : 'badge-low'}`}>
                        {result.percentage >= 80 ? 'Excellent! 🎉' : result.percentage >= 50 ? 'Needs Improvement' : 'Keep Practicing'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="stat-tile">
                  <div className="tile-accent" style={{background: 'linear-gradient(90deg,var(--correct),var(--teal))'}}></div>
                  <div className="tile-body">
                    <div className="tile-icon">✅</div>
                    <div className="tile-val" style={{color:'var(--correct)'}}>{result.correct}</div>
                    <div className="tile-label">Correct</div>
                  </div>
                </div>
                <div className="stat-tile">
                  <div className="tile-accent" style={{background: 'linear-gradient(90deg,var(--wrong),var(--pink))'}}></div>
                  <div className="tile-body">
                    <div className="tile-icon">❌</div>
                    <div className="tile-val" style={{color:'var(--wrong)'}}>{result.wrong}</div>
                    <div className="tile-label">Wrong</div>
                  </div>
                </div>
                <div className="stat-tile">
                  <div className="tile-accent" style={{background: 'linear-gradient(90deg,var(--skip),var(--orange))'}}></div>
                  <div className="tile-body">
                    <div className="tile-icon">⏭️</div>
                    <div className="tile-val" style={{color:'var(--skip)'}}>{result.skipped}</div>
                    <div className="tile-label">Skipped</div>
                  </div>
                </div>
                <div className="stat-tile">
                  <div className="tile-accent" style={{background: 'linear-gradient(90deg,var(--purple),var(--teal))'}}></div>
                  <div className="tile-body">
                    <div className="tile-icon">⏱️</div>
                    <div className="tile-val" style={{color:'var(--purple)'}}>{formatTime(totalTimeUsed)}</div>
                    <div className="tile-label">Total time</div>
                  </div>
                </div>
              </div>

              {/* Time per question */}
              <div className="section-card">
                <div className="section-accent" style={{background: 'linear-gradient(90deg,var(--purple),var(--teal))'}}></div>
                <div className="section-body">
                  <div className="section-title">⏱ Time per question <span className="stag">Performance</span></div>
                  <div>
                    {result.details.map((d, i) => {
                      const remaining = remainingByQuestionId[d.id];
                      const spent = remaining === undefined ? 0 : Math.max(0, questionDuration - remaining);
                      const maxT = Math.max(questionDuration, 1);
                      const w = Math.round(spent / maxT * 100);
                      const statusCls = d.pickedAnswer === null ? 'skip' : d.pickedAnswer === d.correctAnswer ? 'correct' : 'wrong';
                      return (
                         <div className="tpq-row" key={i}>
                            <div className={`tpq-num ${statusCls}-bg`}>{i+1}</div>
                            <div className="tpq-name">{d.question.substring(0,40)}{d.question.length>40?'...':''}</div>
                            <div className="tpq-bar-wrap">
                               <div className="tpq-track">
                                  <div className={`tpq-fill ${statusCls}-fill`} style={{width: `${w}%`}}></div>
                               </div>
                            </div>
                            <div className="tpq-time">{spent}s</div>
                         </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Question breakdown */}
              <div className="section-card">
                <div className="section-accent" style={{background: 'linear-gradient(90deg,var(--orange),var(--pink))'}}></div>
                <div className="section-body">
                  <div className="section-title">📋 Question breakdown
                    <span style={{fontSize:'12px', color:'var(--muted)', fontWeight:400, marginLeft:'4px'}}>(click to expand)</span>
                  </div>
                  <div className="breakdown-filters">
                    <button className={`bf-btn ${resultFilter==='all'?'active-f':''}`} onClick={()=>setResultFilter('all')}>All</button>
                    <button className={`bf-btn ${resultFilter==='correct'?'active-f':''}`} onClick={()=>setResultFilter('correct')}>Correct</button>
                    <button className={`bf-btn ${resultFilter==='wrong'?'active-f':''}`} onClick={()=>setResultFilter('wrong')}>Wrong</button>
                    <button className={`bf-btn ${resultFilter==='skipped'?'active-f':''}`} onClick={()=>setResultFilter('skipped')}>Skipped</button>
                  </div>
                  <div>
                    {result.details.map((d, i) => {
                       const isCorrect = d.pickedAnswer === d.correctAnswer;
                       const isSkip = d.pickedAnswer === null;
                       const status = isSkip ? 'skipped' : (isCorrect ? 'correct' : 'wrong');
                       if (resultFilter !== 'all' && resultFilter !== status) return null;

                       const badgeCls = isSkip ? 'sb-skip' : (isCorrect ? 'sb-correct' : 'sb-wrong');
                       const badgeTxt = isSkip ? 'Skipped' : (isCorrect ? 'Correct'  : 'Wrong');
                       const numCls = isSkip ? 'skip-bg' : (isCorrect ? 'correct-bg' : 'wrong-bg');
                       const isOpen = expandedId === d.id;

                       return (
                          <div key={i}>
                             <div className="bq-row" onClick={() => setExpandedId(p => p === d.id ? '' : d.id)}>
                               <div className={`bq-num ${numCls}`}>{i+1}</div>
                               <div className="bq-text">{d.question}</div>
                               <div className={`status-badge ${badgeCls}`}>{badgeTxt}</div>
                             </div>
                             {isOpen && (
                                <div className="bq-details">
                                   {d.options.map((opt, oIdx) => {
                                      const isOptCor = oIdx === d.correctAnswer;
                                      const isOptPik = oIdx === d.pickedAnswer;
                                      return (
                                        <div key={oIdx} className={`bq-opt ${isOptCor?'is-correct':(isOptPik?'is-picked':'')}`}>
                                          <div className="bq-opt-letter">{String.fromCharCode(65 + oIdx)}</div>
                                          <div className="bq-opt-text">{opt}</div>
                                          {isOptCor && <div className="bq-mark" style={{color:'var(--correct)'}}>✓</div>}
                                          {isOptPik && !isOptCor && <div className="bq-mark" style={{color:'var(--wrong)'}}>✕</div>}
                                        </div>
                                      )
                                   })}
                                </div>
                             )}
                          </div>
                       )
                    })}
                  </div>
                </div>
              </div>

              {/* Improvement suggestions */}
              <div className="section-card">
                <div className="section-accent" style={{background: 'linear-gradient(90deg,var(--teal),var(--purple))'}}></div>
                <div className="section-body">
                  <div className="section-title">💡 Improvement suggestions</div>
                  <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                     {result.skipped > 0 && (
                        <div className="sugg-card warn">
                           <div className="sugg-icon">⚠️</div>
                           <div>
                              <div className="sugg-title">Don't skip questions</div>
                              <div className="sugg-text">{result.skipped} question{result.skipped > 1 ? 's were':' was'} left unanswered. An educated guess is better than 0 marks.</div>
                           </div>
                        </div>
                     )}
                     {result.correct > 0 && (
                        <div className="sugg-card good">
                           <div className="sugg-icon">✅</div>
                           <div>
                              <div className="sugg-title">Good progress</div>
                              <div className="sugg-text">You answered {result.correct} correctly. Keep building consistency.</div>
                           </div>
                        </div>
                     )}
                     {result.wrong > 0 && (
                        <div className="sugg-card bad">
                           <div className="sugg-icon">📖</div>
                           <div>
                              <div className="sugg-title">Review wrong answers</div>
                              <div className="sugg-text">Go back and study the {result.wrong} question{result.wrong > 1 ? 's':''} you got wrong before retrying.</div>
                           </div>
                        </div>
                     )}
                  </div>
                </div>
              </div>

              {/* Bottom buttons */}
              <div className="results-btns">
                <button className="res-btn res-btn-retry" onClick={() => window.location.reload()}>🔄 Retry Exam</button>
                <button className="res-btn res-btn-back" onClick={() => navigate(`/dashboard/subjects/${encodeURIComponent(decodedSubject)}/topics`)}>← Back to Topics</button>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* SUBMIT MODAL */}
      {submitConfirmOpen && (
        <div className="exam-submit-overlay">
          <div className="modal-box">
            <div className="modal-accent"></div>
            <div className="modal-body">
              <div className="modal-icon">⚠️</div>
              <div className="modal-title">Submit Warning</div>
              <div className="modal-sub">Are you sure you want to submit the exam?</div>
              <div className="modal-stats">
                <div className="mstat">
                  <div className="mstat-label">Unanswered</div>
                  <div className="mstat-val" style={{color:'var(--skip)'}}>{unansweredCount}</div>
                </div>
                <div className="mstat">
                  <div className="mstat-label">Time left</div>
                  <div className="mstat-val" style={{color:'var(--teal)'}}>{formatTime(examTimer)}</div>
                </div>
              </div>
              <div className="modal-btns">
                <button className="mbtn mbtn-confirm" onClick={() => {
                   setSubmitConfirmOpen(false);
                   submit();
                }}>✓ Yes, Submit</button>
                <button className="mbtn mbtn-cancel" onClick={() => setSubmitConfirmOpen(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
