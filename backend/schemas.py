# backend/schemas.py
"""
Pydantic v2 schemas for request/response validation.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, field_validator, model_validator
import re


# ─── Shared ───────────────────────────────────────────────────────────────────
class TimestampMixin(BaseModel):
    created_at: datetime = Field(default_factory=datetime.utcnow)


# ─── Transaction Schemas ──────────────────────────────────────────────────────
class MLFeatures(BaseModel):
    velocityScore: float = Field(ge=0, le=100, description="Transaction velocity anomaly score")
    locationScore: float = Field(ge=0, le=100, description="Geo-location risk score")
    behaviorScore: float = Field(ge=0, le=100, description="User behavior deviation score")
    deviceScore:   float = Field(ge=0, le=100, description="Device trust score")
    amountScore:   float = Field(ge=0, le=100, description="Transaction amount deviation score")


class TransactionCreate(BaseModel):
    """Schema for creating/ingesting a new transaction."""
    user_id:    str   = Field(..., min_length=3, max_length=20, description="User identifier")
    amount:     float = Field(..., gt=0, description="Transaction amount in base currency")
    currency:   str   = Field(default="USD", max_length=3)
    merchant:   str   = Field(..., min_length=2, max_length=100)
    location:   str   = Field(..., min_length=2, max_length=100)
    ip_address: Optional[str] = Field(None, description="Client IP address (IPv4/IPv6)")
    channel:    Optional[str] = Field(None, max_length=50)
    card_last4: Optional[str] = Field(None, pattern=r"^\d{4}$")

    @field_validator("currency")
    @classmethod
    def currency_upper(cls, v: str) -> str:
        return v.upper()

    @field_validator("ip_address")
    @classmethod
    def validate_ip(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        ipv4 = re.compile(r"^(\d{1,3}\.){3}\d{1,3}$")
        if not ipv4.match(v):  # simplified; accept IPv6 without strict check
            pass
        return v


class TransactionResponse(TimestampMixin):
    """Full transaction record returned by the API."""
    id:              int
    txn_id:          str
    user_id:         str
    amount:          float
    currency:        str
    merchant:        str
    location:        str
    ip_address:      Optional[str]
    channel:         Optional[str]
    card_last4:      Optional[str]
    risk_score:      float
    risk_level:      str
    status:          str
    ml_features:     Optional[Dict[str, Any]]
    triggered_flags: Optional[List[str]]

    model_config = {"from_attributes": True}


class TransactionListResponse(BaseModel):
    """Paginated transaction list."""
    total:        int
    page:         int
    page_size:    int
    transactions: List[TransactionResponse]


# ─── URL Scan Schemas ─────────────────────────────────────────────────────────
class URLScanRequest(BaseModel):
    """Request body for the phishing URL scanner endpoint."""
    url: str = Field(..., min_length=4, max_length=2048, description="URL to analyze")
    submitted_by: Optional[str] = Field(None, max_length=50)

    @field_validator("url")
    @classmethod
    def normalize_url(cls, v: str) -> str:
        v = v.strip()
        if not v.startswith(("http://", "https://")):
            v = "https://" + v
        return v


class CheckResult(BaseModel):
    label:  str
    status: str   # "pass" | "warn" | "fail"
    detail: str


class URLScanResponse(BaseModel):
    """Detailed phishing scan result returned by the API."""
    scan_id:    int
    url:        str
    domain:     str
    risk_score: int = Field(ge=0, le=100)
    verdict:    str   # "safe" | "suspicious" | "malicious"
    ssl_valid:  bool
    domain_age: str
    checks:     List[CheckResult]
    flags:      List[str]
    scanned_at: datetime


# ─── Alert Schemas ────────────────────────────────────────────────────────────
class AlertResponse(BaseModel):
    id:             int
    alert_id:       str
    title:          str
    description:    Optional[str]
    severity:       str
    alert_type:     str
    transaction_id: Optional[int]
    resolved:       bool
    created_at:     datetime

    model_config = {"from_attributes": True}


# ─── System Health Schema ─────────────────────────────────────────────────────
class SystemHealthResponse(BaseModel):
    status:              str
    ml_model_version:    str
    ml_model_accuracy:   float
    api_latency_ms:      int
    db_query_time_ms:    int
    uptime_pct:          str
    active_workers:      int
    queue_depth:         int
    last_model_retrain:  str
    transactions_today:  int
    threats_blocked_24h: int
