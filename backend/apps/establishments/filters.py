from django.db.models import Q


def filter_establishments(queryset, params):
    search = (params.get('search') or params.get('q') or '').strip()
    if search:
        queryset = queryset.filter(Q(name__icontains=search) | Q(category__icontains=search) | Q(city__icontains=search) | Q(state__icontains=search) | Q(website__icontains=search) | Q(email__icontains=search))
    for key, field in [('city', 'city__iexact'), ('state', 'state__iexact'), ('category', 'category__iexact'), ('website_status', 'website_status')]:
        value = (params.get(key) or '').strip()
        if value:
            queryset = queryset.filter(**{field: value})
    has_phone = params.get('has_phone')
    if has_phone is not None:
        queryset = queryset.exclude(phone='') if has_phone.lower() in ('true', '1', 'yes') else queryset.filter(phone='')
    has_email = params.get('has_email')
    if has_email is not None:
        queryset = queryset.exclude(email='') if has_email.lower() in ('true', '1', 'yes') else queryset.filter(email='')
    return queryset
