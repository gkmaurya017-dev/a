"""
Feature Engineering -- Calculate financial ratios and features from FMP data.
"""


def safe_float(val, default=None):
    """Safely convert a value to float."""
    if val is None or val == 'None' or val == '' or val == '-':
        return default
    try:
        f = float(val)
        if f != f:  # NaN check
            return default
        return f
    except (ValueError, TypeError):
        return default


def calculate_features(company_data):
    """
    Calculate financial features from FMP data.
    Uses pre-calculated ratios from FMP + raw statement data.
    Returns a dict of features ready for the risk model.
    """
    profile = company_data.get('profile', {})
    ratios = company_data.get('ratios', {})
    income_list = company_data.get('income', [])
    balance_list = company_data.get('balance', [])
    cashflow_list = company_data.get('cashflow', [])

    latest_income = income_list[0] if income_list else {}
    prev_income = income_list[1] if len(income_list) > 1 else {}
    latest_balance = balance_list[0] if balance_list else {}
    latest_cashflow = cashflow_list[0] if cashflow_list else {}

    features = {}

    # === FROM FMP RATIOS (pre-calculated, highly accurate) ===
    features['grossMargin'] = safe_float(ratios.get('grossProfitMargin'))
    if features['grossMargin'] is not None:
        features['grossMargin'] *= 100

    features['profitMargin'] = safe_float(ratios.get('netProfitMargin'))
    if features['profitMargin'] is not None:
        features['profitMargin'] *= 100

    features['operatingMargin'] = safe_float(ratios.get('operatingProfitMargin'))
    if features['operatingMargin'] is not None:
        features['operatingMargin'] *= 100

    features['currentRatio'] = safe_float(ratios.get('currentRatio'))
    features['quickRatio'] = safe_float(ratios.get('quickRatio'))

    features['debtToEquity'] = safe_float(ratios.get('debtToEquityRatio'))
    features['interestCoverage'] = safe_float(ratios.get('interestCoverageRatio'))

    features['peRatio'] = safe_float(ratios.get('priceToEarningsRatio'))
    features['pbRatio'] = safe_float(ratios.get('priceToBookRatio'))
    features['evToEbitda'] = safe_float(ratios.get('enterpriseValueMultiple'))

    features['dividendYield'] = safe_float(ratios.get('dividendYield'), 0)
    features['freeCashFlowYield'] = None  # Calculate below
    features['operatingCashFlowRatio'] = safe_float(ratios.get('operatingCashFlowRatio'))

    features['eps'] = safe_float(ratios.get('netIncomePerShare'))

    # === CALCULATE FROM STATEMENTS ===
    # Revenue
    total_revenue = safe_float(latest_income.get('revenue'), 0)
    prev_revenue = safe_float(prev_income.get('revenue'), 0)
    net_income = safe_float(latest_income.get('netIncome'), 0)
    operating_income = safe_float(latest_income.get('operatingIncome'), 0)

    # Balance sheet
    total_assets = safe_float(latest_balance.get('totalAssets'), 0)
    total_equity = safe_float(latest_balance.get('totalStockholdersEquity'), 0)
    total_debt = safe_float(latest_balance.get('totalDebt'), 0)

    # Cash flow
    operating_cashflow = safe_float(latest_cashflow.get('operatingCashFlow'), 0)
    capex = abs(safe_float(latest_cashflow.get('capitalExpenditure'), 0))
    free_cashflow = operating_cashflow - capex

    # Market cap from profile
    market_cap = safe_float(profile.get('marketCap'), 0)

    # ROE & ROA
    if total_equity and total_equity > 0 and net_income:
        features['roe'] = (net_income / total_equity) * 100
    else:
        features['roe'] = None

    if total_assets and total_assets > 0 and net_income:
        features['roa'] = (net_income / total_assets) * 100
    else:
        features['roa'] = None

    # Revenue growth
    if total_revenue and prev_revenue and prev_revenue > 0:
        features['revenueGrowth'] = ((total_revenue - prev_revenue) / prev_revenue) * 100
    else:
        features['revenueGrowth'] = None

    # Free cash flow yield
    if market_cap and market_cap > 0:
        features['freeCashFlowYield'] = (free_cashflow / market_cap) * 100

    # Beta from profile
    features['beta'] = safe_float(profile.get('beta'), 1.0)
    features['marketCap'] = market_cap

    # Raw values for charts
    features['revenue'] = total_revenue
    features['netIncome'] = net_income
    features['totalDebt'] = total_debt
    features['totalEquity'] = total_equity

    count = len([v for v in features.values() if v is not None])
    print(f"  [FEAT] Calculated {count} features from FMP data")

    return features
