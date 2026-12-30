from django.db.models import Q


def filter_leads(queryset, params):
    search = (params.get('search') or params.get('q') or '').strip()
    if search:
        queryset = queryset.filter(Q(establishment__name__icontains=search) | Q(establishment__category__icontains=search) | Q(establishment__city__icontains=search) | Q(establishment__state__icontains=search) | Q(establishment__phone__icontains=search) | Q(establishment__website__icontains=search))
    for key, field in [('city', 'establishment__city__iexact'), ('state', 'establishment__state__iexact'), ('category', 'establishment__category__iexact'), ('website_status', 'establishment__website_status'), ('commercial_status', 'commercial_status')]:
        value = (params.get(key) or '').strip()
        if value:
            queryset = queryset.filter(**{field: value})
    min_score, max_score = params.get('min_score'), params.get('max_score')
    if min_score:
        queryset = queryset.filter(score__gte=min_score)
    if max_score:
        queryset = queryset.filter(score__lte=max_score)
    return queryset
