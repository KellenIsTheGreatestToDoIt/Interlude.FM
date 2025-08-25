# Django imports - using Django's built-in modules for web framework functionality
from django.shortcuts import get_object_or_404  # Function for 404 error handling
from django.contrib.auth.models import User  # Built-in User model for authentication
from django.db.models import Q, Count  # Q for complex queries, Count for aggregation
from typing import Dict, List, Any, Optional  # Type hints for better code documentation

# Django REST Framework imports - using DRF for API functionality
from rest_framework import generics, permissions, status  # Generic views and permissions
from rest_framework.response import Response  # HTTP response wrapper
from rest_framework.views import APIView  # Base API view class
from rest_framework.decorators import api_view, permission_classes  # Function decorators

# Local imports - importing custom models and serializers from this application
from .models import (
    Song, UserSongInteraction, Friendship, CurrentlyListening, UserFavorite, ListeningSession
)
from .serializers import (
    SongSerializer, UserSongInteractionSerializer, FriendshipSerializer,
    CurrentlyListeningSerializer, UserFavoriteSerializer, UserSerializer,
    ListeningSessionSerializer
)

# Python standard library - using random module for song selection algorithms
import random

# Constants for pagination and limits - using integers for numeric constraints
DEFAULT_PAGE_SIZE = 20  # Default number of items per page for pagination
MAX_SEARCH_RESULTS = 50  # Maximum search results to prevent performance issues
MAX_SUGGESTIONS = 10  # Maximum friend suggestions to return


class BaseAuthenticatedView(APIView):
    """
    Base view class for all authenticated API endpoints.
    
    This class demonstrates inheritance by providing common functionality
    for all views that require authentication. It uses Django's permission
    system to ensure only authenticated users can access endpoints.
    All child classes inherit authentication requirements and common methods.
    
    Attributes:
        permission_classes (tuple): Tuple of permission classes for access control
    """
    
    # Tuple used for permission classes - immutable sequence for security settings
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_user_context(self) -> Dict[str, Any]:
        """
        Get common user context data for API responses.
        
        This method provides shared functionality for child classes,
        demonstrating inheritance benefits by avoiding code duplication.
        
        Returns:
            Dict[str, Any]: Dictionary containing user context information
        """
        return {
            'user_id': self.request.user.id,  # Integer ID for database references
            'username': self.request.user.username,  # String for display purposes
            'is_authenticated': self.request.user.is_authenticated  # Boolean for auth status
        }
    
    def handle_permission_denied(self, message: str = "Permission denied") -> Response:
        """
        Handle permission denied scenarios with consistent error responses.
        
        Args:
            message (str): Custom error message - string type for user feedback
            
        Returns:
            Response: DRF Response object with error details
        """
        return Response(
            {'error': message},  # Dictionary structure for consistent API responses
            status=status.HTTP_403_FORBIDDEN  # HTTP status code for forbidden access
        )
    
    def handle_not_found(self, resource: str = "Resource") -> Response:
        """
        Handle not found scenarios with consistent error responses.
        
        Args:
            resource (str): Name of the resource - string type for error context
            
        Returns:
            Response: DRF Response object with 404 error
        """
        return Response(
            {'error': f'{resource} not found'},  # String formatting for dynamic messages
            status=status.HTTP_404_NOT_FOUND  # HTTP status code for not found
        )

class SongListView(generics.ListAPIView):
    """
    API view for retrieving a list of all songs.
    
    This view inherits from Django REST Framework's ListAPIView, which provides
    built-in functionality for listing model instances. QuerySet is used to
    define the database query, while serializer_class handles data serialization.
    Only authenticated users can access this endpoint.
    
    Attributes:
        queryset (QuerySet): Database query for Song model - QuerySet for ORM operations
        serializer_class (Serializer): Song serializer class - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # QuerySet used for database operations - ORM query for all Song instances
    queryset = Song.objects.all()  # Returns all songs from database
    
    # Serializer class for data transformation - converts model instances to JSON
    serializer_class = SongSerializer
    
    # Tuple of permission classes - ensures only authenticated users can access
    permission_classes = (permissions.IsAuthenticated,)


class RandomSongView(BaseAuthenticatedView):
    """
    API view for retrieving a random song recommendation.
    
    This view demonstrates inheritance by extending BaseAuthenticatedView.
    It implements intelligent song selection by prioritizing songs the user
    hasn't interacted with yet. Uses QuerySet operations for database filtering
    and Python's random module for selection algorithms.
    
    The view uses exclude() QuerySet method to filter out already interacted songs,
    demonstrating why QuerySet was chosen over List for database operations.
    """
    
    def get(self, request) -> Response:
        """
        Handle GET requests for random song recommendations.
        
        This method implements a two-tier recommendation system:
        1. First priority: songs user hasn't interacted with
        2. Fallback: any random song if all songs have been interacted with
        
        Args:
            request: HTTP request object - contains user authentication data
            
        Returns:
            Response: DRF Response containing serialized song data or error message
        """
        # Get list of song IDs user has already interacted with
        # values_list() returns flat list of integers for efficient filtering
        interacted_songs = UserSongInteraction.objects.filter(
            user=request.user
        ).values_list('song_id', flat=True)  # List[int] for song ID filtering
        
        # Filter out songs user has already interacted with
        # exclude() QuerySet method chosen for database-level filtering efficiency
        available_songs = Song.objects.exclude(
            id__in=interacted_songs
        )  # QuerySet for uninteracted songs
        
        # Check if there are uninteracted songs available
        if not available_songs.exists():  # Boolean check for QuerySet existence
            # Fallback: get all songs if user has interacted with everything
            all_songs = Song.objects.all()  # QuerySet for all songs
            
            if not all_songs.exists():  # Boolean check for any songs in database
                return self.handle_not_found("Songs")  # Inherited error handling method
            
            # Convert QuerySet to list for random.choice() - required by random module
            random_song = random.choice(list(all_songs))  # Random selection from list
        else:
            # Select random song from uninteracted songs
            # Convert QuerySet to list for random.choice() compatibility
            random_song = random.choice(list(available_songs))  # Random selection
        
        # Serialize the selected song using SongSerializer
        # Serializer converts model instance to dictionary for JSON response
        serializer = SongSerializer(random_song)
        
        # Return serialized data in Response object
        return Response(serializer.data)  # Dictionary data for JSON API response

class SongInteractionView(generics.CreateAPIView):
    """
    API view for creating user song interactions (likes/dislikes).
    
    This view inherits from Django REST Framework's CreateAPIView, providing
    built-in functionality for creating model instances. The serializer handles
    data validation and model creation. Context is passed to serializer for
    request-specific data like user authentication.
    
    Attributes:
        serializer_class (Serializer): Interaction serializer - Class for data validation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for data validation and model creation
    serializer_class = UserSongInteractionSerializer
    
    # Tuple of permission classes - ensures only authenticated users can interact
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_serializer_context(self) -> Dict[str, Any]:
        """
        Provide additional context to the serializer.
        
        This method passes the HTTP request to the serializer, allowing access
        to user authentication data for automatic user assignment. Dictionary
        is used for context data structure to provide key-value pairs.
        
        Returns:
            Dict[str, Any]: Context dictionary containing request object
        """
        # Get parent context - Dictionary from parent class
        context = super().get_serializer_context()  # Dict[str, Any]
        
        # Add request object to context - enables serializer to access user data
        context['request'] = self.request  # HTTP request object for user context
        
        return context  # Dictionary with request context for serializer


class UserLikedSongsView(generics.ListAPIView):
    """
    API view for retrieving user's liked songs.
    
    This view inherits from Django REST Framework's ListAPIView for listing
    functionality. It filters UserSongInteraction objects to show only liked
    songs for the authenticated user. QuerySet filtering is used for database
    efficiency, and ordering ensures consistent results.
    
    Attributes:
        serializer_class (Serializer): Interaction serializer - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for transforming interaction data to JSON
    serializer_class = UserSongInteractionSerializer
    
    # Tuple of permission classes - ensures only authenticated users can access
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        """
        Get filtered queryset of user's liked songs.
        
        This method demonstrates why QuerySet was chosen over List:
        - Database-level filtering for efficiency
        - Lazy evaluation for memory optimization
        - Built-in ordering and pagination support
        
        Returns:
            QuerySet: Filtered and ordered UserSongInteraction objects
        """
        # Filter interactions for current user with 'like' type only
        # QuerySet.filter() chosen for database-level filtering efficiency
        return UserSongInteraction.objects.filter(
            user=self.request.user,  # User object for relationship filtering
            interaction_type='like'  # String literal for choice field filtering
        ).select_related('song')  # Optimize database queries with join



# Friendship Views - Social networking functionality
class FriendshipListView(generics.ListAPIView):
    """
    API view for listing user friendships with status filtering.
    
    This view inherits from ListAPIView for built-in pagination and filtering.
    Uses Q objects for complex database queries to find friendships where the
    user is either sender or receiver. String parameter filtering allows
    frontend to request specific friendship statuses.
    
    Attributes:
        serializer_class (Serializer): Friendship serializer - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for transforming friendship data to JSON
    serializer_class = FriendshipSerializer
    
    # Tuple of permission classes - ensures only authenticated users can access
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        """
        Get filtered queryset of user's friendships.
        
        This method demonstrates why Q objects were chosen over separate queries:
        - Single database query for efficiency
        - Complex OR logic for bidirectional relationships
        - Built-in filtering for status parameter
        
        Returns:
            QuerySet: Filtered Friendship objects based on user and status
        """
        # Get current authenticated user object
        user = self.request.user  # User object from authentication middleware
        
        # Get status filter from query parameters - String with default value
        status_filter = self.request.query_params.get('status', 'accepted')  # str
        
        # Filter friendships where user is sender OR receiver with specific status
        # Q objects chosen for complex OR logic in single database query
        return Friendship.objects.filter(
            Q(from_user=user) | Q(to_user=user),  # Bidirectional friendship lookup
            status=status_filter  # String filtering for friendship status
        )


class SendFriendRequestView(generics.CreateAPIView):
    """
    API view for sending friend requests with duplicate prevention.
    
    This view inherits from CreateAPIView for built-in creation functionality.
    Overrides create method to add business logic for preventing duplicate
    friend requests. Uses Q objects for bidirectional relationship checking
    and HTTP status codes for proper API responses.
    
    Attributes:
        serializer_class (Serializer): Friendship serializer - Class for data validation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for validating friend request data
    serializer_class = FriendshipSerializer
    
    # Tuple of permission classes - ensures only authenticated users can send requests
    permission_classes = (permissions.IsAuthenticated,)
    
    def create(self, request, *args, **kwargs) -> Response:
        """
        Create a new friend request with duplicate checking.
        
        This method demonstrates why integer IDs were chosen over user objects:
        - Efficient database lookups
        - Simple data validation
        - Consistent API parameter format
        
        Args:
            request: HTTP request object containing user data
            *args: Variable positional arguments
            **kwargs: Variable keyword arguments
            
        Returns:
            Response: HTTP response with success or error message
        """
        # Extract target user ID from request data - Integer for database lookup
        to_user_id = request.data.get('to_user')  # int
        
        # Check if friendship already exists in either direction
        # Q objects chosen for bidirectional relationship checking in single query
        existing = Friendship.objects.filter(
            Q(from_user=request.user, to_user_id=to_user_id) |
            Q(from_user_id=to_user_id, to_user=request.user)
        ).first()  # Returns first match or None for existence check
        
        # Return error response if friendship already exists
        if existing:
            # Dictionary chosen for structured error response format
            return Response(
                {'detail': 'Friendship already exists'},  # Dict[str, str]
                status=status.HTTP_400_BAD_REQUEST  # HTTP status code for client error
            )
        
        # Call parent create method if no duplicate found
        return super().create(request, *args, **kwargs)  # Response object


class AcceptFriendRequestView(BaseAuthenticatedView):
    """
    API view for accepting friend requests.
    
    This view inherits from BaseAuthenticatedView to demonstrate inheritance
    and reuse authentication logic. Uses try-except for error handling and
    database model updates for state changes. Integer IDs are used for
    efficient database lookups.
    
    Inherits:
        BaseAuthenticatedView: Custom base class with authentication utilities
    """
    
    def post(self, request, friendship_id: int) -> Response:
        """
        Accept a pending friend request.
        
        This method demonstrates why try-except was chosen over if-else:
        - Handles DoesNotExist exception gracefully
        - Atomic database operations
        - Clear error messaging for API consumers
        
        Args:
            request: HTTP request object with user authentication
            friendship_id (int): Database ID of friendship to accept
            
        Returns:
            Response: HTTP response with success or error message
        """
        try:
            # Get specific friendship request for current user
            # Integer ID chosen for efficient primary key lookup
            friendship = Friendship.objects.get(
                id=friendship_id,  # Primary key lookup - int
                to_user=request.user,  # Ensure user is request recipient
                status='pending'  # String literal for status filtering
            )
            
            # Update friendship status to accepted
            friendship.status = 'accepted'  # String value for choice field
            friendship.save()  # Database update operation
            
            # Return success response with confirmation message
            return Response({'detail': 'Friend request accepted'})  # Dict[str, str]
            
        except Friendship.DoesNotExist:
            # Handle case where friendship request doesn't exist or not pending
            # Exception handling chosen for clean error management
            return self.handle_not_found('Friend request')  # Inherited method usage

# Music Discovery and Matching - Algorithm for finding compatible users
class MusicMatchingView(BaseAuthenticatedView):
    """
    API view for finding users with similar music taste.
    
    This view inherits from BaseAuthenticatedView to demonstrate inheritance
    and implements a music recommendation algorithm. Uses Set data structure
    for efficient genre matching, QuerySet annotations for database-level
    counting, and excludes existing friends to suggest new connections.
    
    Algorithm:
    1. Extract user's liked genres using Set for O(1) lookups
    2. Find existing friends using bidirectional relationship queries
    3. Match users by common genre preferences with database aggregation
    4. Return top matches ordered by similarity score
    
    Inherits:
        BaseAuthenticatedView: Custom base class with authentication utilities
    """
    
    def get(self, request) -> Response:
        """
        Get list of users with similar music preferences.
        
        This method demonstrates why different data structures were chosen:
        - Set for genres: O(1) lookup performance for membership testing
        - QuerySet for database queries: Lazy evaluation and database optimization
        - List for final results: Ordered collection for API response
        
        Args:
            request: HTTP request object with user authentication
            
        Returns:
            Response: HTTP response with list of matched users
        """
        # Get current authenticated user object
        user = request.user  # User object from authentication middleware
        
        # Extract user's liked genres using Set for efficient lookups
        # Set chosen over List for O(1) membership testing performance
        user_liked_genres = set()  # Set[str] for genre storage
        
        # Get user's liked song interactions with related song data
        # select_related() chosen to optimize database queries with JOIN
        user_interactions = UserSongInteraction.objects.filter(
            user=user,  # User object for relationship filtering
            interaction_type='like'  # String literal for choice field filtering
        ).select_related('song')  # Optimize with database JOIN
        
        # Build set of liked genres from user interactions
        # For loop chosen over list comprehension for clarity with set operations
        for interaction in user_interactions:
            user_liked_genres.add(interaction.song.genre)  # String genre added to set
        
        # Get existing friends to exclude from recommendations
        # values_list() chosen for memory efficiency - returns tuples not objects
        existing_friends = Friendship.objects.filter(
            Q(from_user=user) | Q(to_user=user)  # Bidirectional friendship lookup
        ).values_list('from_user', 'to_user')  # Tuple[int, int] for efficiency
        
        # Extract friend IDs using Set for O(1) lookup performance
        # Set chosen over List for efficient membership testing in exclude clause
        friend_ids = set()  # Set[int] for user ID storage
        
        # Process friendship tuples to extract friend IDs
        # For loop chosen for clear logic handling bidirectional relationships
        for from_user, to_user in existing_friends:
            # Add the other user's ID (not current user's ID)
            friend_ids.add(from_user if from_user != user.id else to_user)  # int
        
        # Find users with similar music taste using database aggregation
        # QuerySet.annotate() chosen for database-level counting efficiency
        matches = User.objects.exclude(
            id=user.id  # Exclude current user from results
        ).exclude(
            id__in=friend_ids  # Exclude existing friends using Set
        ).filter(
            song_interactions__interaction_type='like',  # Only liked songs
            song_interactions__song__genre__in=user_liked_genres  # Genre matching with Set
        ).annotate(
            common_likes=Count('song_interactions')  # Database-level counting
        ).order_by('-common_likes')[:MAX_SUGGESTIONS]  # Descending order, limited results
        
        # Serialize matched users for JSON response
        # many=True chosen for list serialization
        serializer = UserSerializer(matches, many=True)  # List serialization
        
        # Return HTTP response with serialized user data
        return Response(serializer.data)  # Dict response with user list

# Currently Listening
class CurrentlyListeningView(generics.ListCreateAPIView):
    """
    API view for managing currently listening status.
    
    This view inherits from ListCreateAPIView to provide both listing and creation
    functionality. Supports both Spotify tracks and local songs with conditional
    data handling. Uses Set data structure for efficient friend ID processing
    and select_related for database query optimization.
    
    Features:
    - List friends' currently listening status
    - Create/update user's currently listening status
    - Support for both Spotify and local music sources
    - Privacy controls through user profile settings
    
    Attributes:
        serializer_class (Serializer): CurrentlyListening serializer - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for transforming currently listening data
    serializer_class = CurrentlyListeningSerializer
    
    # Tuple of permission classes - ensures only authenticated users can access
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        """
        Get queryset of friends' currently listening status.
        
        This method demonstrates why Set was chosen over List for friend IDs:
        - O(1) membership testing for efficient filtering
        - Automatic duplicate removal
        - Memory efficient for large friend lists
        
        Returns:
            QuerySet: Filtered CurrentlyListening objects for friends
        """
        # Get current authenticated user object
        user = self.request.user  # User object from authentication middleware
        
        # Get accepted friendships for current user
        # values_list() chosen for memory efficiency - returns tuples not objects
        friends = Friendship.objects.filter(
            Q(from_user=user) | Q(to_user=user),  # Bidirectional friendship lookup
            status='accepted'  # String literal for accepted friendships only
        ).values_list('from_user', 'to_user')  # Tuple[int, int] for efficiency
        
        # Extract friend IDs using Set for efficient processing
        # Set chosen over List for O(1) membership testing in filter
        friend_ids = set()  # Set[int] for user ID storage
        
        # Process friendship tuples to extract friend IDs
        # For loop chosen for clear logic handling bidirectional relationships
        for from_user, to_user in friends:
            # Add the other user's ID (not current user's ID)
            friend_ids.add(from_user if from_user != user.id else to_user)  # int
        
        # Return filtered currently listening records for friends
        # select_related() chosen to optimize database queries with JOINs
        return CurrentlyListening.objects.filter(
            user__in=friend_ids,  # Filter by friend IDs using Set
            is_active=True,  # Boolean field for active listening status
            user__profile__show_currently_listening=True  # Privacy setting check
        ).select_related('user', 'song')  # Optimize with database JOINs
    
    def create(self, request, *args, **kwargs) -> Response:
        """
        Create or update user's currently listening status.
        
        This method demonstrates why Dictionary was chosen for defaults:
        - Key-value structure for field updates
        - Easy merging with conditional data
        - Clear mapping of field names to values
        
        Supports both Spotify tracks and local songs with conditional logic.
        
        Args:
            request: HTTP request object containing track data
            *args: Variable positional arguments
            **kwargs: Variable keyword arguments
            
        Returns:
            Response: HTTP response with created/updated listening status
        """
        # Extract track data from request - Dictionary for structured data
        spotify_track = request.data.get('spotify_track')  # Dict or None
        song_id = request.data.get('song')  # int or None
        
        # Initialize defaults dictionary for field updates
        # Dictionary chosen for key-value field mapping
        defaults = {'is_active': True}  # Dict[str, Any]
        
        # Handle Spotify track data with conditional logic
        if spotify_track:
            # Dictionary.get() chosen for safe access with default values
            # Nested dictionary access for complex JSON structure
            defaults.update({
                'spotify_track_id': spotify_track.get('id'),  # String ID from Spotify API
                'track_name': spotify_track.get('name'),  # String track name
                'artist_name': spotify_track.get('artists', [{}])[0].get('name', '') if spotify_track.get('artists') else '',  # Safe nested access
                'album_name': spotify_track.get('album', {}).get('name', ''),  # String album name
                'cover_image_url': spotify_track.get('album', {}).get('images', [{}])[0].get('url', '') if spotify_track.get('album', {}).get('images') else '',  # Safe image URL access
                'spotify_url': spotify_track.get('external_urls', {}).get('spotify', ''),  # String Spotify URL
                'song': None  # Clear local song reference for Spotify tracks
            })
        elif song_id:
            # Handle local song data - clear Spotify-specific fields
            # Dictionary.update() chosen for bulk field assignment
            defaults.update({
                'song_id': song_id,  # Integer foreign key to local song
                'spotify_track_id': None,  # Clear Spotify ID
                'track_name': None,  # Clear Spotify track name
                'artist_name': None,  # Clear Spotify artist name
                'album_name': None,  # Clear Spotify album name
                'cover_image_url': None,  # Clear Spotify cover image
                'spotify_url': None  # Clear Spotify URL
            })
        
        # Update or create currently listening record
        # get_or_create() chosen for atomic upsert operation
        current_listening, created = CurrentlyListening.objects.update_or_create(
            user=request.user,  # User object for relationship
            defaults=defaults  # Dictionary of field updates
        )
        
        # Serialize and return the created/updated object
        serializer = self.get_serializer(current_listening)  # Serializer instance
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)  # HTTP response with appropriate status

# User Search and Discovery - Finding users by name or username
class UserSearchView(generics.ListAPIView):
    """
    API view for searching users by username or name.
    
    This view inherits from ListAPIView for built-in pagination and filtering.
    Uses Q objects for complex OR queries across multiple fields and limits
    results to prevent performance issues. String filtering with case-insensitive
    matching provides flexible user search functionality.
    
    Attributes:
        serializer_class (Serializer): User serializer - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for transforming user data to JSON
    serializer_class = UserSerializer
    
    # Tuple of permission classes - ensures only authenticated users can search
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        """
        Get filtered queryset of users matching search query.
        
        This method demonstrates why Q objects were chosen over separate queries:
        - Single database query for multiple field searches
        - Complex OR logic for flexible matching
        - Case-insensitive search with icontains lookup
        
        Returns:
            QuerySet: Filtered User objects matching search criteria
        """
        # Get search query from URL parameters - String with empty default
        query = self.request.query_params.get('q', '')  # str
        
        # Return filtered users if query provided, otherwise empty queryset
        if query:
            # Search across multiple user fields using Q objects
            # Q objects chosen for complex OR logic in single database query
            return User.objects.filter(
                Q(username__icontains=query) |  # Case-insensitive username search
                Q(first_name__icontains=query) |  # Case-insensitive first name search
                Q(last_name__icontains=query),  # Case-insensitive last name search
                profile__is_public=True  # Boolean field for privacy filtering
            ).exclude(
                id=self.request.user.id  # Exclude current user from results
            )[:MAX_SEARCH_RESULTS]  # Limit results using constant for performance
        
        # Return empty queryset if no search query provided
        # none() chosen for efficient empty result set
        return User.objects.none()  # Empty QuerySet


# Favorites - User preference management
class UserFavoritesView(generics.ListCreateAPIView):
    """
    API view for managing user favorites (songs, artists, users).
    
    This view inherits from ListCreateAPIView to provide both listing and creation
    functionality for user favorites. Supports multiple favorite types through
    polymorphic model design and filters results by authenticated user.
    
    Features:
    - List user's favorite items (songs, artists, users)
    - Create new favorite items
    - Automatic user assignment through authentication
    
    Attributes:
        serializer_class (Serializer): UserFavorite serializer - Class for data transformation
        permission_classes (tuple): Authentication requirements - Tuple for access control
    """
    
    # Serializer class for transforming favorite data to JSON
    serializer_class = UserFavoriteSerializer
    
    # Tuple of permission classes - ensures only authenticated users can access
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        """
        Get filtered queryset of user's favorite items.
        
        This method demonstrates why QuerySet filtering was chosen:
        - Database-level filtering for efficiency
        - Automatic user isolation for security
        - Lazy evaluation for memory optimization
        
        Returns:
            QuerySet: Filtered UserFavorite objects for current user
        """
        # Filter favorites for current authenticated user only
        # filter() chosen for database-level security and efficiency
        return UserFavorite.objects.filter(
            user=self.request.user  # User object for relationship filtering
        )

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def suggested_friends(request):
    """
    Function-based view for suggesting friends based on music taste similarity.
    
    This function demonstrates why function-based views were chosen over class-based:
    - Simple single-purpose endpoint
    - Complex algorithm logic better suited for procedural approach
    - Direct control over response format
    
    Algorithm:
    1. Extract user's liked genres using Set for O(1) lookups
    2. Find existing friends using bidirectional relationship queries
    3. Match users by common genre preferences with database aggregation
    4. Return top matches ordered by similarity score
    
    Args:
        request: HTTP request object with user authentication
        
    Returns:
        Response: HTTP response with list of suggested friends
    """
    # Get current authenticated user object
    user = request.user  # User object from authentication middleware
    
    # Extract user's favorite genres using Set for efficient lookups
    # Set chosen over List for O(1) membership testing performance
    user_genres = set()  # Set[str] for genre storage
    
    # Get user's liked song interactions with related song data
    # select_related() chosen to optimize database queries with JOIN
    user_interactions = UserSongInteraction.objects.filter(
        user=user,  # User object for relationship filtering
        interaction_type='like'  # String literal for choice field filtering
    ).select_related('song')  # Optimize with database JOIN
    
    # Build set of liked genres from user interactions
    # For loop chosen over list comprehension for clarity with set operations
    for interaction in user_interactions:
        user_genres.add(interaction.song.genre)  # String genre added to set
    
    # Get existing friends to exclude from recommendations
    # values_list() chosen for memory efficiency - returns tuples not objects
    existing_friends = Friendship.objects.filter(
        Q(from_user=user) | Q(to_user=user)  # Bidirectional friendship lookup
    ).values_list('from_user', 'to_user')  # Tuple[int, int] for efficiency
    
    # Extract friend IDs using Set for O(1) lookup performance
    # Set chosen over List for efficient membership testing in exclude clause
    friend_ids = set()  # Set[int] for user ID storage
    
    # Process friendship tuples to extract friend IDs
    # For loop chosen for clear logic handling bidirectional relationships
    for from_user, to_user in existing_friends:
        # Add the other user's ID (not current user's ID)
        friend_ids.add(from_user if from_user != user.id else to_user)  # int
    
    # Find users with similar music taste using database aggregation
    # QuerySet.annotate() chosen for database-level counting efficiency
    final_suggestions = User.objects.exclude(
        id=user.id  # Exclude current user from results
    ).filter(
        song_interactions__interaction_type='like',  # Only liked songs
        song_interactions__song__genre__in=user_genres,  # Genre matching with Set
        profile__is_public=True  # Boolean field for privacy filtering
    ).exclude(
        id__in=friend_ids  # Exclude existing friends using Set
    ).annotate(
        similarity_score=Count('song_interactions')  # Database-level counting
    ).order_by('-similarity_score')[:10]  # Descending order, limited results
    
    # Serialize matched users for JSON response
    # many=True chosen for list serialization
    serializer = UserSerializer(final_suggestions, many=True)  # List serialization
    
    # Return HTTP response with serialized user data
    return Response(serializer.data)  # Dict response with user list

class UserStatisticsView(BaseAuthenticatedView):
    """
    API view for retrieving comprehensive user statistics and achievements.
    
    This view inherits from BaseAuthenticatedView to demonstrate inheritance
    and provides detailed analytics about user activity. Uses database
    aggregation functions for efficient calculations and datetime operations
    for time-based filtering. Dictionary structure organizes complex response data.
    
    Features:
    - Total likes and listening time statistics
    - Most played genre analysis
    - Friend count and social metrics
    - Recent activity tracking (7-day window)
    - Achievement system with unlock conditions
    
    Inherits:
        BaseAuthenticatedView: Custom base class with authentication utilities
    """
    
    def get(self, request) -> Response:
        """
        Get comprehensive user statistics and achievements.
        
        This method demonstrates why different data structures and functions were chosen:
        - Count() for efficient database aggregation
        - Sum() for mathematical operations at database level
        - Dictionary for structured response organization
        - List for achievement collections
        - Datetime for time-based calculations
        
        Args:
            request: HTTP request object with user authentication
            
        Returns:
            Response: HTTP response with comprehensive user statistics
        """
        # Get current authenticated user object
        user = request.user  # User object from authentication middleware
        
        # Calculate total songs liked using database aggregation
        # Count() chosen for efficient database-level counting
        total_likes = UserSongInteraction.objects.filter(
            user=user,  # User object for relationship filtering
            interaction_type='like'  # String literal for choice field filtering
        ).count()  # Integer count from database
        
        # Calculate total listening time using database aggregation
        # Sum() chosen for mathematical operations at database level
        from django.db import models
        total_listening_time = ListeningSession.objects.filter(
            user=user  # User object for relationship filtering
        ).aggregate(
            total=models.Sum('duration_minutes')  # Database-level sum operation
        )['total'] or 0  # Integer minutes with null handling
        
        # Find most played genre using database aggregation and grouping
        # values() and annotate() chosen for GROUP BY functionality
        genre_stats = UserSongInteraction.objects.filter(
            user=user,  # User object for relationship filtering
            interaction_type='like'  # String literal for choice field filtering
        ).values(
            'song__genre'  # String field for grouping
        ).annotate(
            count=Count('song__genre')  # Database-level counting per group
        ).order_by('-count').first()  # Descending order, get top result
        
        # Extract most played genre with null handling
        # Dictionary access chosen for safe key extraction
        most_played_genre = genre_stats['song__genre'] if genre_stats else None  # str or None
        
        # Calculate friend count using database aggregation
        # Count() chosen for efficient bidirectional relationship counting
        friend_count = Friendship.objects.filter(
            Q(from_user=user) | Q(to_user=user),  # Bidirectional friendship lookup
            status='accepted'  # String literal for accepted friendships only
        ).count()  # Integer count from database
        
        # Calculate recent activity using datetime filtering
        # datetime and timedelta chosen for precise time calculations
        from datetime import datetime, timedelta
        week_ago = datetime.now() - timedelta(days=7)  # datetime object for 7 days ago
        
        # Count recent likes using time-based filtering
        # gte lookup chosen for greater-than-or-equal date comparison
        recent_likes = UserSongInteraction.objects.filter(
            user=user,  # User object for relationship filtering
            interaction_type='like',  # String literal for choice field filtering
            created_at__gte=week_ago  # datetime comparison for recent activity
        ).count()  # Integer count from database
        
        # Build comprehensive response using Dictionary structure
        # Dictionary chosen for organized key-value data structure
        return Response({
            'total_likes': total_likes,  # Integer statistic
            'total_listening_time_minutes': total_listening_time,  # Integer statistic
            'most_played_genre': most_played_genre,  # String or None
            'friend_count': friend_count,  # Integer statistic
            'recent_activity': {  # Nested dictionary for activity metrics
                'likes_this_week': recent_likes  # Integer statistic
            },
            'achievements': [  # List chosen for ordered achievement collection
                {  # Dictionary for structured achievement data
                    'name': 'Music Lover',  # String achievement name
                    'description': 'Liked 50+ songs',  # String description
                    'unlocked': total_likes >= 50  # Boolean unlock condition
                },
                {  # Dictionary for structured achievement data
                    'name': 'Social Butterfly',  # String achievement name
                    'description': 'Have 10+ friends',  # String description
                    'unlocked': friend_count >= 10  # Boolean unlock condition
                },
                {  # Dictionary for structured achievement data
                    'name': 'Dedicated Listener',  # String achievement name
                    'description': 'Listened for 100+ minutes',  # String description
                    'unlocked': total_listening_time >= 100  # Boolean unlock condition
                },
                {  # Dictionary for structured achievement data
                    'name': 'Active User',  # String achievement name
                    'description': 'Liked 5+ songs this week',  # String description
                    'unlocked': recent_likes >= 5  # Boolean unlock condition
                }
            ]
        })  # Dictionary response with comprehensive user statistics
