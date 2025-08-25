from django.urls import path
from .views import (
    RegisterView, LoginView, LogoutView, UserProfileView, UserDetailView,
    SpotifyAuthView, SpotifyCallbackView, SpotifyDisconnectView,
    SpotifyStatsView, SpotifyStatusView, SpotifySearchView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('<int:user_id>/', UserDetailView.as_view(), name='user-detail'),
    path('spotify/auth/', SpotifyAuthView.as_view(), name='spotify-auth'),
    path('spotify/callback/', SpotifyCallbackView.as_view(), name='spotify-callback'),
    path('spotify/disconnect/', SpotifyDisconnectView.as_view(), name='spotify-disconnect'),
    path('spotify/stats/', SpotifyStatsView.as_view(), name='spotify-stats'),
    path('spotify/status/', SpotifyStatusView.as_view(), name='spotify-status'),
    path('spotify/search/', SpotifySearchView.as_view(), name='spotify-search'),
]