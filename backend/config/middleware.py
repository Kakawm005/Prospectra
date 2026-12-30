from ipaddress import ip_address

from django.http import JsonResponse


class LocalOnlyMiddleware:
    """Allow HTTP requests only from loopback interfaces on this computer."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        try:
            address = ip_address(request.META.get('REMOTE_ADDR', ''))
            address = getattr(address, 'ipv4_mapped', None) or address
        except ValueError:
            return JsonResponse({'detail': 'A Prospecta aceita conexões somente deste computador.'}, status=403)
        if not address.is_loopback:
            return JsonResponse({'detail': 'A Prospecta aceita conexões somente deste computador.'}, status=403)
        return self.get_response(request)
