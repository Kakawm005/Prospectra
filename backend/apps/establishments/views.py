from django.shortcuts import get_object_or_404
from rest_framework import viewsets

from apps.establishments.filters import filter_establishments
from apps.establishments.models import Establishment
from apps.establishments.serializers import EstablishmentSerializer


class EstablishmentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EstablishmentSerializer

    def get_queryset(self):
        return filter_establishments(Establishment.objects.select_related('import_batch'), self.request.query_params)
