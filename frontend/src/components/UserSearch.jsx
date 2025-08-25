import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const UserSearch = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [trendingUsers, setTrendingUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchPerformed, setSearchPerformed] = useState(false);

  useEffect(() => {
    fetchTrendingUsers();
  }, []);

  const fetchTrendingUsers = async () => {
    try {
      const response = await authService.get('/api/music/discover/users/');
      // Take first 6 users as "trending"
      setTrendingUsers(response.data.slice(0, 6));
    } catch (err) {
      console.error('Failed to fetch trending users:', err);
    }
  };

  const searchUsers = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearchPerformed(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await authService.get(`/api/music/search/users/?q=${encodeURIComponent(query)}`);
      setSearchResults(response.data);
      setSearchPerformed(true);
    } catch (err) {
      setError('Failed to search users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Debounce search
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      searchUsers(query);
    }, 300);
  };

  const sendFriendRequest = async (userId) => {
    try {
      await authService.post('/api/music/friends/request/', {
        to_user: userId
      });
      
      // Update the user in both search results and trending users
      const updateUser = (user) => {
        if (user.id === userId) {
          return { ...user, friend_request_sent: true };
        }
        return user;
      };
      
      setSearchResults(prev => prev.map(updateUser));
      setTrendingUsers(prev => prev.map(updateUser));
    } catch (err) {
      console.error('Failed to send friend request:', err);
    }
  };

  const addToFavorites = async (userId) => {
    try {
      await authService.post('/api/favorites/', {
        favorite_type: 'user',
        user_favorite: userId
      });
      
      // Update the user in both search results and trending users
      const updateUser = (user) => {
        if (user.id === userId) {
          return { ...user, is_favorited: true };
        }
        return user;
      };
      
      setSearchResults(prev => prev.map(updateUser));
      setTrendingUsers(prev => prev.map(updateUser));
    } catch (err) {
      console.error('Failed to add to favorites:', err);
    }
  };

  const renderUserCard = (user) => (
    <div key={user.id} className="user-search-card">
      <div className="user-avatar">
        {user.profile?.profile_picture ? (
          <img src={`http://127.0.0.1:8000${user.profile.profile_picture}`} alt={user.username} />
        ) : (
          <div className="default-avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      
      <div className="user-info">
        <h4>{user.username}</h4>
        
        {user.profile?.bio && (
          <p className="bio">{user.profile.bio}</p>
        )}
        
        {user.profile?.favorite_genres && (
          <div className="music-genres">
            {user.profile.favorite_genres.split(',').slice(0, 3).map((genre, idx) => (
              <span key={idx} className="genre-tag">{genre.trim()}</span>
            ))}
          </div>
        )}
        
        <div className="user-stats">
          <span className="stat">
            <strong>{user.vibes_count || 0}</strong> vibes
          </span>
          <span className="stat">
            <strong>{user.friends_count || 0}</strong> friends
          </span>
        </div>
      </div>
      
      <div className="user-actions">
        {!user.friend_request_sent ? (
          <button 
            className="btn btn-primary"
            onClick={() => sendFriendRequest(user.id)}
          >
            Add Friend
          </button>
        ) : (
          <button className="btn btn-disabled" disabled>
            Request Sent
          </button>
        )}
        
        {!user.is_favorited ? (
          <button 
            className="btn btn-outline"
            onClick={() => addToFavorites(user.id)}
          >
            ⭐ Favorite
          </button>
        ) : (
          <button className="btn btn-outline" disabled>
            ⭐ Favorited
          </button>
        )}
        
        <button 
          className="btn btn-outline"
          onClick={() => navigate(`/profile/${user.id}`)}
        >
          View Profile
        </button>
      </div>
    </div>
  );

  return (
    <div className="user-search">
      <div className="search-header">
        <h2>Discover Music Lovers</h2>
        <p>Find and connect with people who share your musical passion</p>
      </div>

      <div className="search-bar">
        <div className="search-input-container">
          <input
            type="text"
            placeholder="Search for users by name or username..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="search-input"
          />
          <div className="search-icon">🔍</div>
        </div>
      </div>

      {loading && (
        <div className="loading">Searching users...</div>
      )}

      {error && (
        <div className="error">{error}</div>
      )}

      {searchPerformed && (
        <div className="search-results-section">
          <h3>Search Results ({searchResults.length})</h3>
          {searchResults.length === 0 ? (
            <div className="empty-state">
              <p>No users found matching "{searchQuery}"</p>
              <p>Try searching with different keywords</p>
            </div>
          ) : (
            <div className="users-grid">
              {searchResults.map(renderUserCard)}
            </div>
          )}
        </div>
      )}

      {!searchPerformed && (
        <div className="trending-section">
          <h3>🔥 Trending Users</h3>
          <p>Popular music lovers you might want to connect with</p>
          
          {trendingUsers.length === 0 ? (
            <div className="empty-state">
              <p>No trending users available right now</p>
            </div>
          ) : (
            <div className="users-grid">
              {trendingUsers.map(renderUserCard)}
            </div>
          )}
        </div>
      )}

      <div className="search-tips">
        <h4>💡 Search Tips</h4>
        <ul>
          <li>Search by username, first name, or last name</li>
          <li>Use partial names to find more results</li>
          <li>Check out trending users for popular connections</li>
          <li>Add users to favorites to easily find them later</li>
        </ul>
      </div>
    </div>
  );
};

export default UserSearch;