from rest_framework import serializers

from apps.establishments.models import Establishment


class EstablishmentSerializer(serializers.ModelSerializer):
    website_status_display = serializers.CharField(source='get_website_status_display', read_only=True)

    class Meta:
        model = Establishment
        exclude = ['deduplication_key', 'source_data']
