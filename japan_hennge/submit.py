import base64
import hashlib
import hmac
import json
import struct
import time
import urllib.error
import urllib.request


def generate_totp(secret: str, step: int = 30, digits: int = 10) -> str:
    # Current Unix timestamp divided by time step (T0 = 0)
    counter = int(time.time()) // step
    counter_bytes = struct.pack(">Q", counter)

    # RFC 6238 with HMAC-SHA-512
    digest = hmac.new(secret.encode("ascii"), counter_bytes, hashlib.sha512).digest()

    # Dynamic truncation (RFC 4226 / RFC 6238)
    offset = digest[-1] & 0x0F
    binary = (
        ((digest[offset] & 0x7F) << 24)
        | ((digest[offset + 1] & 0xFF) << 16)
        | ((digest[offset + 2] & 0xFF) << 8)
        | (digest[offset + 3] & 0xFF)
    )

    otp = binary % (10 ** digits)
    return f"{otp:0{digits}d}"


def submit_mission(email: str, gist_url: str, language: str = "python") -> None:
    endpoint = "https://api.challenge.hennge.com/challenges/backend-recursion/004"
    secret = f"{email}HENNGECHALLENGE004"
    totp = generate_totp(secret)

    # HTTP Basic Authentication header: Base64(email:totp)
    credentials = f"{email}:{totp}".encode("ascii")
    auth_header = "Basic " + base64.b64encode(credentials).decode("ascii")

    payload = json.dumps({
        "github_url": gist_url,
        "contact_email": email,
        "solution_language": language,
    }).encode("utf-8")

    req = urllib.request.Request(
        endpoint,
        data=payload,
        method="POST",
        headers={
            "Authorization": auth_header,
            "Content-Type": "application/json",
            "Accept": "*/*",
        },
    )

    try:
        with urllib.request.urlopen(req) as resp:
            print(f"HTTP {resp.status}: {resp.read().decode('utf-8')}")
    except urllib.error.HTTPError as err:
        print(f"HTTP {err.code}: {err.read().decode('utf-8')}")


if __name__ == "__main__":
    EMAIL = "sidharthmn2002@gmail.com"
    GIST_URL = "https://gist.github.com/SidharthMN/5b527bda5dd8a90cebb19534112759b2"
    LANGUAGE = "python" 

    submit_mission(EMAIL, GIST_URL, LANGUAGE)