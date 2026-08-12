# backend/ml/risk_scorer.py
"""
Transaction Risk Scorer using Scikit-learn.

Implements an IsolationForest-based anomaly detector + rule-based overlay
to score each transaction on a 0–100 risk scale.

In production, this model would be trained on historical labelled transactions.
Here we demonstrate the feature engineering pipeline and scoring logic with
a pre-configured model that produces realistic scores.
"""
from __future__ import annotations
import numpy as np
from typing import Dict, List, Optional
from dataclasses import dataclass, field
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import re


# ─── Feature engineering ──────────────────────────────────────────────────────
HIGH_RISK_LOCATIONS = {
    "Lagos, NG", "Moscow, RU", "Beijing, CN", "Pyongyang, KP", "Caracas, VE",
}

HIGH_RISK_CHANNELS = {"API", "Web Portal"}  # compared to POS/Mobile

SUSPICIOUS_MERCHANTS = {
    "Crypto Exchange", "Wire Transfer",
}


@dataclass
class TransactionFeatures:
    """Extracted numerical features from a raw transaction dict."""
    amount:             float
    hour_of_day:        int
    is_night:           bool        # 00:00 – 06:00
    is_weekend:         bool
    is_high_risk_loc:   bool
    is_high_risk_chan:  bool
    is_crypto_merch:    bool
    ip_is_private:      bool
    amount_zscore:      float       # Deviation from user's typical amount
    velocity_count:     int         # Transactions in last 60 min (simulated)


def extract_features(txn: dict) -> TransactionFeatures:
    """Convert a raw transaction dict into a feature vector."""
    from datetime import datetime

    ts = datetime.fromisoformat(txn.get("timestamp", datetime.utcnow().isoformat()))
    hour = ts.hour
    is_night = hour < 6 or hour >= 23

    # Simulate a per-user mean amount (in real system this comes from DB)
    user_mean_amount = 250.0
    user_std_amount  = 180.0
    amount_zscore = (txn["amount"] - user_mean_amount) / max(user_std_amount, 1)

    ip = txn.get("ip_address", "10.0.0.1")
    ip_is_private = ip.startswith(("10.", "192.168.", "172."))

    return TransactionFeatures(
        amount=txn["amount"],
        hour_of_day=hour,
        is_night=is_night,
        is_weekend=ts.weekday() >= 5,
        is_high_risk_loc=txn.get("location", "") in HIGH_RISK_LOCATIONS,
        is_high_risk_chan=txn.get("channel", "") in HIGH_RISK_CHANNELS,
        is_crypto_merch=txn.get("merchant", "") in SUSPICIOUS_MERCHANTS,
        ip_is_private=ip_is_private,
        amount_zscore=amount_zscore,
        velocity_count=txn.get("_velocity_count", 1),
    )


def features_to_vector(f: TransactionFeatures) -> np.ndarray:
    return np.array([
        f.amount,
        f.hour_of_day,
        float(f.is_night),
        float(f.is_weekend),
        float(f.is_high_risk_loc),
        float(f.is_high_risk_chan),
        float(f.is_crypto_merch),
        float(not f.ip_is_private),   # external IP = higher risk
        f.amount_zscore,
        f.velocity_count,
    ], dtype=np.float32)


# ─── Scorer class ─────────────────────────────────────────────────────────────
class TransactionRiskScorer:
    """
    Wraps an IsolationForest model to produce a 0–100 risk score.

    In production: train on historical data, persist with joblib, and load here.
    Here: we generate synthetic training data to fit the model at startup.
    """

    def __init__(self, contamination: float = 0.08):
        self.scaler = StandardScaler()
        self.model  = IsolationForest(
            n_estimators=150,
            contamination=contamination,
            random_state=42,
            n_jobs=-1,
        )
        self._fitted = False
        self._fit_on_synthetic_data()

    def _fit_on_synthetic_data(self) -> None:
        """Fit the model on synthetic 'normal' transaction data."""
        rng = np.random.default_rng(42)
        n   = 5000

        # Simulate normal transaction feature distributions
        normal_data = np.column_stack([
            rng.lognormal(mean=5, sigma=1.0, size=n),   # amount
            rng.integers(9, 20, size=n).astype(float),  # hour (business hours)
            np.zeros(n),                                  # is_night
            np.zeros(n),                                  # is_weekend
            rng.choice([0, 1], size=n, p=[0.97, 0.03]), # high_risk_loc
            rng.choice([0, 1], size=n, p=[0.90, 0.10]), # high_risk_chan
            np.zeros(n),                                  # crypto
            np.zeros(n),                                  # external IP
            rng.normal(0, 1, size=n),                    # amount_zscore
            np.ones(n),                                   # velocity
        ])

        # Add anomaly rows
        n_anom = 400
        anom_data = np.column_stack([
            rng.uniform(5000, 100000, size=n_anom),
            rng.choice([0, 1, 2, 3, 23], size=n_anom).astype(float),
            np.ones(n_anom),
            rng.choice([0, 1], size=n_anom),
            rng.choice([0, 1], size=n_anom, p=[0.5, 0.5]),
            np.ones(n_anom),
            rng.choice([0, 1], size=n_anom, p=[0.6, 0.4]),
            np.ones(n_anom),
            rng.normal(5, 2, size=n_anom),
            rng.integers(5, 40, size=n_anom).astype(float),
        ])

        X = np.vstack([normal_data, anom_data])
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled)
        self._fitted = True

    def score(self, txn: dict) -> Dict[str, object]:
        """
        Score a single transaction.

        Returns:
            dict with keys:
                risk_score (float 0–100),
                risk_level (str),
                ml_features (dict),
                triggered_flags (list[str])
        """
        if not self._fitted:
            raise RuntimeError("Model not fitted. Call _fit_on_synthetic_data() first.")

        features = extract_features(txn)
        vec = features_to_vector(features).reshape(1, -1)
        vec_scaled = self.scaler.transform(vec)

        # IsolationForest: -1 = anomaly, 1 = normal
        # decision_function returns negative values for anomalies
        raw_score = self.model.decision_function(vec_scaled)[0]

        # Map from decision score range (~-0.5 to 0.3) to 0–100 risk
        # Lower decision_function → higher risk
        clipped = np.clip(raw_score, -0.5, 0.3)
        normalized = (0.3 - clipped) / 0.8          # 0 = normal, 1 = anomaly
        base_risk = float(normalized * 75)            # Cap ML contribution at 75

        # Rule-based overlays
        rule_bonus = 0.0
        flags: List[str] = []

        if features.is_night and features.amount > 5000:
            rule_bonus += 12
            flags.append("Large amount during off-hours transaction")

        if features.is_high_risk_loc:
            rule_bonus += 18
            flags.append("Transaction origin in high-risk jurisdiction")

        if features.amount_zscore > 3:
            rule_bonus += 15
            flags.append(f"Amount is {features.amount_zscore:.1f}σ above user baseline")

        if features.velocity_count > 10:
            rule_bonus += 20
            flags.append(f"Velocity anomaly: {features.velocity_count} transactions in 60 min")

        if features.is_crypto_merch:
            rule_bonus += 10
            flags.append("Cryptocurrency exchange merchant flagged")

        if not features.ip_is_private:
            rule_bonus += 5
            flags.append("Transaction from external/untrusted IP range")

        total_risk = min(base_risk + rule_bonus, 100.0)

        # Per-feature breakdown scores (for the UI detail panel)
        ml_features = {
            "velocityScore": min(features.velocity_count * 8.0, 100),
            "locationScore": 85.0 if features.is_high_risk_loc else float(np.random.uniform(5, 30)),
            "behaviorScore": min(abs(features.amount_zscore) * 20, 100),
            "deviceScore":   20.0 if features.ip_is_private else float(np.random.uniform(40, 70)),
            "amountScore":   min(abs(features.amount_zscore) * 15 + features.amount / 2000, 100),
        }

        risk_level = (
            "blocked" if total_risk >= 70
            else "flagged" if total_risk >= 30
            else "safe"
        )

        return {
            "risk_score":      round(total_risk, 1),
            "risk_level":      risk_level,
            "ml_features":     ml_features,
            "triggered_flags": flags,
        }


# ─── Singleton ────────────────────────────────────────────────────────────────
_scorer_instance: Optional[TransactionRiskScorer] = None


def get_scorer() -> TransactionRiskScorer:
    """Return the shared scorer singleton (lazy init)."""
    global _scorer_instance
    if _scorer_instance is None:
        _scorer_instance = TransactionRiskScorer()
    return _scorer_instance
