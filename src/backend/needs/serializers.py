import os
from rest_framework import serializers
from .models import AidCommitment, AidNeed

_ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.pdf'}
_MAX_EVIDENCE_BYTES = 5 * 1024 * 1024


class AidNeedSerializer(serializers.ModelSerializer):
    class Meta:
        model = AidNeed
        fields = [
            'id', 'title', 'description', 'category', 'urgency',
            'status', 'latitude', 'longitude', 'evidence',
            'is_flagged', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'status', 'is_flagged', 'created_at', 'updated_at']

    def validate_latitude(self, value):
        if not -90 <= value <= 90:
            raise serializers.ValidationError('Latitude must be between -90 and 90.')
        return value

    def validate_longitude(self, value):
        if not -180 <= value <= 180:
            raise serializers.ValidationError('Longitude must be between -180 and 180.')
        return value

    def validate_evidence(self, value):
        if value is None:
            return value
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in _ALLOWED_EXTENSIONS:
            raise serializers.ValidationError(
                'Only JPG, PNG, and PDF files are accepted as evidence.'
            )
        if value.size > _MAX_EVIDENCE_BYTES:
            raise serializers.ValidationError('Evidence file must not exceed 5 MB.')
        return value


class AidNeedMapSerializer(serializers.ModelSerializer):
    class Meta:
        model = AidNeed
        fields = [
            'id', 'title', 'category', 'urgency',
            'status', 'latitude', 'longitude', 'is_flagged',
        ]


class AidCommitmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AidCommitment
        fields = ['id', 'status', 'contributions', 'message', 'contact', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']
