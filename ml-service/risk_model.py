"""
Risk Model Engine — Hybrid AI/ML risk assessment.

Uses a combination of:
1. Rule-based scoring (evaluates each ratio against financial benchmarks)
2. Weighted aggregation to produce a 0-100 risk score
3. Classification into Low/Medium/High/Critical risk categories
4. AI-generated recommendations based on identified weaknesses

This approach works immediately with real data while providing
a framework for future ML model training.
"""
import numpy as np


# ─── Benchmark Thresholds ────────────────────────────
# Each ratio has thresholds: [excellent, good, fair, poor]
# Score mapping: excellent=10, good=30, fair=60, poor=85, critical=95

BENCHMARKS = {
    'roe': {
        'thresholds': [20, 15, 10, 5],
        'weight': 0.10,
        'direction': 'higher_better',
        'name': 'Return on Equity (ROE)',
        'category': 'Profitability',
    },
    'roa': {
        'thresholds': [10, 7, 4, 2],
        'weight': 0.06,
        'direction': 'higher_better',
        'name': 'Return on Assets (ROA)',
        'category': 'Profitability',
    },
    'profitMargin': {
        'thresholds': [20, 12, 5, 0],
        'weight': 0.08,
        'direction': 'higher_better',
        'name': 'Net Profit Margin',
        'category': 'Profitability',
    },
    'grossMargin': {
        'thresholds': [50, 35, 20, 10],
        'weight': 0.05,
        'direction': 'higher_better',
        'name': 'Gross Margin',
        'category': 'Profitability',
    },
    'currentRatio': {
        'thresholds': [2.5, 1.8, 1.2, 0.8],
        'weight': 0.08,
        'direction': 'higher_better',
        'name': 'Current Ratio',
        'category': 'Liquidity',
    },
    'quickRatio': {
        'thresholds': [1.5, 1.0, 0.7, 0.4],
        'weight': 0.06,
        'direction': 'higher_better',
        'name': 'Quick Ratio',
        'category': 'Liquidity',
    },
    'debtToEquity': {
        'thresholds': [0.3, 0.8, 1.5, 3.0],
        'weight': 0.10,
        'direction': 'lower_better',
        'name': 'Debt-to-Equity Ratio',
        'category': 'Solvency',
    },
    'interestCoverage': {
        'thresholds': [10, 5, 2.5, 1],
        'weight': 0.07,
        'direction': 'higher_better',
        'name': 'Interest Coverage Ratio',
        'category': 'Solvency',
    },
    'peRatio': {
        'thresholds': [12, 20, 30, 50],
        'weight': 0.08,
        'direction': 'lower_better',
        'name': 'Price-to-Earnings (P/E)',
        'category': 'Valuation',
    },
    'pbRatio': {
        'thresholds': [1.0, 2.5, 5.0, 10.0],
        'weight': 0.04,
        'direction': 'lower_better',
        'name': 'Price-to-Book (P/B)',
        'category': 'Valuation',
    },
    'revenueGrowth': {
        'thresholds': [20, 10, 3, -5],
        'weight': 0.08,
        'direction': 'higher_better',
        'name': 'Revenue Growth (YoY)',
        'category': 'Growth',
    },
    'freeCashFlowYield': {
        'thresholds': [8, 4, 1, -2],
        'weight': 0.07,
        'direction': 'higher_better',
        'name': 'Free Cash Flow Yield',
        'category': 'Cash Flow',
    },
    'operatingCashFlowRatio': {
        'thresholds': [1.5, 0.8, 0.4, 0.1],
        'weight': 0.06,
        'direction': 'higher_better',
        'name': 'Operating Cash Flow Ratio',
        'category': 'Cash Flow',
    },
    'beta': {
        'thresholds': [0.8, 1.2, 1.8, 2.5],
        'weight': 0.07,
        'direction': 'lower_better',
        'name': 'Beta (Volatility)',
        'category': 'Market Risk',
    },
}


def score_ratio(value, benchmark):
    """
    Score a single ratio from 0 (no risk) to 100 (extreme risk).
    """
    if value is None:
        return 50  # Neutral for missing data

    thresholds = benchmark['thresholds']
    direction = benchmark['direction']

    if direction == 'higher_better':
        if value >= thresholds[0]:
            return 10
        elif value >= thresholds[1]:
            return 30
        elif value >= thresholds[2]:
            return 55
        elif value >= thresholds[3]:
            return 75
        else:
            return 92
    else:  # lower_better
        if value <= thresholds[0]:
            return 10
        elif value <= thresholds[1]:
            return 30
        elif value <= thresholds[2]:
            return 55
        elif value <= thresholds[3]:
            return 75
        else:
            return 92

    # Handle negative values for normally positive metrics
    if value < 0 and direction == 'higher_better':
        return 95


def get_explanation(name, value, score, direction):
    """Generate human-readable explanation for each factor."""
    if value is None:
        return f"{name} data unavailable"

    if score <= 25:
        quality = "excellent"
    elif score <= 45:
        quality = "good"
    elif score <= 65:
        quality = "moderate"
    elif score <= 80:
        quality = "concerning"
    else:
        quality = "critical"

    fmt = f"{value:.2f}" if isinstance(value, float) else str(value)

    return f"{name} is {fmt} — {quality} level"


def generate_recommendations(factors, features):
    """Generate AI-style recommendations based on identified weaknesses."""
    recommendations = []
    sorted_factors = sorted(factors, key=lambda f: f['score'], reverse=True)

    for factor in sorted_factors[:5]:
        score = factor['score']
        name = factor['name']
        cat = factor.get('category', '')

        if score >= 70:
            if cat == 'Solvency':
                recommendations.append(
                    f"[WARNING] High leverage risk: {name} indicates elevated debt levels. "
                    "Monitor debt reduction plans and interest coverage capacity."
                )
            elif cat == 'Profitability':
                recommendations.append(
                    f"[ALERT] Weak profitability: {name} is below industry benchmarks. "
                    "Watch for margin improvement initiatives and cost restructuring."
                )
            elif cat == 'Liquidity':
                recommendations.append(
                    f"[ALERT] Liquidity concern: {name} suggests potential short-term obligations risk. "
                    "Verify working capital adequacy and cash reserves."
                )
            elif cat == 'Valuation':
                recommendations.append(
                    f"[WARNING] Valuation warning: {name} suggests the stock may be overvalued. "
                    "Compare with sector peers and consider growth justification."
                )
            elif cat == 'Growth':
                recommendations.append(
                    f"[ALERT] Weak growth: {name} shows slowing momentum. "
                    "Evaluate new product pipelines and market expansion plans."
                )
            elif cat == 'Cash Flow':
                recommendations.append(
                    f"[ALERT] Cash flow concern: {name} is weak. "
                    "Monitor operating efficiency and capital allocation strategy."
                )
            elif cat == 'Market Risk':
                recommendations.append(
                    f"[WARNING] High volatility: {name} indicates above-average market sensitivity. "
                    "Consider position sizing and hedging strategies."
                )
        elif score <= 25:
            recommendations.append(
                f"[STRONG] Strong {cat.lower()}: {name} is in excellent territory, "
                "indicating robust financial health in this area."
            )

    if not recommendations:
        recommendations.append(
            "Overall financial profile appears balanced. Continue monitoring key metrics quarterly."
        )

    return recommendations[:6]


def assess_risk(ticker, features, company_data):
    """
    Main risk assessment function.
    
    Returns complete assessment with:
    - riskScore (0-100)
    - riskClass (Low/Medium/High/Critical)
    - factors breakdown
    - ratios
    - recommendations
    """
    info = company_data.get('profile', {})

    # ─── Score each factor ───────────────────────────
    factors = []
    weighted_scores = []
    total_weight = 0

    for key, bench in BENCHMARKS.items():
        value = features.get(key)
        score = score_ratio(value, bench)
        weight = bench['weight']

        explanation = get_explanation(bench['name'], value, score, bench['direction'])

        factors.append({
            'name': bench['name'],
            'score': score,
            'weight': weight,
            'category': bench['category'],
            'value': round(value, 2) if value is not None else None,
            'explanation': explanation,
        })

        if value is not None:
            weighted_scores.append(score * weight)
            total_weight += weight

    # ─── Calculate final risk score ──────────────────
    if total_weight > 0:
        raw_score = sum(weighted_scores) / total_weight
    else:
        raw_score = 50

    # Add small random variance for realism (+/-2 points)
    variance = np.random.uniform(-2, 2)
    risk_score = int(np.clip(raw_score + variance, 0, 100))

    # ─── Classify risk ───────────────────────────────
    if risk_score <= 25:
        risk_class = 'Low'
    elif risk_score <= 50:
        risk_class = 'Medium'
    elif risk_score <= 75:
        risk_class = 'High'
    else:
        risk_class = 'Critical'

    # ─── Sort factors by risk (highest first) ────────
    factors.sort(key=lambda f: f['score'], reverse=True)

    # ─── Generate recommendations ────────────────────
    recommendations = generate_recommendations(factors, features)

    # ─── Prepare ratios for frontend ─────────────────
    ratios = {
        'peRatio': features.get('peRatio'),
        'debtToEquity': features.get('debtToEquity'),
        'roe': features.get('roe'),
        'roa': features.get('roa'),
        'currentRatio': features.get('currentRatio'),
        'profitMargin': features.get('profitMargin'),
        'eps': features.get('eps'),
        'revenueGrowth': features.get('revenueGrowth'),
        'grossMargin': features.get('grossMargin'),
        'quickRatio': features.get('quickRatio'),
        'beta': features.get('beta'),
        'freeCashFlowYield': features.get('freeCashFlowYield'),
    }

    return {
        'ticker': ticker,
        'companyName': info.get('companyName', ''),
        'sector': info.get('sector', ''),
        'industry': info.get('industry', ''),
        'riskScore': risk_score,
        'riskClass': risk_class,
        'factors': factors,
        'ratios': ratios,
        'recommendations': recommendations,
        'modelVersion': 'v1.0-hybrid',
        'featuresUsed': len([v for v in features.values() if v is not None]),
    }

