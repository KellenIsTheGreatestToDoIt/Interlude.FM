from django.urls import path
from .views import (
    SongListView, RandomSongView, SongInteractionView, UserLikedSongsView,
    FriendshipListView, SendFriendRequestView, AcceptFriendRequestView,
    MusicMatchingView, CurrentlyListeningView, UserSearchView, UserFavoritesView,
    UserStatisticsView, suggested_friends
)

urlpatterns = [
    # Original song endpoints
    path('songs/', SongListView.as_view(), name='song-list'),
    path('songs/random/', RandomSongView.as_view(), name='random-song'),
    path('songs/interaction/', SongInteractionView.as_view(), name='song-interaction'),
    path('songs/liked/', UserLikedSongsView.as_view(), name='liked-songs'),
    

    
    # Friendships
    path('friends/', FriendshipListView.as_view(), name='friendship-list'),
    path('friends/request/', SendFriendRequestView.as_view(), name='send-friend-request'),
    path('friends/accept/<int:friendship_id>/', AcceptFriendRequestView.as_view(), name='accept-friend-request'),
    path('friends/suggested/', suggested_friends, name='suggested-friends'),
    
    # Music Discovery and Matching
    path('discover/users/', MusicMatchingView.as_view(), name='music-matching'),
    path('search/users/', UserSearchView.as_view(), name='user-search'),
    
    # Currently Listening
    path('listening/', CurrentlyListeningView.as_view(), name='currently-listening'),
    
    # Favorites
    path('favorites/', UserFavoritesView.as_view(), name='user-favorites'),
    
    # Statistics
    path('statistics/', UserStatisticsView.as_view(), name='user-statistics'),
]