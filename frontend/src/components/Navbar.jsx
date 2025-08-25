import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

function Navbar({ isAuthenticated, onLogout }) {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const isActiveLink = (path) => {
    if (path === '/' && location.pathname === '/') return true
    if (path !== '/' && location.pathname.startsWith(path)) return true
    return false
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎵</span>
          <span className="logo-text">Interlude.fm</span>
        </Link>
        
        {/* Mobile menu button */}
        <button 
          className="mobile-menu-btn"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}></span>
        </button>

        {/* Profile Icon */}
        {isAuthenticated && (
          <div className="navbar-right">
            <Link 
              to="/profile" 
              className={`profile-icon-btn ${isActiveLink('/profile') ? 'active' : ''}`}
              title="Profile"
            >
              <span className="profile-icon">👤</span>
            </Link>
          </div>
        )}

        <div className={`navbar-links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          {isAuthenticated ? (
            <>

              <Link 
                to="/discover" 
                className={`navbar-link ${isActiveLink('/discover') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">🔍</span>
                <span>Discover</span>
              </Link>
              <Link 
                to="/search" 
                className={`navbar-link ${isActiveLink('/search') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">👤</span>
                <span>Search Users</span>
              </Link>
              <Link 
                to="/friends" 
                className={`navbar-link ${isActiveLink('/friends') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">👥</span>
                <span>Friends</span>
              </Link>
              <Link 
                to="/listening" 
                className={`navbar-link ${isActiveLink('/listening') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">🎧</span>
                <span>Listening</span>
              </Link>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className={`navbar-link ${isActiveLink('/login') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">🔑</span>
                <span>Login</span>
              </Link>
              <Link 
                to="/register" 
                className={`navbar-link ${isActiveLink('/register') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="link-icon">📝</span>
                <span>Register</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar