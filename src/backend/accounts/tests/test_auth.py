from django.contrib.auth.models import User
from django.test import TestCase


class RegisterViewTest(TestCase):
    def test_register_creates_user_and_returns_tokens(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'reporter1', 'email': 'r@test.com', 'password': 'StrongPass1!',
        }, content_type='application/json')
        self.assertEqual(response.status_code, 201)
        self.assertIn('access', response.json())
        self.assertIn('refresh', response.json())
        self.assertTrue(User.objects.filter(username='reporter1').exists())

    def test_register_missing_password_returns_400(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'reporter2', 'email': 'r2@test.com',
        }, content_type='application/json')
        self.assertEqual(response.status_code, 400)

    def test_register_short_password_returns_400(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'reporter3', 'email': 'r3@test.com', 'password': 'short',
        }, content_type='application/json')
        self.assertEqual(response.status_code, 400)

    def test_login_returns_tokens(self):
        User.objects.create_user('loginuser', password='pass1234!')
        response = self.client.post('/api/auth/login/', {
            'username': 'loginuser', 'password': 'pass1234!',
        }, content_type='application/json')
        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.json())

    def test_me_returns_current_user(self):
        from rest_framework.test import APIClient
        user = User.objects.create_user('meuser', password='pass1234!')
        client = APIClient()
        client.force_authenticate(user=user)
        response = client.get('/api/auth/me/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['username'], 'meuser')
        self.assertIn('is_moderator', response.json())
