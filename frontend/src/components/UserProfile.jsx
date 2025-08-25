import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import SpotifyConnect from './SpotifyConnect';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [friendshipStatus, setFriendshipStatus] = useState(null);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  
  // If no userId is provided, use current user's ID
  const targetUserId = userId || currentUser.id;

  useEffect(() => {
    if (targetUserId) {
      fetchUserProfile();

      if (userId) { // Only check friendship status for other users
        checkFriendshipStatus();
      }
    }
  }, [targetUserId, userId, location.key]); // Add location.key to refresh when navigating back

  const fetchUserProfile = async () => {
    try {
      const response = await authService.get(`/api/users/${targetUserId}/`);
      setUser(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load user profile');
      setLoading(false);
    }
  };



  const checkFriendshipStatus = async () => {
    try {
      const response = await authService.get('/api/music/friends/');
      
      const friendship = response.data.find(f => 
        (f.from_user.id == targetUserId || f.to_user.id == targetUserId)
      );
      
      setFriendshipStatus(friendship?.status || null);
    } catch (err) {
      console.error('Failed to check friendship status:', err);
    }
  };

  const sendFriendRequest = async () => {
    try {
      await authService.post('/api/music/friends/request/', {
        to_user: targetUserId
      });
      setFriendshipStatus('pending');
    } catch (err) {
      console.error('Failed to send friend request:', err);
    }
  };

  const addToFavorites = async () => {
    try {
      await authService.post('/api/favorites/', {
        favorite_type: 'user',
        favorite_user: targetUserId
      });
      alert('User added to favorites!');
    } catch (err) {
      console.error('Failed to add to favorites:', err);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!user) return <div className="error">User not found</div>;

  const isOwnProfile = currentUser.id == targetUserId;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="user-profile">
      <div className="profile-header">
        <div className="profile-info">
          <div className="profile-picture">
            {user.profile?.profile_picture ? (
              <img src={`http://127.0.0.1:8000${user.profile.profile_picture}`} alt={user.username} />
            ) : (
              <div className="default-avatar">{user.username.charAt(0).toUpperCase()}</div>
            )}
          </div>
          
          <div className="user-details">
            <h1>{user.username}</h1>
            
            {isOwnProfile && (
              <button className="btn btn-edit-profile" onClick={() => navigate('/edit-profile')}>
                ✏️ Edit Profile
              </button>
            )}
            
            {user.profile?.bio && (
              <p className="bio">{user.profile.bio}</p>
            )}
            
            {user.profile?.favorite_genres && (
              <div className="favorite-genres">
                <strong>Favorite Genres:</strong> {user.profile.favorite_genres}
              </div>
            )}
            
            {user.profile?.music_discovery_preference && (
              <div className="music-preference">
                <strong>Music Style:</strong> {user.profile.music_discovery_preference}
              </div>
            )}
          </div>
        </div>
        
        <div className="profile-actions">
          {!isOwnProfile ? (
            <>
              {friendshipStatus === null && (
                <button className="btn btn-primary" onClick={sendFriendRequest}>
                  Add Friend
                </button>
              )}
              {friendshipStatus === 'pending' && (
                <button className="btn btn-secondary" disabled>
                  Request Sent
                </button>
              )}
              {friendshipStatus === 'accepted' && (
                <button className="btn btn-success" disabled>
                  Friends ✓
                </button>
              )}
              <button className="btn btn-outline" onClick={addToFavorites}>
                ⭐ Favorite
              </button>
            </>
          ) : (
            <button className="btn btn-logout" onClick={handleLogout}>
              <span className="logout-icon">🚪</span>
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
      
      <div className="profile-content">
        <div className="profile-stats">
          {/* Add stats like friends count, favorites, etc. */}
        </div>
        
        {/* Spotify Integration - Only for current user's profile */}
        {!userId && (
          <div className="spotify-section">
            <SpotifyConnect />
          </div>
        )}
        

      </div>
    </div>
  );
};

export default UserProfile;