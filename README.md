# Interlude - Music Dating App

Interlude is a music discovery application that uses a Tinder-like swiping interface to help users discover new music based on their preferences.

## Project Structure

This project consists of two main parts:

- **Backend**: Django REST API with Django REST Framework
- **Frontend**: React application with Vite

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Create and activate a virtual environment:
   ```
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   source venv/bin/activate  # macOS/Linux
   ```

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```
   python manage.py migrate
   ```

5. Load sample data (optional):
   ```
   python add_sample_songs.py
   ```

6. Start the development server:
   ```
   python manage.py runserver
   ```

### Frontend Setup

#### Option 1: Using Vite Development Server (Requires Node.js)

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

#### Option 2: Using Direct HTML File (No Node.js Required)

1. Simply open the `frontend/direct-load.html` file in your browser

   This will load a fully functional demo version of the app with mock data.

## Features

- User authentication (register, login, logout)
- Music discovery with swipe interface
- Like/dislike songs
- View liked songs
- Integration with Spotify links

## Technologies Used

### Backend
- Django
- Django REST Framework
- SQLite (development) / PostgreSQL (production)

### Frontend
- React
- Vite
- React Router
- React Tinder Card
- Axios

## API Endpoints

### Authentication
- `POST /api/users/register/` - Register a new user
- `POST /api/users/login/` - Login
- `POST /api/users/logout/` - Logout
- `GET /api/users/profile/` - Get user profile

### Music
- `GET /api/music/songs/` - List all songs
- `GET /api/music/songs/random/` - Get a random song
- `POST /api/music/songs/interaction/` - Create song interaction (like/dislike)
- `GET /api/music/songs/liked/` - List liked songs