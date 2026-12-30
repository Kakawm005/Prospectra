from django.contrib import admin

from apps.establishments.models import Establishment


@admin.register(Establishment)
class EstablishmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'city', 'state', 'website_status', 'phone', 'import_batch')
    list_filter = ('website_status', 'category', 'state')
    search_fields = ('name', 'city', 'category', 'phone', 'email', 'website')
    readonly_fields = ('deduplication_key', 'source_data', 'created_at', 'updated_at')
