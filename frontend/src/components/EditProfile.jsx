import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    bio: '',
    favorite_genres: '',
    music_discovery_preference: 'mixed',
    profile_picture: null
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUser(userData);
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await authService.getCurrentUserProfile();
      if (response.profile) {
        setFormData({
          bio: response.profile.bio || '',
          favorite_genres: response.profile.favorite_genres || '',
          music_discovery_preference: response.profile.music_discovery_preference || 'mixed',
          profile_picture: null // Don't set the file, just show current image
        });
        if (response.profile.profile_picture) {
          setPreviewImage(`http://127.0.0.1:8000${response.profile.profile_picture}`);
        }
      }
    } catch (err) {
      setError('Failed to load profile data');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      setFormData(prev => ({
        ...prev,
        profile_picture: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('bio', formData.bio);
      formDataToSend.append('favorite_genres', formData.favorite_genres);
      formDataToSend.append('music_discovery_preference', formData.music_discovery_preference);
      
      if (formData.profile_picture) {
        formDataToSend.append('profile_picture', formData.profile_picture);
      }

      const response = await authService.updateUserProfile(formDataToSend);
      
      // Update user data in localStorage
      const updatedUser = { ...currentUser, profile: response };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      console.error('Error updating profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  if (loading && !formData.bio && !formData.favorite_genres) {
    return <div className="loading">Loading profile...</div>;
  }

  return (
    <div className="edit-profile">
      <div className="edit-profile-header">
        <h1>Edit Profile</h1>
        <p>Update your bio and profile picture</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">Profile updated successfully! Redirecting...</div>}

      <form onSubmit={handleSubmit} className="edit-profile-form">
        <div className="form-section">
          <h3>Profile Picture</h3>
          <div className="profile-picture-section">
            <div className="current-picture">
              {previewImage ? (
                <img src={previewImage} alt="Profile preview" className="profile-preview" />
              ) : (
                <div className="default-avatar-large">
                  {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
            </div>
            <div className="picture-upload">
              <input
                type="file"
                id="profile_picture"
                name="profile_picture"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="profile_picture" className="file-label">
                📷 Choose New Picture
              </label>
              <p className="file-help">Max size: 5MB. Supported formats: JPG, PNG, GIF</p>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Bio</h3>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleInputChange}
            placeholder="Tell others about yourself, your music taste, what you're looking for..."
            className="bio-textarea"
            maxLength={500}
            rows={4}
          />
          <div className="char-count">{formData.bio.length}/500 characters</div>
        </div>

        <div className="form-section">
          <h3>Favorite Genres</h3>
          <input
            type="text"
            name="favorite_genres"
            value={formData.favorite_genres}
            onChange={handleInputChange}
            placeholder="e.g., Pop, Rock, Hip-Hop, Electronic"
            className="genres-input"
            maxLength={255}
          />
          <p className="input-help">Separate multiple genres with commas</p>
        </div>

        <div className="form-section">
          <h3>Music Discovery Preference</h3>
          <select
            name="music_discovery_preference"
            value={formData.music_discovery_preference}
            onChange={handleInputChange}
            className="preference-select"
          >
            <option value="mainstream">Mainstream</option>
            <option value="indie">Indie/Alternative</option>
            <option value="underground">Underground</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;