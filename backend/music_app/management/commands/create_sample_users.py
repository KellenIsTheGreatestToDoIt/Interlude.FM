from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from music_app.models import Song, UserSongInteraction
from users.models import UserProfile

class Command(BaseCommand):
    help = 'Create sample users with music preferences'

    def handle(self, *args, **options):
        # Sample users data
        sample_users = [
            {
                'username': 'musiclover123',
                'first_name': 'Alex',
                'last_name': 'Johnson',
                'email': 'alex@example.com',
                'bio': 'Love discovering new music and sharing vibes!',
                'favorite_genres': 'Rock, Pop, Indie',
                'music_discovery_preference': 'mixed'
            },
            {
                'username': 'rockfan_sarah',
                'first_name': 'Sarah',
                'last_name': 'Williams',
                'email': 'sarah@example.com',
                'bio': 'Rock music enthusiast since the 90s',
                'favorite_genres': 'Rock, Grunge, Alternative',
                'music_discovery_preference': 'indie'
            },
            {
                'username': 'popstar_mike',
                'first_name': 'Mike',
                'last_name': 'Davis',
                'email': 'mike@example.com',
                'bio': 'Pop music is life! Always up for new hits',
                'favorite_genres': 'Pop, Synth-pop, Dance',
                'music_discovery_preference': 'mainstream'
            },
            {
                'username': 'funkmaster_jen',
                'first_name': 'Jennifer',
                'last_name': 'Brown',
                'email': 'jen@example.com',
                'bio': 'Funk, soul, and R&B are my jam',
                'favorite_genres': 'Funk, R&B, Soul',
                'music_discovery_preference': 'underground'
            },
            {
                'username': 'hiphop_carlos',
                'first_name': 'Carlos',
                'last_name': 'Rodriguez',
                'email': 'carlos@example.com',
                'bio': 'Hip-hop head with eclectic taste',
                'favorite_genres': 'Hip-hop, Rap, Trap',
                'music_discovery_preference': 'mixed'
            }
        ]

        # User-song interactions (likes)
        user_song_preferences = {
            'musiclover123': ['Bohemian Rhapsody', 'Billie Jean', 'Imagine', 'Bad Guy'],
            'rockfan_sarah': ['Bohemian Rhapsody', 'Smells Like Teen Spirit', 'Imagine'],
            'popstar_mike': ['Billie Jean', 'Bad Guy', 'Blinding Lights', 'Uptown Funk'],
            'funkmaster_jen': ['Superstition', 'Uptown Funk', 'Redbone'],
            'hiphop_carlos': ['Sicko Mode', 'Redbone', 'Bad Guy']
        }

        self.stdout.write("Creating sample users...")
        
        for user_data in sample_users:
            username = user_data['username']
            
            # Check if user already exists
            if User.objects.filter(username=username).exists():
                self.stdout.write(f"Skipped (already exists): {username}")
                continue
            
            # Create user
            user = User.objects.create_user(
                username=username,
                first_name=user_data['first_name'],
                last_name=user_data['last_name'],
                email=user_data['email'],
                password='samplepass123'  # Default password for sample users
            )
            
            # Update user profile
            profile = user.profile
            profile.bio = user_data['bio']
            profile.favorite_genres = user_data['favorite_genres']
            profile.music_discovery_preference = user_data['music_discovery_preference']
            profile.is_public = True
            profile.allow_friend_requests = True
            profile.save()
            
            self.stdout.write(f"Created user: {username}")
            
            # Add song interactions
            if username in user_song_preferences:
                for song_title in user_song_preferences[username]:
                    try:
                        song = Song.objects.get(title=song_title)
                        interaction, created = UserSongInteraction.objects.get_or_create(
                            user=user,
                            song=song,
                            defaults={'interaction_type': 'like'}
                        )
                        if created:
                            self.stdout.write(f"  Added like for: {song_title}")
                    except Song.DoesNotExist:
                        self.stdout.write(f"  Song not found: {song_title}")
        
        self.stdout.write("\nSample users creation completed!")
        self.stdout.write("\nUsers can now discover each other based on music preferences.")
        self.stdout.write("Default password for all sample users: samplepass123")