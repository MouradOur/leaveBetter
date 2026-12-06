from django.contrib.auth.models import User
from rest_framework.test import APIClient
from django.test import TestCase
from needs.models import AidNeed, ModerationLog


class ModerationTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.reporter = User.objects.create_user('reporter', password='pass1234!')
        self.moderator = User.objects.create_user('moderator', password='pass1234!')
        self.moderator.profile.is_moderator = True
        self.moderator.profile.save()
        self.need = AidNeed.objects.create(
            reporter=self.reporter, title='Water issue', description='Broken pump',
            category='water', urgency='critical', latitude=39.80, longitude=-89.64,
        )

    def test_non_moderator_cannot_access_pending_queue(self):
        self.client.force_authenticate(user=self.reporter)
        response = self.client.get('/api/needs/pending/')
        self.assertEqual(response.status_code, 403)

    def test_moderator_sees_pending_needs(self):
        self.client.force_authenticate(user=self.moderator)
        response = self.client.get('/api/needs/pending/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)

    def test_approve_sets_verified_and_logs_decision(self):
        self.client.force_authenticate(user=self.moderator)
        response = self.client.post(f'/api/needs/{self.need.pk}/approve/')
        self.assertEqual(response.status_code, 200)
        self.need.refresh_from_db()
        self.assertEqual(self.need.status, 'verified')
        self.assertEqual(ModerationLog.objects.filter(decision='approved').count(), 1)

    def test_approve_already_processed_returns_400(self):
        self.need.status = AidNeed.Status.VERIFIED
        self.need.save()
        self.client.force_authenticate(user=self.moderator)
        response = self.client.post(f'/api/needs/{self.need.pk}/approve/')
        self.assertEqual(response.status_code, 400)
        self.assertIn('already been processed', response.json()['detail'])

    def test_reject_without_reason_returns_400(self):
        self.client.force_authenticate(user=self.moderator)
        response = self.client.post(f'/api/needs/{self.need.pk}/reject/', {}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('reason is required', response.json()['detail'])

    def test_reject_with_reason_sets_rejected_and_logs(self):
        self.client.force_authenticate(user=self.moderator)
        response = self.client.post(
            f'/api/needs/{self.need.pk}/reject/',
            {'reason': 'Duplicate submission'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.need.refresh_from_db()
        self.assertEqual(self.need.status, 'rejected')
        log = ModerationLog.objects.get(decision='rejected')
        self.assertEqual(log.reason, 'Duplicate submission')

    def test_reject_already_processed_returns_400(self):
        self.need.status = AidNeed.Status.REJECTED
        self.need.save()
        self.client.force_authenticate(user=self.moderator)
        response = self.client.post(
            f'/api/needs/{self.need.pk}/reject/',
            {'reason': 'Duplicate'},
            format='json',
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn('already been processed', response.json()['detail'])
