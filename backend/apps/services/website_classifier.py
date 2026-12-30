from apps.establishments.models import Establishment


def classify_website(website):
    if website:
        return Establishment.WebsiteStatus.HAS_WEBSITE
    return Establishment.WebsiteStatus.NO_WEBSITE
