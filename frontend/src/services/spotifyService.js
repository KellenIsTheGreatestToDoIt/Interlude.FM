import authService from './authService';

const API_BASE_URL = 'http://127.0.0.1:8000';

class SpotifyService {
  constructor() {
    this.isConnecting = false;
  }

  // Get Spotify connection status
  async getConnectionStatus() {
    try {
      const response = await authService.get('/api/users/spotify/status/');
      return response.data;
    } catch (error) {
      console.error('Error getting Spotify status:', error);
      throw error;
    }
  }

  // Get Spotify authorization URL
  async getAuthUrl() {
    try {
      const token = authService.getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/api/users/spotify/auth/`, {
        method: 'GET',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get Spotify auth URL');
      }

      const data = await response.json();
      return data.auth_url;
    } catch (error) {
      console.error('=== ERROR GETTING SPOTIFY AUTH URL ===');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);
      console.error('Full error:', error);
      throw error;
    }
  }

  // Handle Spotify OAuth callback
  async handleCallback(code, state) {
    try {
      const response = await authService.post('/api/users/spotify/callback/', { code, state });
      return response.data;
    } catch (error) {
      console.error('Error handling Spotify callback:', error);
      throw error;
    }
  }

  // Disconnect Spotify account
  async disconnect() {
    try {
      const token = authService.getToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/api/users/spotify/disconnect/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to disconnect Spotify account');
      }

      return await response.json();
    } catch (error) {
      console.error('Error disconnecting Spotify:', error);
      throw error;
    }
  }

  // Get user's Spotify listening statistics
  async getStats() {
    try {
      const response = await authService.get('/api/users/spotify/stats/');
      const data = response.data;
      console.log('Raw Spotify stats response:', JSON.stringify(data, null, 2));
      return data;
    } catch (error) {
      console.error('Error getting Spotify stats:', error);
      throw error;
    }
  }

  // Search for tracks on Spotify
  async searchTracks(query, limit = 20) {
    try {
      const response = await authService.get('/api/users/spotify/search/', {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching Spotify tracks:', error);
      throw error;
    }
  }

  // Connect to Spotify (opens popup window)
  async connectSpotify() {
    if (this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    try {
      console.log('=== STARTING SPOTIFY CONNECTION ===');
      const authUrl = await this.getAuthUrl();
      console.log('Got auth URL:', authUrl);
      
      // Open popup window for Spotify authorization
      console.log('Opening popup window...');
      const popup = window.open(
        authUrl,
        'spotify-auth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );
      
      console.log('Popup opened:', !!popup);
      if (!popup) {
        console.error('Failed to open popup - might be blocked');
        this.isConnecting = false;
        throw new Error('Popup blocked - please allow popups for this site');
      }
      
      console.log('Initial popup URL:', popup.location.href);
      
      // Check popup URL after a short delay to see if it navigates
      setTimeout(() => {
        try {
          console.log('Popup URL after 1s:', popup.location.href);
        } catch (e) {
          console.log('Cannot access popup URL (cross-origin):', e.message);
        }
      }, 1000);
      
      setTimeout(() => {
        try {
          console.log('Popup URL after 3s:', popup.location.href);
        } catch (e) {
          console.log('Cannot access popup URL (cross-origin):', e.message);
        }
      }, 3000);

      // Listen for messages from the popup
        return new Promise((resolve, reject) => {
          let authTimeout;
          
          console.log('Started monitoring popup window');

          // Set a timeout for the entire authorization process
          authTimeout = setTimeout(() => {
            console.log('Authorization timeout reached');
            window.removeEventListener('message', messageListener);
            if (!popup.closed) popup.close();
            this.isConnecting = false;
            reject(new Error('Authorization timeout'));
          }, 60000); // 60 second timeout

          // Listen for messages from the popup
          const messageListener = async (event) => {
            console.log('Received message from popup:', event);
            console.log('Event origin:', event.origin, 'Window origin:', window.location.origin);
            
            const expectedOrigin = 'http://127.0.0.1:3004';
            if (event.origin !== expectedOrigin) {
              console.log('Origin mismatch, ignoring message. Expected:', expectedOrigin, 'Got:', event.origin);
              return;
            }

            console.log('Message data:', event.data);

            if (event.data.type === 'SPOTIFY_AUTH_SUCCESS') {
              console.log('Received success message, processing callback');
              clearTimeout(authTimeout);
              window.removeEventListener('message', messageListener);
              if (!popup.closed) popup.close();
              this.isConnecting = false;

              try {
                const result = await this.handleCallback(event.data.code, event.data.state);
                console.log('Callback handled successfully:', result);
                resolve(result);
              } catch (error) {
                console.error('Error handling callback:', error);
                reject(error);
              }
            } else if (event.data.type === 'SPOTIFY_AUTH_ERROR') {
              console.log('Received error message:', event.data.error);
              clearTimeout(authTimeout);
              window.removeEventListener('message', messageListener);
              if (!popup.closed) popup.close();
              this.isConnecting = false;
              reject(new Error(event.data.error || 'Authorization failed'));
            }
          };

          window.addEventListener('message', messageListener);
        });
    } catch (error) {
      this.isConnecting = false;
      console.error('=== SPOTIFY CONNECTION ERROR ===');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Full error:', error);
      throw error;
    }
  }
}

export default new SpotifyService();