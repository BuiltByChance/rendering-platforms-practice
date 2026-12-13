from urllib.parse import urljoin, urlsplit

SITE = urlsplit("https://docs.example.org/shelf/")


def asset(page, ref):
    dest = urlsplit(urljoin(page, ref))
    if dest.scheme != SITE.scheme or dest.netloc != SITE.netloc:
        return None
    if not dest.path.startswith(SITE.path):
        return None
    return dest.path[len(SITE.path):]
