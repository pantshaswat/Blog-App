from django.test import TestCase, Client
from django.contrib.auth import get_user_model
from .models import Post, BlacklistedToken
from .auth import generate_tokens, decode_jwt
import json

User = get_user_model()

class AuthTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.user_data = {
            'username': 'testuser',
            'password': 'testpass123',
            'email': 'test@example.com'
        }

    def test_register_success(self):
        response = self.client.post(
            '/api/register/',
            json.dumps(self.user_data),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn('access_token', data)
        self.assertIn('refresh_token', data)

    def test_register_validation_errors(self):
        invalid_data = {
            'username': 'ab',  # Too short
            'password': '123',  # Too short, no letters
            'email': 'invalid-email'
        }
        response = self.client.post(
            '/api/register/',
            json.dumps(invalid_data),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertIn('errors', data)

    def test_login_success(self):
        User.objects.create_user(**self.user_data)
        
        login_data = {
            'username': self.user_data['username'],
            'password': self.user_data['password']
        }
        response = self.client.post(
            '/api/login/',
            json.dumps(login_data),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('access_token', data)

    def test_refresh_token(self):
        user = User.objects.create_user(**self.user_data)
        access_token, refresh_token = generate_tokens(user)
        
        response = self.client.post(
            '/api/refresh/',
            json.dumps({'refresh_token': refresh_token}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('access_token', data)

class PostTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123',
            email='test@example.com'
        )
        self.access_token, _ = generate_tokens(self.user)
        self.post_data = {
            'title': 'Test Post Title',
            'content': 'This is test content for the post.'
        }

    def test_create_post_success(self):
        response = self.client.post(
            '/api/posts/create/',
            json.dumps(self.post_data),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.access_token}'
        )
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertEqual(data['title'], self.post_data['title'])

    def test_get_posts_with_pagination(self):
        # Create multiple posts
        for i in range(15):
            Post.objects.create(
                title=f'Post {i}',
                content=f'Content for post {i}',
                author=self.user
            )
        
        response = self.client.get('/api/posts/?page=1&page_size=10')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data['posts']), 10)
        self.assertIn('pagination', data)

    def test_update_post_success(self):
        post = Post.objects.create(
            title='Original Title',
            content='Original content',
            author=self.user
        )
        
        update_data = {
            'title': 'Updated Title',
            'content': 'Updated content for the post.'
        }
        
        response = self.client.put(
            f'/api/posts/{post.id}/update/',
            json.dumps(update_data),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.access_token}'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['title'], update_data['title'])

class ValidationTestCase(TestCase):
    def test_auth_validation(self):
        from .validators import AuthValidator
        
        # Test invalid data
        errors = AuthValidator.validate_registration({
            'username': 'ab',
            'password': '123',
            'email': 'invalid'
        })
        
        self.assertIn('username', errors)
        self.assertIn('password', errors)
        self.assertIn('email', errors)

    def test_post_validation(self):
        from .validators import PostValidator
        
        # Test invalid data
        errors = PostValidator.validate_post({
            'title': 'ab',
            'content': 'short'
        })
        
        self.assertIn('title', errors)
        self.assertIn('content', errors)