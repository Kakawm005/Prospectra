from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.analytics.views import CategoryAnalyticsView, LocationAnalyticsView, OverviewAnalyticsView
from apps.establishments.views import EstablishmentViewSet
from apps.imports.views import ImportBatchViewSet
from apps.leads.views import LeadViewSet

router = DefaultRouter()
router.register('imports', ImportBatchViewSet, basename='import')
router.register('establishments', EstablishmentViewSet, basename='establishment')
router.register('leads', LeadViewSet, basename='lead')

urlpatterns = [
    path('', include(router.urls)),
    path('analytics/overview/', OverviewAnalyticsView.as_view(), name='analytics-overview'),
    path('analytics/categories/', CategoryAnalyticsView.as_view(), name='analytics-categories'),
    path('analytics/locations/', LocationAnalyticsView.as_view(), name='analytics-locations'),
]
