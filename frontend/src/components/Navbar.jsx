import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "../api";
import "./Navbar.css"; // Newly added CSS file matching the design!

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [profileOpen, setProfileOpen] = useState(false);
  const [userStats, setUserStats] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // Use robust logic for getting the username
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const username = user.username || user.name || user.email?.split('@')[0] || "Student";
  const avatarText = username.slice(0, 1).toUpperCase();

  // Handle global clicks for dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close profile dropdown if clicking outside
      if (profileOpen && !event.target.closest('.custom-profile-dropdown')) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [profileOpen]);

  const logout = () => {
    localStorage.clear();
    navigate("/");
    setProfileOpen(false);
  };

  const openProfile = async () => {
    try {
      const [dsaRes, examRes] = await Promise.all([
        api.get("/dsa/progress/overall"),
        api.get("/user/exam-history")
      ]);
      setUserStats({
        dsaProgress: dsaRes.data,
        examHistory: examRes.data || []
      });
      setShowProfile(true);
      setProfileOpen(false);
    } catch (error) {
      console.error("Failed to fetch user stats:", error);
    }
  };

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
    }
    setTheme(savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', newTheme);
  };

  const isAuthPage = location.pathname === "/";

  // New logic for seamless background blending on dark pages
  const isDarkPage = 
    location.pathname.includes("/dashboard/dsa") || 
    location.pathname.includes("/dashboard/topic") ||
    location.pathname.includes("/dashboard/subjects") ||
    location.pathname.includes("/dashboard/exam");

  if (isAuthPage) return null;

  return (
    <>
      <nav className={`custom-nav ${isDarkPage ? 'nav-seamless-dark' : ''}`}>
        <div className="custom-nav-logo" onClick={() => navigate("/dashboard")}>
          <span className="nav-logo-dot"></span><span className="grad">CodeToCore</span>
        </div>

        <div className="nav-center-pills">
          <div className={`nav-pill ${location.pathname.includes("/dashboard/dsa") || location.pathname.includes("/dashboard/topic") ? "active" : ""}`} onClick={() => navigate("/dashboard/dsa")}>DSA Sheets</div>
          <div className={`nav-pill ${location.pathname.includes("/dashboard/subjects") || location.pathname.includes("/dashboard/exam") ? "active" : ""}`} onClick={() => navigate("/dashboard/subjects")}>Core Exams</div>
        </div>
        
        <div className="custom-nav-right">
          {location.pathname.includes("/topic/") ? (
            <button onClick={() => navigate("/dashboard/dsa")} className="btn-nav-dark">
              ← Back to DSA Sheets
            </button>
          ) : location.pathname !== "/dashboard" && location.pathname !== "/" ? (
            <button onClick={() => navigate("/dashboard")} className="btn-nav-dark">
              ← Back to Dashboard
            </button>
          ) : null}

          <div className="streak-badge">🔥 {user.streakCount || 0}-day streak</div>
          
          <button 
            id="themeToggle" 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: theme === 'light' ? '#f3f4f6' : 'rgba(255,255,255,0.08)',
              border: theme === 'light' ? '1px solid #e5e7eb' : '1px solid rgba(255,255,255,0.15)',
              color: '#f97316',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
              marginRight: '4px'
            }}
          >
            {theme === 'light' ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            )}
          </button>
          
          <div className="custom-profile-dropdown">
            <div className="custom-avatar" onClick={() => setProfileOpen(!profileOpen)}>
              {avatarText}
            </div>

            {profileOpen && (
              <div className="custom-profile-menu">
                <div className="custom-profile-header">
                  <div className="custom-profile-info">
                    <strong>{username}</strong>
                    <p>{user.role === "admin" ? "Administrator" : "Student"}</p>
                  </div>
                </div>
                <div className="custom-profile-actions">
                  <button onClick={openProfile}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
                    </svg>
                    Profile
                  </button>
                  <button onClick={logout}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-1.41-1.41z"/>
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Preserve existing modal intact as it was */}
      {showProfile && userStats && (
        <div className="modal-overlay" onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowProfile(false);
          }
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Profile</h2>
              <button className="close-button" onClick={() => setShowProfile(false)}>×</button>
            </div>
            
            <div className="profile-details">
              <div className="profile-info-card">
                <div className="profile-avatar-large">{avatarText}</div>
                <div className="user-info">
                  <h3>{username}</h3>
                  <p>{user.role === "admin" ? "Administrator" : "Student"}</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <h4>DSA Progress</h4>
                  <div className="progress-info">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${userStats.dsaProgress.percentage}%` }}
                      />
                    </div>
                    <p>{userStats.dsaProgress.solved} / {userStats.dsaProgress.total} Questions</p>
                    <p>{userStats.dsaProgress.percentage}% Complete</p>
                  </div>
                </div>

                <div className="stat-card">
                  <h4>Exam History</h4>
                  <div className="exam-info">
                    <p>Total Exams: {userStats.examHistory.length}</p>
                    {userStats.examHistory.length > 0 && (
                      <div className="exam-list">
                        {userStats.examHistory.slice(0, 5).map((exam, index) => (
                          <div key={index} className="exam-item">
                            <span>{exam.subject}</span>
                            <span>{exam.score}%</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
