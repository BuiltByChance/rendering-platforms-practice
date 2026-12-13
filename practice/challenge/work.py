from urllib.parse import urlsplit


def asset(page, ref):
    return urlsplit(ref).path.lstrip("/")
