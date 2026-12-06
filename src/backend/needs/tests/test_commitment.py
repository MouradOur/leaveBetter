from django.contrib.auth.models import User
from rest_framework.test import APIClient
from django.test import TestCase
from needs.models import AidNeed, AidCommitment


class OfferCommitmentTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.reporter = User.objects.create_user('reporter', password='pass1234!')
        self.volunteer = User.objects.create_user('volunteer', password='pass1234!')
        self.need = AidNeed.objects.create(
            reporter=self.reporter, title='Well broken', description='Pump out',
            category='water', urgency='critical', status='verified',
            latitude=39.80, longitude=-89.64,
        )
        self.valid_payload = {
            'contributions': 'Volunteer time',
            'message': 'I can help on Saturday',
            'contact': 'Available weekends',
        }

    def test_volunteer_can_commit_to_verified_need(self):
        self.client.force_authenticate(user=self.volunteer)
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['status'], 'offered')
        self.need.refresh_from_db()
        self.assertEqual(self.need.status, 'in_progress')

    def test_reporter_cannot_commit_to_own_need(self):
        self.client.force_authenticate(user=self.reporter)
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 403)
        self.assertIn('own need', response.json()['detail'])

    def test_commit_to_resolved_need_returns_400(self):
        self.need.status = AidNeed.Status.RESOLVED
        self.need.save()
        self.client.force_authenticate(user=self.volunteer)
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('no longer available', response.json()['detail'])

    def test_commit_to_rejected_need_returns_400(self):
        self.need.status = AidNeed.Status.REJECTED
        self.need.save()
        self.client.force_authenticate(user=self.volunteer)
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('no longer available', response.json()['detail'])

    def test_multiple_volunteers_can_commit_to_same_need(self):
        volunteer2 = User.objects.create_user('volunteer2', password='pass1234!')
        self.client.force_authenticate(user=self.volunteer)
        self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.client.force_authenticate(user=volunteer2)
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(AidCommitment.objects.filter(need=self.need).count(), 2)

    def test_already_in_progress_need_stays_in_progress(self):
        self.need.status = AidNeed.Status.IN_PROGRESS
        self.need.save()
        self.client.force_authenticate(user=self.volunteer)
        self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.need.refresh_from_db()
        self.assertEqual(self.need.status, 'in_progress')

    def test_missing_contributions_returns_400(self):
        self.client.force_authenticate(user=self.volunteer)
        payload = {'message': 'help', 'contact': 'weekends'}
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidCommitment.objects.count(), 0)

    def test_missing_contact_returns_400(self):
        self.client.force_authenticate(user=self.volunteer)
        payload = {'contributions': 'Volunteer time', 'message': 'help'}
        response = self.client.post(f'/api/needs/{self.need.pk}/commit/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidCommitment.objects.count(), 0)

    def test_commitment_contact_not_in_map_response(self):
        self.client.force_authenticate(user=self.volunteer)
        self.client.post(f'/api/needs/{self.need.pk}/commit/', self.valid_payload, format='json')
        self.client.force_authenticate(user=self.reporter)
        response = self.client.get('/api/needs/map/')
        for item in response.json():
            self.assertNotIn('contact', item)
