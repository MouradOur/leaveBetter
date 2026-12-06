from rest_framework import serializers
from .models import AidNeed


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


class AidNeedMapSerializer(serializers.ModelSerializer):
    class Meta:
        model = AidNeed
        fields = [
            'id', 'title', 'category', 'urgency',
            'status', 'latitude', 'longitude', 'is_flagged',
        ]
