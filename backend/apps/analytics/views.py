import numpy as np
import pandas as pd
from django.db.models import Count, Q, Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.establishments.filters import filter_establishments
from apps.establishments.models import Establishment
from apps.imports.models import ImportBatch


def all_establishments():
    return Establishment.objects.select_related('import_batch').all()


def pct(value, total):
    return round(float(np.divide(value * 100, total)) if total else 0, 1)


class OverviewAnalyticsView(APIView):
    def get(self, request):
        establishments = filter_establishments(all_establishments(), request.query_params)
        batches = ImportBatch.objects.all()
        counts = establishments.aggregate(
            total=Count('id'),
            with_website=Count('id', filter=Q(website_status=Establishment.WebsiteStatus.HAS_WEBSITE)),
            without_website=Count('id', filter=Q(website_status=Establishment.WebsiteStatus.NO_WEBSITE)),
            unverified=Count('id', filter=Q(website_status=Establishment.WebsiteStatus.UNVERIFIED)),
            with_phone=Count('id', filter=~Q(phone='')),
            with_email=Count('id', filter=~Q(email='')),
            with_address=Count('id', filter=~Q(address='') & ~Q(city='') & ~Q(state='')),
            with_social=Count('id', filter=~Q(instagram='')),
            with_category=Count('id', filter=~Q(category='')),
        )
        total_imported = batches.aggregate(total=Sum('total_records'))['total'] or 0
        duplicates = batches.aggregate(total=Sum('duplicate_records'))['total'] or 0
        total = counts['total']
        insufficient = establishments.filter(phone='', email='', address='', city='', instagram='').count()
        return Response({
            'total_imported': total_imported,
            'valid_records': total,
            'duplicate_records': duplicates,
            'total_establishments': total,
            'with_website': counts['with_website'],
            'without_website': counts['without_website'],
            'unverified': counts['unverified'],
            'opportunity_percentage': pct(counts['without_website'], total),
            'data_quality': {
                'with_phone': counts['with_phone'], 'with_email': counts['with_email'],
                'with_complete_address': counts['with_address'], 'with_social': counts['with_social'],
                'with_category': counts['with_category'], 'insufficient_information': insufficient,
            },
        })


class CategoryAnalyticsView(APIView):
    def get(self, request):
        queryset = filter_establishments(all_establishments(), request.query_params)
        frame = pd.DataFrame.from_records(queryset.values('category', 'website_status'))
        if frame.empty:
            return Response({'total_establishments': 0, 'categories': []})
        frame['category'] = frame['category'].replace('', 'Não informado').fillna('Não informado')
        grouped = frame.groupby('category', dropna=False).agg(
            total=('website_status', 'size'),
            with_website=('website_status', lambda values: int((values == Establishment.WebsiteStatus.HAS_WEBSITE).sum())),
            without_website=('website_status', lambda values: int((values == Establishment.WebsiteStatus.NO_WEBSITE).sum())),
            unverified=('website_status', lambda values: int((values == Establishment.WebsiteStatus.UNVERIFIED).sum())),
        ).reset_index().sort_values(['without_website', 'total'], ascending=False)
        rows = []
        for item in grouped.to_dict('records'):
            rows.append({**item, 'opportunity_percentage': pct(item['without_website'], item['total']), 'base_percentage': pct(item['total'], len(frame.index))})
        return Response({'total_establishments': len(frame.index), 'categories': rows})


class LocationAnalyticsView(APIView):
    def get(self, request):
        queryset = filter_establishments(all_establishments(), request.query_params)
        frame = pd.DataFrame.from_records(queryset.values('city', 'state', 'website_status'))
        if frame.empty:
            return Response({'total_establishments': 0, 'locations': []})
        frame['city'] = frame['city'].replace('', 'Não informada').fillna('Não informada')
        frame['state'] = frame['state'].replace('', 'Não informado').fillna('Não informado')
        grouped = frame.groupby(['city', 'state'], dropna=False).agg(
            total=('website_status', 'size'),
            opportunities=('website_status', lambda values: int((values == Establishment.WebsiteStatus.NO_WEBSITE).sum())),
            with_website=('website_status', lambda values: int((values == Establishment.WebsiteStatus.HAS_WEBSITE).sum())),
            unverified=('website_status', lambda values: int((values == Establishment.WebsiteStatus.UNVERIFIED).sum())),
        ).reset_index().sort_values(['opportunities', 'total'], ascending=False)
        rows = [{**item, 'opportunity_percentage': pct(item['opportunities'], item['total']), 'base_percentage': pct(item['total'], len(frame.index))} for item in grouped.to_dict('records')]
        return Response({'total_establishments': len(frame.index), 'locations': rows})
