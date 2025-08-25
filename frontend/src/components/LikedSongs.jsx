import { useState, useEffect } from 'react'

function LikedSongs() {
  const [likedSongs, setLikedSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // In a real app, this would fetch liked songs from your backend API
    // const fetchLikedSongs = async () => {
    //   try {
    //     const response = await fetch('http://localhost:8000/api/music/songs/liked/', {
    //       headers: {
    //         'Authorization': `Bearer ${localStorage.getItem('token')}`
    //       }
    //     })
    //     const data = await response.json()
    //     setLikedSongs(data)
    //     setLoading(false)
    //   } catch (err) {
    //     setError('Failed to load liked songs. Please try again later.')
    //     setLoading(false)
    //   }
    // }
    // fetchLikedSongs()

    // Mock data for demo
    const mockLikedSongs = [
      {
        id: 1,
        song_details: {
          id: 1,
          title: 'Bohemian Rhapsody',
          artist: 'Queen',
          album: 'A Night at the Opera',
          genre: 'Rock',
          release_year: 1975,
          cover_image: 'https://via.placeholder.com/400?text=Queen',
          spotify_url: 'https://open.spotify.com/track/7tFiyTwD0nx5a1eklYtX2J'
        },
        created_at: '2023-07-24T12:00:00Z'
      },
      {
        id: 2,
        song_details: {
          id: 3,
          title: 'Imagine',
          artist: 'John Lennon',
          album: 'Imagine',
          genre: 'Rock',
          release_year: 1971,
          cover_image: 'https://via.placeholder.com/400?text=John+Lennon',
          spotify_url: 'https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9'
        },
        created_at: '2023-07-24T12:05:00Z'
      },
      {
        id: 3,
        song_details: {
          id: 5,
          title: 'Superstition',
          artist: 'Stevie Wonder',
          album: 'Talking Book',
          genre: 'Funk',
          release_year: 1972,
          cover_image: 'https://via.placeholder.com/400?text=Stevie+Wonder',
          spotify_url: 'https://open.spotify.com/track/1q8E1FfFuhd12c5JcJwPxQ'
        },
        created_at: '2023-07-24T12:10:00Z'
      }
    ]

    setTimeout(() => {
      setLikedSongs(mockLikedSongs)
      setLoading(false)
    }, 1000)
  }, [])

  const openSpotify = (spotifyUrl) => {
    if (spotifyUrl) {
      window.open(spotifyUrl, '_blank')
    }
  }

  if (loading) {
    return (
      <div className="liked-songs-container">
        <h2 className="text-center mb-3">Your Liked Songs</h2>
        <p className="text-center">Loading your liked songs...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="liked-songs-container">
        <h2 className="text-center mb-3">Your Liked Songs</h2>
        <p className="text-center">{error}</p>
      </div>
    )
  }

  if (likedSongs.length === 0) {
    return (
      <div className="liked-songs-container">
        <h2 className="text-center mb-3">Your Liked Songs</h2>
        <p className="text-center">You haven't liked any songs yet. Start swiping to discover music!</p>
      </div>
    )
  }

  return (
    <div className="liked-songs-container">
      <h2 className="text-center mb-3">Your Liked Songs</h2>
      
      {likedSongs.map((interaction) => {
        const song = interaction.song_details
        return (
          <div key={interaction.id} className="liked-song-card">
            <div 
              className="liked-song-cover" 
              style={{ backgroundImage: `url(${song.cover_image})` }}
            ></div>
            <div className="liked-song-info">
              <h3 className="liked-song-title">{song.title}</h3>
              <p className="liked-song-artist">{song.artist}</p>
              <p>{song.album} • {song.release_year}</p>
              <p>Genre: {song.genre}</p>
            </div>
            <div className="liked-song-actions">
              {song.spotify_url && (
                <button 
                  className="btn btn-secondary"
                  onClick={() => openSpotify(song.spotify_url)}
                >
                  Listen on Spotify
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default LikedSongs