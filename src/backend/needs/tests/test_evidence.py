import io
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from django.test import TestCase
from needs.models import AidNeed


def make_file(name, content=b'data', size=None):
    if size is not None:
        content = b'x' * size
    return SimpleUploadedFile(name, content)


class EvidenceUploadTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.reporter = User.objects.create_user('reporter', password='pass1234!')
        self.client.force_authenticate(user=self.reporter)
        self.base_payload = {
            'title': 'Broken water pump',
            'description': 'Main well pump is broken',
            'category': 'water',
            'urgency': 'critical',
            'latitude': 39.80,
            'longitude': -89.64,
        }

    def _post(self, evidence=None):
        payload = dict(self.base_payload)
        if evidence is not None:
            payload['evidence'] = evidence
        return self.client.post('/api/needs/', payload, format='multipart')

    def test_submit_without_evidence_succeeds(self):
        response = self._post()
        self.assertEqual(response.status_code, 201)
        need = AidNeed.objects.get(pk=response.json()['need']['id'])
        self.assertFalse(bool(need.evidence))

    def test_submit_with_jpg_evidence_succeeds(self):
        f = make_file('proof.jpg')
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 201)
        need = AidNeed.objects.get(pk=response.json()['need']['id'])
        self.assertIn('evidence/', need.evidence.name)

    def test_submit_with_png_evidence_succeeds(self):
        f = make_file('photo.png')
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 201)

    def test_submit_with_pdf_evidence_succeeds(self):
        f = make_file('doc.pdf')
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 201)

    def test_unsupported_file_type_returns_400(self):
        f = make_file('virus.exe')
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 400)
        self.assertIn('evidence', response.json())
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_unsupported_file_type_txt_returns_400(self):
        f = make_file('notes.txt')
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_file_exceeding_5mb_returns_400(self):
        f = make_file('big.jpg', size=5 * 1024 * 1024 + 1)
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 400)
        self.assertIn('evidence', response.json())
        self.assertEqual(AidNeed.objects.count(), 0)

    def test_file_exactly_5mb_is_accepted(self):
        f = make_file('max.jpg', size=5 * 1024 * 1024)
        response = self._post(evidence=f)
        self.assertEqual(response.status_code, 201)
