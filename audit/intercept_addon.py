"""
mitmproxy addon — Sensitive Data Exfiltration Detector
Usage:  mitmproxy -s intercept_addon.py --set target_cidr=192.168.1.0/24
        mitmdump  -s intercept_addon.py --set target_cidr=192.168.1.0/24 -w findings.mitm
"""

import json
import ipaddress
import logging
from datetime import datetime, timezone
from pathlib import Path

from mitmproxy import ctx, http

# ── Keys that indicate sensitive data in a POST body ─────────────────────────
SENSITIVE_KEYS = {
    # Location
    "lat", "latitude", "lng", "lon", "long", "longitude",
    "location", "coords", "gps", "altitude", "accuracy",
    # Contacts
    "contacts", "contact_list", "address_book", "phone_number",
    "email", "emails", "phones",
    # Device identifiers
    "imei", "udid", "device_id", "android_id", "idfa", "idfv",
    "mac", "mac_address",
    # Auth / session material
    "token", "access_token", "refresh_token", "session", "cookie",
    "password", "passwd", "secret",
}

FINDINGS_LOG = Path("findings.jsonl")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%SZ",
)
log = logging.getLogger("exfil-detector")


# ── Helpers ───────────────────────────────────────────────────────────────────

def _parse_target_cidr(raw: str) -> ipaddress.IPv4Network | None:
    try:
        return ipaddress.IPv4Network(raw, strict=False)
    except ValueError:
        log.error("Invalid target_cidr '%s' — matching ALL destinations.", raw)
        return None


def _ip_in_range(host: str, network: ipaddress.IPv4Network | None) -> bool:
    if network is None:
        return True
    try:
        return ipaddress.IPv4Address(host) in network
    except ValueError:
        return False  # hostname, not a raw IP — skip range filter


def _flatten_keys(obj, prefix="") -> list[str]:
    """Recursively collect all keys from a nested JSON object."""
    keys = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            full = f"{prefix}.{k}" if prefix else k
            keys.append(full)
            keys.extend(_flatten_keys(v, full))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            keys.extend(_flatten_keys(item, f"{prefix}[{i}]"))
    return keys


def _find_sensitive_keys(body: dict) -> dict[str, str]:
    """
    Returns {found_key_path: matched_sensitive_key} for every key in the
    payload that matches a sensitive label (case-insensitive).
    """
    found = {}
    for key_path in _flatten_keys(body):
        leaf = key_path.split(".")[-1].split("[")[0].lower()
        if leaf in SENSITIVE_KEYS:
            found[key_path] = leaf
    return found


# ── mitmproxy addon ───────────────────────────────────────────────────────────

class ExfilDetector:
    def __init__(self):
        self._target_network: ipaddress.IPv4Network | None = None

    def load(self, loader):
        loader.add_option(
            name="target_cidr",
            typespec=str,
            default="0.0.0.0/0",
            help="CIDR range to monitor (e.g. 192.168.1.0/24)",
        )

    def running(self):
        self._target_network = _parse_target_cidr(ctx.options.target_cidr)
        log.info("ExfilDetector active. Monitoring CIDR: %s", ctx.options.target_cidr)
        log.info("Sensitive key watchlist (%d entries): %s",
                 len(SENSITIVE_KEYS), sorted(SENSITIVE_KEYS))

    # ── Main hook ─────────────────────────────────────────────────────────────
    def request(self, flow: http.HTTPFlow) -> None:
        req = flow.request

        # 1. Only inspect POST (and PUT/PATCH which also carry bodies)
        if req.method not in ("POST", "PUT", "PATCH"):
            return

        # 2. Filter by destination IP range
        if not _ip_in_range(req.host, self._target_network):
            return

        # 3. Parse JSON body
        body = self._parse_json(req)
        if body is None:
            return

        # 4. Scan for sensitive keys
        hits = _find_sensitive_keys(body)
        if not hits:
            return

        # 5. Build finding record
        finding = {
            "timestamp":    datetime.now(timezone.utc).isoformat(),
            "method":       req.method,
            "url":          req.pretty_url,
            "host":         req.host,
            "path":         req.path,
            "content_type": req.headers.get("content-type", ""),
            "sensitive_keys_found": hits,            # {path_in_json: matched_label}
            "payload_size_bytes":   len(req.content),
            "body_preview":  self._safe_preview(body),
        }

        # 6. Console alert
        log.warning(
            "⚠  SENSITIVE DATA IN REQUEST  |  %s %s  |  keys: %s",
            req.method, req.pretty_url,
            list(hits.values()),
        )
        for path, label in hits.items():
            log.warning("    matched key  %-20s  ←  json path: %s", label, path)

        # 7. Append to JSONL findings file (easy to import into Splunk / pandas)
        with FINDINGS_LOG.open("a") as fh:
            fh.write(json.dumps(finding) + "\n")

        # 8. Tag flow for mitmproxy UI / .mitm capture file
        flow.comment = f"[EXFIL-DETECTOR] hits={list(hits.values())}"

    # ── Utilities ─────────────────────────────────────────────────────────────
    @staticmethod
    def _parse_json(req: http.Request) -> dict | list | None:
        ct = req.headers.get("content-type", "")
        if "json" not in ct and not req.content.lstrip().startswith(b"{"):
            return None
        try:
            return json.loads(req.content)
        except (json.JSONDecodeError, UnicodeDecodeError):
            return None

    @staticmethod
    def _safe_preview(body: dict | list, max_chars: int = 400) -> str:
        """Truncated body preview — avoids writing full credentials to log."""
        raw = json.dumps(body)
        return raw[:max_chars] + ("…" if len(raw) > max_chars else "")


addons = [ExfilDetector()]
