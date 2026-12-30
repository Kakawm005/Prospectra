from rest_framework import serializers

from apps.establishments.serializers import EstablishmentSerializer
from apps.leads.models import Lead, LeadActivity


class LeadActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadActivity
        fields = ['id', 'activity_type', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class LeadSerializer(serializers.ModelSerializer):
    establishment = EstablishmentSerializer(read_only=True)
    activities = LeadActivitySerializer(many=True, read_only=True)
    commercial_status_display = serializers.CharField(source='get_commercial_status_display', read_only=True)

    class Meta:
        model = Lead
        fields = ['id', 'establishment', 'score', 'score_breakdown', 'commercial_status', 'commercial_status_display', 'notes', 'created_at', 'updated_at', 'activities']
        read_only_fields = ['id', 'establishment', 'score', 'score_breakdown', 'created_at', 'updated_at', 'activities']


class LeadActivityCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadActivity
        fields = ['id', 'activity_type', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_activity_type(self, value):
        value = value.strip().lower()
        if not value:
            raise serializers.ValidationError('Informe o tipo da atividade.')
        return value
