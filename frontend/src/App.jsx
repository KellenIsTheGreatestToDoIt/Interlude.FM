import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import MusicMatching from './components/MusicMatching'
import Navbar from './components/Navbar'

import Statistics from './components/Statistics'
import UserProfile from './components/UserProfile'
import EditProfile from './components/EditProfile'
import Friends from './components/Friends'
import CurrentlyListening from './components/CurrentlyListening'
import UserSearch from './components/UserSearch'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = () => {
      const token = localStorage.getItem('token')
      console.log('Token in localStorage:', token)
      if (token) {
        setIsAuthenticated(true)
        // In a real app, you would verify the token with the backend
        const userData = localStorage.getItem('user')
        console.log('User data in localStorage:', userData)
        if (userData) {
          setUser(JSON.parse(userData))
        }
      }
    }
    
    checkAuth()
  }, [])

  const handleLogin = (userData) => {
    console.log('Login handler called with:', userData)
    setIsAuthenticated(true)
    setUser(userData)
    // Token is already set by authService, don't override it
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  console.log('App render - isAuthenticated:', isAuthenticated)
  console.log('App render - user:', user)

  return (
    <div className="app">
      <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
      <div className="container">
        <Routes>
          <Route 
            path="/" 
            element={isAuthenticated ? <Statistics /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/login" 
            element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/register" 
            element={!isAuthenticated ? <Register /> : <Navigate to="/" />} 
          />
          <Route 
            path="/discover" 
            element={isAuthenticated ? <MusicMatching /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/friends" 
            element={isAuthenticated ? <Friends /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/listening" 
            element={isAuthenticated ? <CurrentlyListening /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/search" 
            element={isAuthenticated ? <UserSearch /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/profile/:userId?" 
            element={isAuthenticated ? <UserProfile /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/edit-profile" 
            element={isAuthenticated ? <EditProfile /> : <Navigate to="/login" />} 
          />

        </Routes>
      </div>
    </div>
  )
}

export default App