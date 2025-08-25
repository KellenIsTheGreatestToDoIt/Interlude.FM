import requests
import base64
from urllib.parse import urlencode
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from .models import UserProfile

class SpotifyService:
    """
    Service class for handling Spotify Web API integration
    """
    
    # Spotify API endpoints
    SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize'
    SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token'
    SPOTIFY_API_BASE_URL = 'https://api.spotify.com/v1'
    
    # Required scopes for accessing user data
    SCOPES = [
        'user-read-private',
        'user-read-email',
        'user-top-read',
        'user-read-recently-played',
        'user-read-currently-playing',
        'user-read-playback-state'
    ]
    
    def __init__(self):
        self.client_id = settings.SPOTIFY_CLIENT_ID
        self.client_secret = settings.SPOTIFY_CLIENT_SECRET
        self.redirect_uri = settings.SPOTIFY_REDIRECT_URI
    
    def get_auth_url(self, state=None):
        """
        Generate Spotify authorization URL
        """
        params = {
            'client_id': self.client_id,
            'response_type': 'code',
            'redirect_uri': self.redirect_uri,
            'scope': ' '.join(self.SCOPES),
            'show_dialog': 'true'
        }
        
        if state:
            params['state'] = state
        
        query_string = '&'.join([f'{key}={value}' for key, value in params.items()])
        return f'{self.SPOTIFY_AUTH_URL}?{query_string}'
    
    def exchange_code_for_tokens(self, code):
        """
        Exchange authorization code for access and refresh tokens
        """
        auth_header = base64.b64encode(f'{self.client_id}:{self.client_secret}'.encode()).decode()
        
        headers = {
            'Authorization': f'Basic {auth_header}',
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        
        data = {
            'grant_type': 'authorization_code',
            'code': code,
            'redirect_uri': self.redirect_uri
        }
        
        response = requests.post(self.SPOTIFY_TOKEN_URL, headers=headers, data=data)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f'Failed to exchange code for tokens: {response.text}')
    
    def refresh_access_token(self, refresh_token):
        """
        Refresh access token using refresh token
        """
        auth_header = base64.b64encode(f'{self.client_id}:{self.client_secret}'.encode()).decode()
        
        headers = {
            'Authorization': f'Basic {auth_header}',
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        
        data = {
            'grant_type': 'refresh_token',
            'refresh_token': refresh_token
        }
        
        response = requests.post(self.SPOTIFY_TOKEN_URL, headers=headers, data=data)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f'Failed to refresh token: {response.text}')
    
    def get_valid_access_token(self, user_profile):
        """
        Get a valid access token, refreshing if necessary
        """
        if not user_profile.spotify_connected:
            return None
        
        # Check if token is expired
        if user_profile.spotify_token_expires_at and timezone.now() >= user_profile.spotify_token_expires_at:
            # Refresh the token
            try:
                token_data = self.refresh_access_token(user_profile.spotify_refresh_token)
                
                # Update user profile with new token
                user_profile.spotify_access_token = token_data['access_token']
                user_profile.spotify_token_expires_at = timezone.now() + timedelta(seconds=token_data['expires_in'])
                
                # Update refresh token if provided
                if 'refresh_token' in token_data:
                    user_profile.spotify_refresh_token = token_data['refresh_token']
                
                user_profile.save()
                
                return token_data['access_token']
            except Exception as e:
                # Token refresh failed, disconnect Spotify
                user_profile.spotify_connected = False
                user_profile.spotify_access_token = ''
                user_profile.spotify_refresh_token = ''
                user_profile.spotify_token_expires_at = None
                user_profile.save()
                return None
        
        return user_profile.spotify_access_token
    
    def make_spotify_request(self, user_profile, endpoint, params=None):
        """
        Make authenticated request to Spotify API
        """
        access_token = self.get_valid_access_token(user_profile)
        if not access_token:
            return None
        
        headers = {
            'Authorization': f'Bearer {access_token}'
        }
        
        url = f'{self.SPOTIFY_API_BASE_URL}/{endpoint}'
        response = requests.get(url, headers=headers, params=params)
        
        if response.status_code == 200:
            return response.json()
        else:
            return None
    
    def get_user_profile(self, user_profile):
        """
        Get Spotify user profile
        """
        return self.make_spotify_request(user_profile, 'me')
    
    def get_top_artists(self, user_profile, time_range='medium_term', limit=20):
        """
        Get user's top artists
        time_range: short_term (4 weeks), medium_term (6 months), long_term (several years)
        """
        params = {
            'time_range': time_range,
            'limit': limit
        }
        return self.make_spotify_request(user_profile, 'me/top/artists', params)
    
    def get_top_tracks(self, user_profile, time_range='medium_term', limit=20):
        """
        Get user's top tracks
        """
        params = {
            'time_range': time_range,
            'limit': limit
        }
        return self.make_spotify_request(user_profile, 'me/top/tracks', params)
    
    def get_recently_played(self, user_profile, limit=50):
        """
        Get user's recently played tracks
        """
        params = {
            'limit': limit
        }
        return self.make_spotify_request(user_profile, 'me/player/recently-played', params)
    
    def get_currently_playing(self, user_profile):
        """
        Get user's currently playing track
        """
        return self.make_spotify_request(user_profile, 'me/player/currently-playing')
    
    def search_tracks(self, user_profile, query, limit=20):
        """
        Search for tracks on Spotify
        """
        params = {
            'q': query,
            'type': 'track',
            'limit': limit
        }
        return self.make_spotify_request(user_profile, 'search', params)
    
    def disconnect_spotify(self, user_profile):
        """
        Disconnect Spotify account
        """
        user_profile.spotify_connected = False
        user_profile.spotify_access_token = ''
        user_profile.spotify_refresh_token = ''
        user_profile.spotify_token_expires_at = None
        user_profile.spotify_username = ''
        user_profile.save()