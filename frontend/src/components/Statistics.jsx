import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';

const Statistics = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await authService.get('/api/music/statistics/');
      setStatistics(response.data);
    } catch (error) {
      setError('Failed to fetch statistics');
      console.error('Statistics error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) return <div className="loading">Loading your music statistics...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!statistics) return <div className="error">No statistics available</div>;

  return (
    <div className="statistics-container">
      <div className="statistics-header">
        <h2>📊 Your Music Statistics</h2>
        <p>Discover your listening patterns and favorite music</p>
      </div>

      {/* Overview Cards */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">🎵</div>
          <div className="stat-content">
            <h3>{statistics.total_songs || 0}</h3>
            <p>Songs Liked</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-content">
            <h3>{formatTime(statistics.total_minutes || 0)}</h3>
            <p>Total Listening Time</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🎤</div>
          <div className="stat-content">
            <h3>{statistics.total_artists || 0}</h3>
            <p>Different Artists</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">💿</div>
          <div className="stat-content">
            <h3>{statistics.total_albums || 0}</h3>
            <p>Albums Explored</p>
          </div>
        </div>
      </div>

      {/* Top Artists */}
      <div className="stats-section">
        <h3>🎤 Top Artists</h3>
        <div className="top-list">
          {statistics.top_artists && statistics.top_artists.length > 0 ? (
            statistics.top_artists.map((artist, index) => (
              <div key={index} className="top-item">
                <div className="rank">#{index + 1}</div>
                <div className="item-info">
                  <h4>{artist.name}</h4>
                  <p>{formatTime(artist.minutes)} • {artist.song_count} songs</p>
                </div>
                <div className="item-stats">
                  <span className="minutes">{formatTime(artist.minutes)}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No artist data available. Start liking some songs!</p>
          )}
        </div>
      </div>

      {/* Top Albums */}
      <div className="stats-section">
        <h3>💿 Top Albums</h3>
        <div className="top-list">
          {statistics.top_albums && statistics.top_albums.length > 0 ? (
            statistics.top_albums.map((album, index) => (
              <div key={index} className="top-item">
                <div className="rank">#{index + 1}</div>
                <div className="item-info">
                  <h4>{album.name}</h4>
                  <p>{album.artist} • {formatTime(album.minutes)} • {album.song_count} songs</p>
                </div>
                <div className="item-stats">
                  <span className="minutes">{formatTime(album.minutes)}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No album data available. Start liking some songs!</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="stats-section">
        <h3>🕒 Recently Liked Songs</h3>
        <div className="recent-songs">
          {statistics.recent_songs && statistics.recent_songs.length > 0 ? (
            statistics.recent_songs.map((song, index) => (
              <div key={index} className="recent-song">
                <div className="song-info">
                  <h4>{song.title}</h4>
                  <p>{song.artist}{song.album && ` • ${song.album}`}</p>
                </div>
                <div className="song-date">
                  <span>{formatDate(song.liked_at)}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No recent activity. Start exploring music!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Statistics;