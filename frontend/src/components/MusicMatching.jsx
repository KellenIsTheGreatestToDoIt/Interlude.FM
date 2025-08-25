import React, { useState, useEffect, useRef } from 'react';
import TinderCard from 'react-tinder-card';
import authService from '../services/authService';

const MusicMatching = () => {
  const [users, setUsers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastDirection, setLastDirection] = useState('');
  const childRefs = useRef([]);

  useEffect(() => {
    fetchPotentialMatches();
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      childRefs.current = Array(users.length).fill(null).map(() => React.createRef());
      setCurrentIndex(users.length - 1);
    }
  }, [users]);

  const fetchPotentialMatches = async () => {
    try {
      // Sample users with similar music tastes
      const sampleUsers = [
        {
          id: 1,
          username: 'MelodyMaker',
          profile: {
            bio: 'Music is my soul language. Always discovering new artists and genres!',
            favorite_genres: 'Indie Rock, Alternative, Folk',
            music_discovery_preference: 'Eclectic Explorer',
            spotify_username: 'melody_maker_23',
            profile_picture: null
          },
          compatibility_score: 92
        },
        {
          id: 2,
          username: 'VinylCollector',
          profile: {
            bio: 'Collector of rare vinyl records. Love classic rock and jazz fusion.',
            favorite_genres: 'Classic Rock, Jazz, Blues',
            music_discovery_preference: 'Vintage Vibes',
            spotify_username: 'vinyl_hunter',
            profile_picture: null
          },
          compatibility_score: 88
        },
        {
          id: 3,
          username: 'ElectroBeats',
          profile: {
            bio: 'Electronic music producer and DJ. Always on the hunt for fresh beats.',
            favorite_genres: 'Electronic, House, Techno',
            music_discovery_preference: 'Beat Hunter',
            spotify_username: 'electro_beats_dj',
            profile_picture: null
          },
          compatibility_score: 85
        },
        {
          id: 4,
          username: 'SoulfulSounds',
          profile: {
            bio: 'R&B and soul music enthusiast. Love artists with powerful vocals.',
            favorite_genres: 'R&B, Soul, Neo-Soul',
            music_discovery_preference: 'Vocal Virtuoso',
            spotify_username: 'soulful_sounds',
            profile_picture: null
          },
          compatibility_score: 90
        },
        {
          id: 5,
          username: 'RockNRoller',
          profile: {
            bio: 'Live for rock concerts and guitar solos. Metal and punk rock fan.',
            favorite_genres: 'Rock, Metal, Punk',
            music_discovery_preference: 'Heavy Hitter',
            spotify_username: 'rock_n_roller',
            profile_picture: null
          },
          compatibility_score: 78
        },
        {
          id: 6,
          username: 'JazzCafe',
          profile: {
            bio: 'Smooth jazz and coffee shop vibes. Love discovering underground artists.',
            favorite_genres: 'Jazz, Smooth Jazz, Bossa Nova',
            music_discovery_preference: 'Chill Curator',
            spotify_username: 'jazz_cafe_vibes',
            profile_picture: null
          },
          compatibility_score: 83
        }
      ];
      
      setUsers(sampleUsers);
      setLoading(false);
    } catch (err) {
      setError('Failed to load potential matches');
      setLoading(false);
    }
  };

  const sendFriendRequest = async (userId) => {
    try {
      await authService.post('/api/music/friends/request/', {
        to_user: userId
      });
      console.log('Friend request sent!');
    } catch (err) {
      console.error('Failed to send friend request:', err);
    }
  };

  const swiped = (direction, user, index) => {
    console.log(`Swiped ${direction} on ${user.username}`);
    setLastDirection(direction);
    
    if (direction === 'right') {
      // Right swipe = interested, send friend request
      sendFriendRequest(user.id);
    }
    
    // Update current index to show next card
    setCurrentIndex(prevIndex => prevIndex - 1);
  };

  const outOfFrame = (name, idx) => {
    console.log(`${name} left the screen!`, idx);
    if (currentIndex >= idx) {
      childRefs.current[idx] = null;
    }
  };

  const swipe = async (dir) => {
    if (canSwipe && currentIndex >= 0 && currentIndex < users.length && childRefs.current[currentIndex]?.current) {
      try {
        await childRefs.current[currentIndex].current.swipe(dir);
      } catch (error) {
        console.error('Swipe error:', error);
        // Fallback: manually trigger the swiped function
        const currentUser = users[currentIndex];
        if (currentUser) {
          swiped(dir, currentUser, currentIndex);
        }
      }
    }
  };

  const updateCurrentIndex = (val) => {
    setCurrentIndex(val);
  };

  const canSwipe = currentIndex >= 0;

  const getUserMusicInfo = (user) => {
    // This would ideally come from the user's profile/preferences
    return {
      topGenres: user.profile?.favorite_genres?.split(',') || ['Pop', 'Rock'],
      musicStyle: user.profile?.music_discovery_preference || 'Mixed',
      vibesCount: user.vibes_count || 0
    };
  };

  if (loading) return <div className="loading">Finding your music matches...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="music-matching">
      <div className="matching-header">
        <h2>Discover Music Soulmates</h2>
        <p>Swipe right to connect with people who share your music taste!</p>
      </div>

      <div className="card-container">
        {users.length === 0 || currentIndex < 0 ? (
          <div className="no-matches">
            <h3>No more potential matches!</h3>
            <p>Check back later for new music lovers to connect with.</p>
            <button className="btn btn-primary" onClick={fetchPotentialMatches}>
              Refresh Matches
            </button>
          </div>
        ) : (
          users.map((user, index) => {
            const musicInfo = getUserMusicInfo(user);
            
            return (
              <TinderCard
                ref={childRefs.current[index]}
                className="swipe match-card"
                key={user.id}
                onSwipe={(dir) => swiped(dir, user, index)}
                onCardLeftScreen={() => outOfFrame(user.username, index)}
                preventSwipe={['up', 'down']}
              >
                <div className="match-card-content">
                  <div className="user-photo">
                    {user.profile?.profile_picture ? (
                      <img src={user.profile.profile_picture} alt={user.username} />
                    ) : (
                      <div className="default-avatar">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  
                  <div className="user-info">
                    <h3>{user.username}</h3>
                    
                    {user.profile?.bio && (
                      <p className="bio">{user.profile.bio}</p>
                    )}
                  </div>
                  
                  <div className="music-compatibility">
                    <h4>🎵 Music Profile</h4>
                    
                    <div className="music-detail">
                      <strong>Favorite Genres:</strong>
                      <div className="genre-tags">
                        {musicInfo.topGenres.map((genre, idx) => (
                          <span key={idx} className="genre-tag">{genre.trim()}</span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="music-detail">
                      <strong>Music Style:</strong> {musicInfo.musicStyle}
                    </div>
                    

                    
                    {user.profile?.spotify_username && (
                      <div className="music-detail">
                        <strong>Spotify:</strong> @{user.profile.spotify_username}
                      </div>
                    )}
                  </div>
                  
                  <div className="compatibility-score">
                    <div className="score-circle">
                      <span className="score">{user.compatibility_score}%</span>
                      <span className="score-label">Match</span>
                    </div>
                  </div>
                </div>
              </TinderCard>
            );
          })
        )}
      </div>

      <div className="swipe-buttons">
        <button 
          className="swipe-button dislike-button"
          onClick={() => swipe('left')}
          disabled={!canSwipe}
        >
          ✕
        </button>
        <button 
          className="swipe-button like-button"
          onClick={() => swipe('right')}
          disabled={!canSwipe}
        >
          ♥
        </button>
      </div>
      
      <div className="swipe-instructions">
        <p>← Swipe left to pass • Swipe right to connect →</p>
        {lastDirection && (
          <p className="last-action">
            You swiped {lastDirection === 'right' ? 'right ♥' : 'left ✕'}
            {lastDirection === 'right' && ' - Friend request sent!'}
          </p>
        )}
      </div>
    </div>
  );
};

export default MusicMatching;