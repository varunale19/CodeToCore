import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ username: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const canvasRef = useRef(null);
  const cardRef = useRef(null);

  // Clear form on component mount to ensure empty fields
  useEffect(() => {
    setForm({ username: "", password: "", confirmPassword: "" });
  }, []);

  // ----------------------------------------
  // PART 1: React API Logistics (Restored)
  // ----------------------------------------
  const resetFeedback = () => {
    setError("");
    setMessage("");
  };

  const submitSignIn = async (e) => {
    e.preventDefault();
    resetFeedback();
    try {
      const { data } = await api.post("/auth/login", { 
        username: form.username, 
        password: form.password 
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      if (data.user.role === "admin") navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const submitSignUp = async (e) => {
    e.preventDefault();
    resetFeedback();
    
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    try {
      // Register the user
      const { data } = await api.post("/auth/register", { 
        username: form.username,
        password: form.password
      });
      
      // Auto-login after successful registration
      const loginData = await api.post("/auth/login", { 
        username: form.username, 
        password: form.password 
      });
      
      // Store token and user info
      localStorage.setItem("token", loginData.data.token);
      localStorage.setItem("user", JSON.stringify(loginData.data.user));
      
      // Redirect to appropriate dashboard
      if (loginData.data.user.role === "admin") navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };


  // ----------------------------------------
  // PART 2: Vanilla Effects Ported to React Hooks
  // ----------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height;
    let animationFrameId;

    const resize = () => {
      // Need to adjust it inside the wrapper boundary not whole window if wrapped, but window is fine here
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    
    window.addEventListener("resize", resize);
    resize();

    const colors = ["#f97316", "#a855f7", "#ec4899", "#14b8a6"];
    const PARTICLE_COUNT = 160;
    const particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.5 + 0.5,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            phase: Math.random() * Math.PI * 2,
            phaseSpeed: Math.random() * 0.02 + 0.01
        });
    }

    const orbs = [
        { anchorX: 0.2, anchorY: 0.3, radius: 300, color: [249, 115, 22], phase: 0, speed: 0.002 },
        { anchorX: 0.8, anchorY: 0.7, radius: 400, color: [168, 85, 247], phase: 2, speed: 0.0015 },
        { anchorX: 0.5, anchorY: 0.5, radius: 350, color: [20, 184, 166], phase: 4, speed: 0.0018 }
    ];

    let time = 0;

    const animate = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = "screen";

        time += 1;
        orbs.forEach(orb => {
            const baseX = width * orb.anchorX;
            const baseY = height * orb.anchorY;

            const x = baseX + Math.sin(time * orb.speed + orb.phase) * 100;
            const y = baseY + Math.cos(time * orb.speed + orb.phase) * 50;

            const gradient = ctx.createRadialGradient(x, y, 0, x, y, orb.radius);
            gradient.addColorStop(0, `rgba(${orb.color[0]}, ${orb.color[1]}, ${orb.color[2]}, 0.15)`);
            gradient.addColorStop(1, `rgba(${orb.color[0]}, ${orb.color[1]}, ${orb.color[2]}, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, orb.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.globalCompositeOperation = "source-over";

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            p.phase += p.phaseSpeed;
            const opacity = (Math.sin(p.phase) + 1) / 2 * 0.8 + 0.2; 

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = opacity;
            ctx.fill();
        });

        ctx.globalAlpha = 1.0;
        animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    card.style.transition = "none";
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
    card.style.transition = "transform 0.5s ease-out";
  };

  return (
    <div className="login-page-wrapper">
      <canvas id="particle-canvas" ref={canvasRef}></canvas>

      <div className="container">
        {/* Left Panel */}
        <div className="left-panel">
            <div className="tagline">Your placement companion</div>
            <h1 className="hero-heading">
                Interview Ready.<br />
                <span className="gradient-text">From Code</span><br />
                <span className="gradient-text">to Concepts.</span>
            </h1>
            
            <div className="features-list">
                <div className="feature-card">
                    <div className="dot dot-orange"></div>
                    <p className="feature-text">
                        One platform. Everything you need — from <strong>cracking DSA rounds</strong> to acing <strong>core subject interviews</strong>, all in one focused space.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="dot dot-purple"></div>
                    <p className="feature-text">
                        Practice the <strong>most asked Data Structures & Algorithm problems</strong> handpicked from real tech interview experiences.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="dot dot-teal"></div>
                    <p className="feature-text">
                        Challenge yourself with <strong>MCQ exams on OS, DBMS, Networks & OOPs</strong> — designed to mirror actual interview question patterns.
                    </p>
                </div>
                <div className="feature-card">
                    <div className="dot dot-pink"></div>
                    <p className="feature-text">
                        Know where you stand, fix what's weak, and walk into every interview <strong>sharp, confident, and fully prepared.</strong>
                    </p>
                </div>
            </div>
        </div>

        {/* Right Panel */}
        <div className="right-panel">
            <div 
              className="login-card" 
              ref={cardRef} 
              onMouseMove={handleMouseMove} 
              onMouseLeave={handleMouseLeave}
            >
                <div className="top-accent"></div>
                
                <div className="tab-switcher">
                    <button 
                      className={mode === "signin" ? "tab-btn active" : "tab-btn"} 
                      onClick={() => { setMode("signin"); resetFeedback(); }}
                      type="button"
                    >
                        Sign In
                    </button>
                    <button 
                      className={mode === "signup" ? "tab-btn active" : "tab-btn"} 
                      onClick={() => { setMode("signup"); resetFeedback(); setForm({ username: "", password: "", confirmPassword: "" }); setShowPassword(false); setShowConfirmPassword(false); }}
                      type="button"
                    >
                        Sign Up
                    </button>
                </div>

                {/* Sign In Form */}
                <div className={mode === "signin" ? "form-container active" : "form-container"}>
                    <form onSubmit={submitSignIn}>
                        <div className="input-group">
                            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            <input 
                              type="text" 
                              placeholder="Username" 
                              required 
                              name="login-username"
                              autoComplete="off"
                              autoCorrect="off"
                              autoCapitalize="off"
                              spellCheck="false"
                              data-form-type="login"
                              value={form.username}
                              onChange={(e) => setForm({...form, username: e.target.value})}
                              onFocus={() => setForm({...form, username: ""})}
                            />
                        </div>
                        <div className="input-group">
                            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            <input 
                              type={showPassword ? "text" : "password"} 
                              placeholder="Password" 
                              required 
                              autoComplete="new-password"
                              value={form.password}
                              onChange={(e) => setForm({...form, password: e.target.value})}
                            />
                            <button 
                              type="button" 
                              className="password-toggle" 
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 0 5.06 5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1 1-5.83 1.84 3 3 0 0 1 5.83-1.84"/></svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              )}
                            </button>
                        </div>
                        <a href="#" className="forgot-password">Forgot password?</a>
                        <button type="submit" className="gradient-btn">Sign In &rarr;</button>
                        
                        {error && mode === "signin" && <div className="api-error">{error}</div>}
                        {message && mode === "signin" && <div className="api-success">{message}</div>}

                        <div className="bottom-note">
                            Don't have an account? <span className="switch-link" onClick={() => { setMode("signup"); resetFeedback(); }}>Sign Up</span>
                        </div>
                    </form>
                </div>

                {/* Sign Up Form */}
                <div className={mode === "signup" ? "form-container active" : "form-container"}>
                    <form onSubmit={submitSignUp}>
                        <div className="input-group">
                            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            <input 
                              type="text" 
                              placeholder="Full Name / Username" 
                              required 
                              value={form.username}
                              onChange={(e) => setForm({...form, username: e.target.value})}
                            />
                        </div>
                        <div className="input-group">
                            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            <input 
                              type={showConfirmPassword ? "text" : "password"} 
                              placeholder="Confirm Password" 
                              required 
                              value={form.confirmPassword}
                              onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                            />
                            <button 
                              type="button" 
                              className="password-toggle" 
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              {showConfirmPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 0 5.06 5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1 1-5.83 1.84 3 3 0 0 1 5.83-1.84"/></svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              )}
                            </button>
                        </div>
                        <div className="input-group">
                            <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            <input 
                              type={showPassword ? "text" : "password"} 
                              placeholder="Password" 
                              required 
                              value={form.password}
                              onChange={(e) => setForm({...form, password: e.target.value})}
                            />
                            <button 
                              type="button" 
                              className="password-toggle" 
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 0 5.06 5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1 1-5.83 1.84 3 3 0 0 1 5.83-1.84"/></svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              )}
                            </button>
                        </div>
                        <button type="submit" className="gradient-btn">Create Account &rarr;</button>

                        {error && mode === "signup" && <div className="api-error">{error}</div>}
                        {message && mode === "signup" && <div className="api-success">{message}</div>}

                        <div className="bottom-note">
                            Already have an account? <span className="switch-link" onClick={() => { setMode("signin"); resetFeedback(); }}>Sign In</span>
                        </div>
                    </form>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
