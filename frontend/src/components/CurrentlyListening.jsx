import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import spotifyService from '../services/spotifyService';

const CurrentlyListening = () => {
  const [currentlyListening, setCurrentlyListening] = useState([]);
  const [myCurrentSong, setMyCurrentSong] = useState(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedSong, setSelectedSong] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  useEffect(() => {
    fetchCurrentlyListening();
    checkSpotifyConnection();
    
    // Set up polling to refresh every 30 seconds
    const interval = setInterval(fetchCurrentlyListening, 30000);
    return () => clearInterval(interval);
  }, []);

  // Debounced search effect
  useEffect(() => {
    if (!spotifyConnected) return;
    
    const timeoutId = setTimeout(() => {
      searchSpotifyTracks(searchQuery);
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery, spotifyConnected]);

  const fetchCurrentlyListening = async () => {
    try {
      const response = await authService.get('/api/music/listening/');
      
      const userId = parseInt(localStorage.getItem('user_id'));
      const myStatus = response.data.find(item => item.user.id === userId);
      const friendsStatus = response.data.filter(item => item.user.id !== userId);
      
      setMyCurrentSong(myStatus);
      setCurrentlyListening(friendsStatus);
      setLoading(false);
    } catch (err) {
      setError('Failed to load currently listening data');
      setLoading(false);
    }
  };

  const checkSpotifyConnection = async () => {
    try {
      const status = await spotifyService.getConnectionStatus();
      setSpotifyConnected(status.connected);
    } catch (err) {
      console.error('Failed to check Spotify connection:', err);
    }
  };

  const searchSpotifyTracks = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setSearching(true);
    setSearchError(null);
    
    try {
      const results = await spotifyService.searchTracks(query, 10);
      setSearchResults(results.items || []);
    } catch (err) {
      console.error('Failed to search Spotify tracks:', err);
      setSearchError('Failed to search tracks. Please try again.');
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const updateCurrentlyListening = async () => {
    if (!selectedSong) return;
    
    try {
      // Create a song object from the selected Spotify track
      const songData = {
        title: selectedSong.name,
        artist: selectedSong.artists.map(artist => artist.name).join(', '),
        album: selectedSong.album.name,
        spotify_url: selectedSong.external_urls.spotify,
        cover_image: selectedSong.album.images[0]?.url || null
      };
      
      await authService.post('/api/music/listening/', {
        spotify_track: songData
      });
      
      setShowUpdateForm(false);
      setSelectedSong(null);
      setSearchQuery('');
      setSearchResults([]);
      fetchCurrentlyListening();
    } catch (err) {
      console.error('Failed to update currently listening:', err);
    }
  };

  const stopListening = async () => {
    try {
      await authService.delete('/api/music/listening/');
      
      setMyCurrentSong(null);
      fetchCurrentlyListening();
    } catch (err) {
      console.error('Failed to stop listening:', err);
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (loading) return <div className="loading">Loading listening activity...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="currently-listening">
      <div className="listening-header">
        <h2>🎵 Currently Listening</h2>
        <p>See what your friends are vibing to right now</p>
      </div>

      {/* My Current Status */}
      <div className="my-status-section">
        <h3>Your Status</h3>
        <div className="my-status-card">
          {myCurrentSong ? (
            <div className="current-song-display">
              <div className="song-info">
                <div className="song-cover">
                  {myCurrentSong.song.cover_image ? (
                    <img src={myCurrentSong.song.cover_image} alt="Album cover" />
                  ) : (
                    <div className="default-cover">🎵</div>
                  )}
                </div>
                <div className="song-details">
                  <h4>{myCurrentSong.song.title}</h4>
                  <p>{myCurrentSong.song.artist}</p>
                  <span className="listening-time">
                    Started {formatTimeAgo(myCurrentSong.started_at)}
                  </span>
                </div>
              </div>
              <div className="status-actions">
                <button className="btn btn-outline" onClick={() => setShowUpdateForm(true)}>
                  Change Song
                </button>
                <button className="btn btn-secondary" onClick={stopListening}>
                  Stop Listening
                </button>
              </div>
            </div>
          ) : (
            <div className="no-current-song">
              <p>You're not currently listening to anything</p>
              <button className="btn btn-primary" onClick={() => setShowUpdateForm(true)}>
                Share What You're Listening To
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Update Form */}
      {showUpdateForm && (
        <div className="update-form-overlay">
          <div className="update-form">
            <h3>What are you listening to?</h3>
            
            {!spotifyConnected ? (
              <div className="spotify-required">
                <p>Connect your Spotify account to search and share any song!</p>
                <button className="btn btn-spotify" onClick={() => window.location.href = '/profile'}>
                  🎵 Connect Spotify
                </button>
              </div>
            ) : (
              <>
                <div className="search-container">
                  <input
                    type="text"
                    placeholder="Search for any song on Spotify..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="spotify-search-input"
                  />
                  {searching && <div className="search-loading">Searching...</div>}
                  {searchError && <div className="search-error">{searchError}</div>}
                </div>
                
                {searchResults.length > 0 && (
                  <div className="search-results">
                    {searchResults.map(track => (
                      <div 
                        key={track.id} 
                        className={`search-result-item ${selectedSong?.id === track.id ? 'selected' : ''}`}
                        onClick={() => setSelectedSong(track)}
                      >
                        <div className="track-cover">
                          {track.album.images[0] ? (
                            <img src={track.album.images[0].url} alt="Album cover" />
                          ) : (
                            <div className="default-cover">🎵</div>
                          )}
                        </div>
                        <div className="track-info">
                          <h4>{track.name}</h4>
                          <p>{track.artists.map(artist => artist.name).join(', ')}</p>
                          <p className="album-name">{track.album.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {selectedSong && (
                  <div className="selected-track">
                    <h4>Selected:</h4>
                    <div className="selected-track-info">
                      <div className="track-cover">
                        {selectedSong.album.images[0] ? (
                          <img src={selectedSong.album.images[0].url} alt="Album cover" />
                        ) : (
                          <div className="default-cover">🎵</div>
                        )}
                      </div>
                      <div className="track-details">
                        <h5>{selectedSong.name}</h5>
                        <p>{selectedSong.artists.map(artist => artist.name).join(', ')}</p>
                        <p className="album-name">{selectedSong.album.name}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            
            <div className="form-actions">
              <button 
                className="btn btn-primary" 
                onClick={updateCurrentlyListening}
                disabled={!selectedSong || !spotifyConnected}
              >
                Share Now
              </button>
              <button 
                className="btn btn-outline" 
                onClick={() => {
                  setShowUpdateForm(false);
                  setSelectedSong(null);
                  setSearchQuery('');
                  setSearchResults([]);
                  setSearchError(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Friends' Activity */}
      <div className="friends-activity-section">
        <h3>Friends Activity</h3>
        {currentlyListening.length === 0 ? (
          <div className="empty-state">
            <p>None of your friends are currently sharing what they're listening to.</p>
            <p>Be the first to share your music!</p>
          </div>
        ) : (
          <div className="listening-feed">
            {currentlyListening.map(item => (
              <div key={item.id} className="listening-item">
                <div className="user-avatar">
                  {item.user.profile?.profile_picture ? (
                    <img src={item.user.profile.profile_picture} alt={item.user.username} />
                  ) : (
                    <div className="default-avatar">
                      {item.user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                
                <div className="listening-content">
                  <div className="user-info">
                    <span className="username">{item.user.username}</span>
                    <span className="listening-time">{formatTimeAgo(item.started_at)}</span>
                  </div>
                  
                  <div className="song-info">
                    <div className="song-cover">
                      {item.song.cover_image ? (
                        <img src={item.song.cover_image} alt="Album cover" />
                      ) : (
                        <div className="default-cover">🎵</div>
                      )}
                    </div>
                    <div className="song-details">
                      <h4>{item.song.title}</h4>
                      <p>{item.song.artist}</p>
                      {item.song.album && <p className="album">{item.song.album}</p>}
                    </div>
                  </div>
                  
                  {item.song.spotify_url && (
                    <div className="song-actions">
                      <a 
                        href={item.song.spotify_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-spotify"
                      >
                        🎵 Listen on Spotify
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrentlyListening;