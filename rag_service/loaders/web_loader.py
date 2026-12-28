import ipaddress
import socket
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from langchain_core.documents import Document

MAX_BYTES = 5 * 1024 * 1024
MAX_REDIRECTS = 5
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; DocMind/1.0)"}


def _check_url(url: str) -> None:
    """Reject anything that doesn't point to a public internet address."""
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Only valid http/https URLs are supported.")

    try:
        addresses = socket.getaddrinfo(parsed.hostname, None)
    except (socket.gaierror, UnicodeError) as error:
        raise ValueError("Could not resolve that web address.") from error

    for address in addresses:
        ip = ipaddress.ip_address(address[4][0].split("%")[0])
        ip = getattr(ip, "ipv4_mapped", None) or ip

        if not ip.is_global or ip.is_multicast:
            raise ValueError("That web address is not allowed.")


def _fetch(url: str) -> bytes:
    # Follow redirects ourselves so that every hop gets checked.
    for _ in range(MAX_REDIRECTS + 1):
        _check_url(url)

        with requests.get(
            url,
            headers=HEADERS,
            timeout=15,
            allow_redirects=False,
            stream=True,
        ) as response:
            if response.is_redirect:
                url = urljoin(url, response.headers["Location"])
                continue

            response.raise_for_status()

            body = bytearray()
            for chunk in response.iter_content(65536):
                body.extend(chunk)
                if len(body) > MAX_BYTES:
                    raise ValueError("That webpage is too large.")

            return bytes(body)

    raise ValueError("Too many redirects.")


def load_web(url: str):
    url = url.strip()

    if not url:
        raise ValueError("Web URL cannot be empty.")

    try:
        soup = BeautifulSoup(_fetch(url), "html.parser")
    except requests.RequestException as error:
        raise ValueError("Failed to load webpage:{error}") from error

    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()

    text = soup.get_text(separator="\n", strip=True)

    if not text:
        raise ValueError("Could not extract any content from that page.")

    metadata = {"source": url, "source_type": "web"}
    if soup.title and soup.title.string:
        metadata["title"] = soup.title.string.strip()

    return [Document(page_content=text, metadata=metadata)]