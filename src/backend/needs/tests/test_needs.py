from django.contrib.auth.models import User
from rest_framework.test import APIClient
from django.test import TestCase
from needs.models import AidNeed


class SubmitAidNeedTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.reporter = User.objects.create_user('reporter', password='pass1234!')
        self.client.force_authenticate(user=self.reporter)
        self.valid_payload = {
            'title': 'Broken water pump',
            'description': 'Main well pump is broken',
            'category': 'water',
            'urgency': 'critical',
            'latitude': 39.80,
            'longitude': -89.64,
        }

    def test_submit_valid_need_returns_201_with_message(self):
        response = self.client.post('/api/needs/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn('message', data)
        self.assertIn('need', data)

    def test_submitted_need_has_pending_review_status(self):
        response = self.client.post('/api/needs/', self.valid_payload, format='json')
        self.assertEqual(response.json()['need']['status'], 'pending_review')
        need = AidNeed.objects.get(pk=response.json()['need']['id'])
        self.assertEqual(need.status, AidNeed.Status.PENDING_REVIEW)

    def test_submitted_need_is_linked_to_reporter(self):
        response = self.client.post('/api/needs/', self.valid_payload, format='json')
        need = AidNeed.objects.get(pk=response.json()['need']['id'])
        self.assertEqual(need.reporter, self.reporter)

    def test_missing_title_returns_400(self):
        payload = {**self.valid_payload}
        del payload['title']
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_missing_description_returns_400(self):
        payload = {**self.valid_payload}
        del payload['description']
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_missing_category_returns_400(self):
        payload = {**self.valid_payload}
        del payload['category']
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_missing_coordinates_returns_400(self):
        payload = {**self.valid_payload}
        del payload['latitude']
        del payload['longitude']
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_latitude_above_90_returns_400(self):
        payload = {**self.valid_payload, 'latitude': 95.0}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('latitude', response.json())
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_latitude_below_minus_90_returns_400(self):
        payload = {**self.valid_payload, 'latitude': -91.0}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_longitude_above_180_returns_400(self):
        payload = {**self.valid_payload, 'longitude': 190.0}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('longitude', response.json())
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_longitude_below_minus_180_returns_400(self):
        payload = {**self.valid_payload, 'longitude': -181.0}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_category_returns_400(self):
        payload = {**self.valid_payload, 'category': 'invalid_cat'}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_invalid_urgency_returns_400(self):
        payload = {**self.valid_payload, 'urgency': 'very_urgent'}
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_unauthenticated_request_returns_401(self):
        self.client.force_authenticate(user=None)
        response = self.client.post('/api/needs/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 401)

    def test_pending_need_not_visible_on_map(self):
        self.client.post('/api/needs/', self.valid_payload, format='json')
        response = self.client.get('/api/needs/map/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 0)

    def test_urgency_defaults_to_medium_when_omitted(self):
        payload = {**self.valid_payload}
        del payload['urgency']
        response = self.client.post('/api/needs/', payload, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['need']['urgency'], 'medium')
