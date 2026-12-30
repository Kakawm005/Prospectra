import csv

from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.establishments.filters import filter_establishments
from apps.leads.filters import filter_leads
from apps.leads.models import Lead
from apps.leads.serializers import LeadActivityCreateSerializer, LeadSerializer


class LeadViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LeadSerializer

    def get_queryset(self):
        queryset = Lead.objects.select_related('establishment', 'establishment__import_batch').prefetch_related('activities')
        return filter_leads(queryset, self.request.query_params)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='activities')
    def activities(self, request, pk=None):
        lead = self.get_object()
        serializer = LeadActivityCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(lead=lead)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='export')
    def export(self, request):
        queryset = self.get_queryset().select_related('establishment')
        response = HttpResponse(content_type='text/csv; charset=utf-8')
        response['Content-Disposition'] = 'attachment; filename="prospecta-leads.csv"'
        response.write('\ufeff')
        writer = csv.writer(response, delimiter=';')
        writer.writerow(['nome', 'categoria', 'cidade', 'estado', 'telefone', 'email', 'website', 'status_site', 'score', 'status_comercial'])
        for lead in queryset.iterator(chunk_size=1000):
            establishment = lead.establishment
            writer.writerow([establishment.name, establishment.category, establishment.city, establishment.state, establishment.phone, establishment.email, establishment.website, establishment.get_website_status_display(), lead.score, lead.get_commercial_status_display()])
        return response
