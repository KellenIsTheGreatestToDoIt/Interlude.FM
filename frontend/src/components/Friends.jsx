import React, { useState, useEffect } from 'react';
import authService from '../services/authService';

const Friends = () => {
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [suggestedFriends, setSuggestedFriends] = useState([]);
  const [activeTab, setActiveTab] = useState('friends');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFriendsData();
  }, []);

  const fetchFriendsData = async () => {
    try {
      // Fetch accepted friends
      const friendsResponse = await authService.get('/api/music/friends/?status=accepted');
      setFriends(friendsResponse.data);

      // Fetch pending friend requests
      const pendingResponse = await authService.get('/api/music/friends/?status=pending');
      setPendingRequests(pendingResponse.data);

      // Fetch suggested friends
      const suggestedResponse = await authService.get('/api/music/friends/suggested/');
      setSuggestedFriends(suggestedResponse.data);

      setLoading(false);
    } catch (err) {
      setError('Failed to load friends data');
      setLoading(false);
    }
  };

  const acceptFriendRequest = async (requestId) => {
    try {
      await authService.post(`/api/music/friends/accept/${requestId}/`, {});
      
      // Refresh the data
      fetchFriendsData();
    } catch (err) {
      console.error('Failed to accept friend request:', err);
    }
  };

  const sendFriendRequest = async (userId) => {
    try {
      await authService.post('/api/music/friends/request/', {
        to_user: userId
      });
      
      // Remove from suggested friends
      setSuggestedFriends(prev => prev.filter(user => user.id !== userId));
    } catch (err) {
      console.error('Failed to send friend request:', err);
    }
  };

  const renderUserCard = (user, actionButton) => (
    <div key={user.id} className="friend-card">
      <div className="friend-avatar">
        {user.profile?.profile_picture ? (
          <img src={`http://127.0.0.1:8000${user.profile.profile_picture}`} alt={user.username} />
        ) : (
          <div className="default-avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      
      <div className="friend-info">
        <h4>{user.username}</h4>
        
        {user.profile?.favorite_genres && (
          <div className="music-genres">
            {user.profile.favorite_genres.split(',').slice(0, 3).map((genre, idx) => (
              <span key={idx} className="genre-tag">{genre.trim()}</span>
            ))}
          </div>
        )}
        
        {user.profile?.bio && (
          <p className="bio">{user.profile.bio}</p>
        )}
      </div>
      
      <div className="friend-actions">
        {actionButton}
      </div>
    </div>
  );

  if (loading) return <div className="loading">Loading friends...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="friends-container">
      <div className="friends-header">
        <h2>Friends & Connections</h2>
        
        <div className="friends-tabs">
          <button 
            className={`tab ${activeTab === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveTab('friends')}
          >
            Friends ({friends.length})
          </button>
          <button 
            className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            Requests ({pendingRequests.length})
          </button>
          <button 
            className={`tab ${activeTab === 'suggested' ? 'active' : ''}`}
            onClick={() => setActiveTab('suggested')}
          >
            Suggested ({suggestedFriends.length})
          </button>
        </div>
      </div>

      <div className="friends-content">
        {activeTab === 'friends' && (
          <div className="friends-list">
            {friends.length === 0 ? (
              <div className="empty-state">
                <h3>No friends yet</h3>
                <p>Start connecting with people who share your music taste!</p>
              </div>
            ) : (
              friends.map(friendship => {
                const friend = friendship.from_user.id === parseInt(localStorage.getItem('user_id')) 
                  ? friendship.to_user 
                  : friendship.from_user;
                
                return renderUserCard(friend, 
                  <button className="btn btn-outline">
                    View Profile
                  </button>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="requests-list">
            {pendingRequests.length === 0 ? (
              <div className="empty-state">
                <h3>No pending requests</h3>
                <p>Friend requests will appear here.</p>
              </div>
            ) : (
              pendingRequests.map(request => 
                renderUserCard(request.from_user, 
                  <div className="request-buttons">
                    <button 
                      className="btn btn-primary"
                      onClick={() => acceptFriendRequest(request.id)}
                    >
                      Accept
                    </button>
                    <button className="btn btn-outline">
                      Decline
                    </button>
                  </div>
                )
              )
            )}
          </div>
        )}

        {activeTab === 'suggested' && (
          <div className="suggested-list">
            {suggestedFriends.length === 0 ? (
              <div className="empty-state">
                <h3>No suggestions available</h3>
                <p>We'll suggest friends based on your music preferences.</p>
              </div>
            ) : (
              suggestedFriends.map(user => 
                renderUserCard(user, 
                  <button 
                    className="btn btn-primary"
                    onClick={() => sendFriendRequest(user.id)}
                  >
                    Add Friend
                  </button>
                )
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Friends;