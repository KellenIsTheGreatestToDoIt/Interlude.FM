import { useState, useEffect, useRef, createRef } from 'react'
import TinderCard from 'react-tinder-card'

function MusicSwipe() {
  const [songs, setSongs] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentIndexRef = useRef(currentIndex)

  const childRefs = useRef([])

  useEffect(() => {
    console.log('MusicSwipe component mounted')
    // In a real app, this would fetch songs from your backend API
    // const fetchSongs = async () => {
    //   try {
    //     const response = await fetch('http://localhost:8000/api/music/songs/random/', {
    //       headers: {
    //         'Authorization': `Bearer ${localStorage.getItem('token')}`
    //       }
    //     })
    //     const data = await response.json()
    //     setSongs(data)
    //     setLoading(false)
    //   } catch (err) {
    //     setError('Failed to load songs. Please try again later.')
    //     setLoading(false)
    //   }
    // }
    // fetchSongs()

    // Mock data for demo
    const mockSongs = [
      {
        id: 1,
        title: 'Bohemian Rhapsody',
        artist: 'Queen',
        album: 'A Night at the Opera',
        genre: 'Rock',
        release_year: 1975,
        cover_image: 'https://via.placeholder.com/400?text=Queen',
        spotify_url: 'https://open.spotify.com/track/7tFiyTwD0nx5a1eklYtX2J'
      },
      {
        id: 2,
        title: 'Billie Jean',
        artist: 'Michael Jackson',
        album: 'Thriller',
        genre: 'Pop',
        release_year: 1982,
        cover_image: 'https://via.placeholder.com/400?text=Michael+Jackson',
        spotify_url: 'https://open.spotify.com/track/5ChkMS8OtdzJeqyybCc9R5'
      },
      {
        id: 3,
        title: 'Imagine',
        artist: 'John Lennon',
        album: 'Imagine',
        genre: 'Rock',
        release_year: 1971,
        cover_image: 'https://via.placeholder.com/400?text=John+Lennon',
        spotify_url: 'https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9'
      },
      {
        id: 4,
        title: 'Smells Like Teen Spirit',
        artist: 'Nirvana',
        album: 'Nevermind',
        genre: 'Grunge',
        release_year: 1991,
        cover_image: 'https://via.placeholder.com/400?text=Nirvana',
        spotify_url: 'https://open.spotify.com/track/5ghIJDpPoe3CfHMGu71E6T'
      },
      {
        id: 5,
        title: 'Superstition',
        artist: 'Stevie Wonder',
        album: 'Talking Book',
        genre: 'Funk',
        release_year: 1972,
        cover_image: 'https://via.placeholder.com/400?text=Stevie+Wonder',
        spotify_url: 'https://open.spotify.com/track/1q8E1FfFuhd12c5JcJwPxQ'
      }
    ]

    console.log('Setting mock songs:', mockSongs)
    setTimeout(() => {
      setSongs(mockSongs)
      setCurrentIndex(mockSongs.length - 1) // Set initial index to the last card
      setLoading(false)
    }, 1000)
  }, [])

  useEffect(() => {
    currentIndexRef.current = currentIndex
  }, [currentIndex])

  const updateCurrentIndex = (val) => {
    setCurrentIndex(val)
    currentIndexRef.current = val
  }

  // Initialize refs array
  useEffect(() => {
    console.log('Songs changed, initializing refs:', songs.length)
    childRefs.current = Array(songs.length).fill(null)
  }, [songs])

  const canSwipe = currentIndex >= 0

  const swiped = (direction, songId, index) => {
    console.log(`Swiped ${direction} on song ${songId}`)
    
    if (direction === 'right') {
      // Add to liked songs
      const likedSong = songs.find(song => song.id === songId)
      if (likedSong) {
        const existingLikedSongs = JSON.parse(localStorage.getItem('likedSongs') || '[]')
        const updatedLikedSongs = [...existingLikedSongs, likedSong]
        localStorage.setItem('likedSongs', JSON.stringify(updatedLikedSongs))
        console.log('Added to liked songs:', likedSong)
      }
    }
    
    // Update current index to show next card
    setCurrentIndex(prevIndex => prevIndex - 1)
  }

  const outOfFrame = (idx) => {
    console.log(`Card ${idx} left the screen`)
  }

  const swipe = async (dir) => {
    if (canSwipe && currentIndex >= 0 && currentIndex < songs.length && childRefs.current[currentIndex]) {
      try {
        await childRefs.current[currentIndex].swipe(dir)
      } catch (error) {
        console.error('Swipe error:', error)
        // Fallback: manually trigger the swiped function
        const currentSong = songs[currentIndex]
        if (currentSong) {
          swiped(dir, currentSong.id, currentIndex)
        }
      }
    }
  }

  console.log('MusicSwipe render state:', { loading, error, songsLength: songs.length, currentIndex })

  if (loading) {
    return (
      <div className="swipe-container">
        <h2>Loading songs...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className="swipe-container">
        <h2>{error}</h2>
      </div>
    )
  }

  if (songs.length === 0) {
    return (
      <div className="swipe-container">
        <h2>No songs available right now. Check back later!</h2>
      </div>
    )
  }

  return (
    <div className="swipe-container">
      <div className="card-container">
        {songs.map((song, index) => (
          <TinderCard
            ref={(el) => (childRefs.current[index] = el)}
            className="swipe"
            key={song.id}
            onSwipe={(dir) => swiped(dir, song.id, index)}
            onCardLeftScreen={() => outOfFrame(index)}
          >
            <div 
              className="swipe-card"
              style={{ backgroundImage: `url(${song.cover_image})` }}
            >
              <div className="swipe-card-info">
                <h3 className="swipe-card-title">{song.title}</h3>
                <p className="swipe-card-artist">{song.artist}</p>
                <p>{song.album} • {song.release_year}</p>
                <p>Genre: {song.genre}</p>
              </div>
            </div>
          </TinderCard>
        ))}
      </div>

      <div className="swipe-buttons">
        <button 
          className="swipe-button dislike-button"
          onClick={() => swipe('left')}
          disabled={!canSwipe || currentIndex < 0}
        >
          ✕
        </button>
        <button 
          className="swipe-button like-button"
          onClick={() => swipe('right')}
          disabled={!canSwipe || currentIndex < 0}
        >
          ♥
        </button>
      </div>
    </div>
  )
}

export default MusicSwipe