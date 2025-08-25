import React, { useState, useEffect } from 'react';
import spotifyService from '../services/spotifyService';
import './SpotifyConnect.css';

const SpotifyConnect = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [spotifyUsername, setSpotifyUsername] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  const [timeRange, setTimeRange] = useState('medium_term');

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  useEffect(() => {
    if (isConnected && !stats) {
      loadStats();
    }
  }, [isConnected]);

  const checkConnectionStatus = async () => {
    try {
      setIsLoading(true);
      const status = await spotifyService.getConnectionStatus();
      setIsConnected(status.connected);
      setSpotifyUsername(status.username || '');
    } catch (error) {
      console.error('Error checking Spotify status:', error);
      setError('Failed to check Spotify connection status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      setError('');
      const result = await spotifyService.connectSpotify();
      setIsConnected(true);
      setSpotifyUsername(result.spotify_username);
      setError('');
    } catch (error) {
      console.error('Error connecting to Spotify:', error);
      setError(error.message || 'Failed to connect to Spotify');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setIsLoading(true);
      await spotifyService.disconnect();
      setIsConnected(false);
      setSpotifyUsername('');
      setStats(null);
      setShowStats(false);
      setError('');
    } catch (error) {
      console.error('Error disconnecting from Spotify:', error);
      setError('Failed to disconnect from Spotify');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      setIsLoading(true);
      console.log('Loading Spotify stats...');
      const statsData = await spotifyService.getStats();
      console.log('Received stats data:', statsData);
      
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
      setError('Failed to load Spotify statistics');
    } finally {
      setIsLoading(false);
    }
  };

  const formatArtists = (artists) => {
    return artists.map(artist => artist.name).join(', ');
  };

  if (isLoading && !stats) {
    return (
      <div className="spotify-connect loading">
        <div className="loading-spinner"></div>
        <p>Loading Spotify connection status...</p>
      </div>
    );
  }

  return (
    <div className="spotify-container">
      <div className="spotify-connect">
        {error && <div className="error-message">{error}</div>}

        {!isConnected ? (
          <div className="spotify-disconnected">
            <div className="spotify-info">
              <h3>Connect Your Spotify Account</h3>
              <p>Link your Spotify account to see your listening statistics, top artists, and recently played tracks.</p>
              <ul>
                <li>View your top artists and tracks</li>
                <li>See your recently played music</li>
                <li>Get personalized music insights</li>
                <li>Share your music taste with friends</li>
              </ul>
            </div>
            <button 
              onClick={handleConnect} 
              disabled={isConnecting}
              className="spotify-connect-btn"
            >
              {isConnecting ? (
                <>
                  <div className="loading-spinner small"></div>
                  Connecting...
                </>
              ) : (
                <>
                  <span className="spotify-icon">🎵</span>
                  Connect to Spotify
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="spotify-profile">
            <div className="spotify-header">
              <div className="spotify-user-info">
              </div>
              <div className="spotify-actions">
                <button onClick={handleDisconnect} className="disconnect-btn">
                  Disconnect
                </button>
              </div>
            </div>

            <div className="spotify-stats">
              {isLoading ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Loading your Spotify statistics...</p>
                </div>
              ) : (
                <div className="stats-content">
                  {/* Time Range Selector */}
                  <div className="time-range-selector">
                    <div className="time-range-buttons">
                      <button 
                        className={`time-range-btn ${timeRange === 'short_term' ? 'active' : ''}`}
                        onClick={() => setTimeRange('short_term')}
                      >
                        4 Weeks
                      </button>
                      <button 
                        className={`time-range-btn ${timeRange === 'medium_term' ? 'active' : ''}`}
                        onClick={() => setTimeRange('medium_term')}
                      >
                        6 Months
                      </button>
                      <button 
                        className={`time-range-btn ${timeRange === 'long_term' ? 'active' : ''}`}
                        onClick={() => setTimeRange('long_term')}
                      >
                        All Time
                      </button>
                    </div>
                  </div>

                  {/* Top Artists */}
                  <div className="stats-section">
                    <h3>Top Artists</h3>
                    <div className="artists-grid">
                      {stats && stats.top_artists && stats.top_artists[timeRange] && stats.top_artists[timeRange].items && stats.top_artists[timeRange].items.length > 0 ? (
                        stats.top_artists[timeRange].items.slice(0, 10).map((artist, index) => (
                          <div key={artist.id} className="artist-card">
                            <div className="rank-badge">{index + 1}</div>
                            <img 
                              src={artist.images[0]?.url || '/music-note.svg'} 
                              alt={artist.name}
                              className="artist-avatar"
                            />
                            <span className="artist-name">{artist.name}</span>
                          </div>
                        ))
                      ) : (
                        <div className="no-data">No top artists data available for this time period</div>
                      )}
                    </div>
                  </div>

                  {/* Top Albums */}
                  <div className="stats-section">
                    <h3>Top Albums</h3>
                    <div className="albums-grid">
                      {stats && stats.top_albums && stats.top_albums[timeRange] && stats.top_albums[timeRange].items && stats.top_albums[timeRange].items.length > 0 ? (
                        stats.top_albums[timeRange].items.slice(0, 10).map((album, index) => (
                          <div key={album.id} className="album-card">
                            <span className="rank">#{index + 1}</span>
                            <img 
                              src={album.images[0]?.url || '/music-note.svg'} 
                              alt={album.name}
                              className="album-image"
                            />
                            <div className="album-info">
                              <span className="album-name">{album.name}</span>
                              <span className="album-artist">
                                {album.artists.map(artist => artist.name).join(', ')}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="no-data">No top albums data available for this time period</div>
                      )}
                    </div>
                  </div>

                  {/* Top Tracks */}
                  <div className="stats-section">
                    <h3>Top Tracks</h3>
                    <div className="tracks-grid">
                      {stats && stats.top_tracks && stats.top_tracks[timeRange] && stats.top_tracks[timeRange].items && stats.top_tracks[timeRange].items.length > 0 ? (
                        stats.top_tracks[timeRange].items.slice(0, 10).map((track, index) => (
                          <div key={track.id} className="track-card">
                            <span className="rank">#{index + 1}</span>
                            <img 
                              src={track.album.images[0]?.url || '/music-note.svg'} 
                              alt={track.name}
                              className="track-image"
                            />
                            <div className="track-info">
                              <span className="track-name">{track.name}</span>
                              <span className="track-album">
                                {track.artists.map(artist => artist.name).join(', ')} • {track.album.name}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="no-data">No top tracks data available for this time period</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpotifyConnect;