import os
import django

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'interlude_backend.settings')
django.setup()

from music_app.models import Song

# Sample songs data
sample_songs = [
    {
        'title': 'Bohemian Rhapsody',
        'artist': 'Queen',
        'album': 'A Night at the Opera',
        'genre': 'Rock',
        'release_year': 1975,
        'spotify_url': 'https://open.spotify.com/track/7tFiyTwD0nx5a1eklYtX2J'
    },
    {
        'title': 'Billie Jean',
        'artist': 'Michael Jackson',
        'album': 'Thriller',
        'genre': 'Pop',
        'release_year': 1982,
        'spotify_url': 'https://open.spotify.com/track/5ChkMS8OtdzJeqyybCc9R5'
    },
    {
        'title': 'Imagine',
        'artist': 'John Lennon',
        'album': 'Imagine',
        'genre': 'Rock',
        'release_year': 1971,
        'spotify_url': 'https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9'
    },
    {
        'title': 'Smells Like Teen Spirit',
        'artist': 'Nirvana',
        'album': 'Nevermind',
        'genre': 'Grunge',
        'release_year': 1991,
        'spotify_url': 'https://open.spotify.com/track/5ghIJDpPoe3CfHMGu71E6T'
    },
    {
        'title': 'Superstition',
        'artist': 'Stevie Wonder',
        'album': 'Talking Book',
        'genre': 'Funk',
        'release_year': 1972,
        'spotify_url': 'https://open.spotify.com/track/1q8E1FfFuhd12c5JcJwPxQ'
    },
    {
        'title': 'Blinding Lights',
        'artist': 'The Weeknd',
        'album': 'After Hours',
        'genre': 'Synth-pop',
        'release_year': 2019,
        'spotify_url': 'https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b'
    },
    {
        'title': 'Redbone',
        'artist': 'Childish Gambino',
        'album': 'Awaken, My Love!',
        'genre': 'R&B',
        'release_year': 2016,
        'spotify_url': 'https://open.spotify.com/track/3kxfsdsCpFgN412fpnW85Y'
    },
    {
        'title': 'Bad Guy',
        'artist': 'Billie Eilish',
        'album': 'When We All Fall Asleep, Where Do We Go?',
        'genre': 'Pop',
        'release_year': 2019,
        'spotify_url': 'https://open.spotify.com/track/2Fxmhks0bxGSBdJ92vM42m'
    },
    {
        'title': 'Uptown Funk',
        'artist': 'Mark Ronson ft. Bruno Mars',
        'album': 'Uptown Special',
        'genre': 'Funk',
        'release_year': 2014,
        'spotify_url': 'https://open.spotify.com/track/32OlwWuMpZ6b0aN2RZOeMS'
    },
    {
        'title': 'Sicko Mode',
        'artist': 'Travis Scott',
        'album': 'Astroworld',
        'genre': 'Hip-hop',
        'release_year': 2018,
        'spotify_url': 'https://open.spotify.com/track/2xLMifQCjDGFmkHkpNLD9h'
    },
]

def add_sample_songs():
    for song_data in sample_songs:
        # Check if song already exists
        if not Song.objects.filter(title=song_data['title'], artist=song_data['artist']).exists():
            Song.objects.create(**song_data)
            print(f"Added: {song_data['title']} - {song_data['artist']}")
        else:
            print(f"Skipped (already exists): {song_data['title']} - {song_data['artist']}")

if __name__ == '__main__':
    print("Adding sample songs to the database...")
    add_sample_songs()
    print("Done!")