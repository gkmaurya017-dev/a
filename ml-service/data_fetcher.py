"""
Data Fetcher -- Uses Financial Modeling Prep (FMP) as primary source,
falls back to Yahoo Finance (yfinance) for non-US or unsupported stocks.
"""
import os
import requests
import time

API_KEY = os.getenv('FMP_API_KEY', 'Yx06tYhsykfe9l3AbyIOSZba82Vt3i0v')
BASE_URL = 'https://financialmodelingprep.com/stable'

# In-memory cache
_cache = {}
_cache_ttl = 600  # 10 minutes


def _get(endpoint, params=None, retries=3, backoff=1.5):
    """Make a cached API call to FMP with retry logic."""
    cache_key = f"{endpoint}_{str(params)}"

    if cache_key in _cache and (time.time() - _cache[cache_key]['time']) < _cache_ttl:
        return _cache[cache_key]['data']

    url = f"{BASE_URL}/{endpoint}"
    if params is None:
        params = {}
    params = dict(params)  # copy to avoid mutation
    params['apikey'] = API_KEY

    last_err = None
    for attempt in range(retries):
        try:
            resp = requests.get(url, params=params, timeout=20)
            if resp.status_code == 402:
                # Payment required - endpoint not available on free tier
                return None
            if resp.status_code == 429:
                # Rate limited - wait and retry
                wait = backoff * (2 ** attempt)
                print(f"  [RATE] FMP rate limit hit, waiting {wait:.1f}s...")
                time.sleep(wait)
                continue
            resp.raise_for_status()
            data = resp.json()

            if isinstance(data, dict) and 'Error Message' in data:
                print(f"  [ERR] FMP API: {data['Error Message']}")
                return None

            # FMP historical price endpoint wraps data in {"historical": [...]}
            # Unwrap it so callers always get a list
            if isinstance(data, dict) and 'historical' in data:
                data = data['historical']

            _cache[cache_key] = {'data': data, 'time': time.time()}
            return data

        except requests.exceptions.HTTPError as e:
            last_err = e
            if attempt < retries - 1:
                time.sleep(backoff * (attempt + 1))
        except requests.exceptions.Timeout:
            last_err = 'timeout'
            print(f"  [WARN] FMP timeout ({endpoint}), attempt {attempt+1}/{retries}")
            if attempt < retries - 1:
                time.sleep(backoff * (attempt + 1))
        except Exception as e:
            print(f"  [ERR] FMP API ({endpoint}): {e}")
            if cache_key in _cache:
                return _cache[cache_key]['data']
            return None

    if last_err:
        print(f"  [ERR] FMP API ({endpoint}) failed after {retries} attempts: {last_err}")
    if cache_key in _cache:
        return _cache[cache_key]['data']
    return None


def _fetch_via_yfinance(ticker):
    """Fallback: fetch data using Yahoo Finance when FMP doesn't support the stock."""
    try:
        import yfinance as yf
        print(f"  [FALLBACK] Using Yahoo Finance for {ticker}...")
        stock = yf.Ticker(ticker)
        info = stock.info

        if not info or not info.get('shortName'):
            return None

        company_name = info.get('shortName', '') or info.get('longName', ticker)
        print(f"  [OK] Company (YF): {company_name}")

        # Build a profile dict matching FMP format
        price = info.get('currentPrice') or info.get('regularMarketPrice') or info.get('previousClose', 0)
        prev_close = info.get('previousClose') or info.get('regularMarketPreviousClose', 0)
        change_pct = 0
        if prev_close and prev_close > 0 and price:
            change_pct = ((price - prev_close) / prev_close) * 100

        profile = {
            'symbol': info.get('symbol', ticker),
            'companyName': company_name,
            'price': price,
            'changePercentage': round(change_pct, 4),
            'marketCap': info.get('marketCap', 0),
            'beta': info.get('beta', 1.0),
            'lastDividend': info.get('dividendRate', 0) or 0,
            'range': f"{info.get('fiftyTwoWeekLow', '')}-{info.get('fiftyTwoWeekHigh', '')}",
            'volume': info.get('volume', 0),
            'averageVolume': info.get('averageVolume', 0),
            'exchangeFullName': info.get('exchange', ''),
            'exchange': info.get('exchange', ''),
            'industry': info.get('industry', ''),
            'sector': info.get('sector', ''),
            'description': info.get('longBusinessSummary', ''),
            'ceo': '',
            'country': info.get('country', ''),
            'fullTimeEmployees': str(info.get('fullTimeEmployees', '')),
            'website': info.get('website', ''),
            'image': '',
        }

        # Build income statement from yfinance
        income = []
        try:
            fin = stock.financials
            if fin is not None and not fin.empty:
                for col in fin.columns[:5]:
                    year = col.strftime('%Y') if hasattr(col, 'strftime') else str(col)[:4]
                    row = {}
                    for idx in fin.index:
                        row[str(idx)] = float(fin.loc[idx, col]) if fin.loc[idx, col] == fin.loc[idx, col] else 0
                    income.append({
                        'date': str(col)[:10] if hasattr(col, 'strftime') else str(col),
                        'fiscalYear': year,
                        'revenue': row.get('Total Revenue', 0),
                        'grossProfit': row.get('Gross Profit', 0),
                        'netIncome': row.get('Net Income', 0),
                        'operatingIncome': row.get('Operating Income', 0),
                        'ebitda': row.get('EBITDA', 0),
                        'interestExpense': row.get('Interest Expense', 0),
                    })
        except Exception as e:
            print(f"  [WARN] YF income: {e}")

        # Build balance sheet
        balance = []
        try:
            bs = stock.balance_sheet
            if bs is not None and not bs.empty:
                for col in bs.columns[:5]:
                    year = col.strftime('%Y') if hasattr(col, 'strftime') else str(col)[:4]
                    row = {}
                    for idx in bs.index:
                        row[str(idx)] = float(bs.loc[idx, col]) if bs.loc[idx, col] == bs.loc[idx, col] else 0
                    balance.append({
                        'date': str(col)[:10],
                        'fiscalYear': year,
                        'totalAssets': row.get('Total Assets', 0),
                        'totalStockholdersEquity': row.get('Stockholders Equity', row.get('Total Equity Gross Minority Interest', 0)),
                        'totalDebt': row.get('Total Debt', 0),
                        'totalCurrentAssets': row.get('Current Assets', 0),
                        'totalCurrentLiabilities': row.get('Current Liabilities', 0),
                        'inventory': row.get('Inventory', 0),
                        'shortTermDebt': row.get('Current Debt', 0),
                        'longTermDebt': row.get('Long Term Debt', 0),
                    })
        except Exception as e:
            print(f"  [WARN] YF balance: {e}")

        # Build cash flow
        cashflow = []
        try:
            cf = stock.cashflow
            if cf is not None and not cf.empty:
                for col in cf.columns[:5]:
                    year = col.strftime('%Y') if hasattr(col, 'strftime') else str(col)[:4]
                    row = {}
                    for idx in cf.index:
                        row[str(idx)] = float(cf.loc[idx, col]) if cf.loc[idx, col] == cf.loc[idx, col] else 0
                    cashflow.append({
                        'date': str(col)[:10],
                        'fiscalYear': year,
                        'operatingCashFlow': row.get('Operating Cash Flow', 0),
                        'capitalExpenditure': row.get('Capital Expenditure', 0),
                    })
        except Exception as e:
            print(f"  [WARN] YF cashflow: {e}")

        # Build ratios from info
        ratios = {}
        pe = info.get('trailingPE') or info.get('forwardPE')
        if pe: ratios['priceToEarningsRatio'] = pe
        pb = info.get('priceToBook')
        if pb: ratios['priceToBookRatio'] = pb
        cr = info.get('currentRatio')
        if cr: ratios['currentRatio'] = cr
        qr = info.get('quickRatio')
        if qr: ratios['quickRatio'] = qr
        de = info.get('debtToEquity')
        if de: ratios['debtToEquityRatio'] = de / 100  # Yahoo gives percentage
        pm = info.get('profitMargins')
        if pm: ratios['netProfitMargin'] = pm
        gm = info.get('grossMargins')
        if gm: ratios['grossProfitMargin'] = gm
        om = info.get('operatingMargins')
        if om: ratios['operatingProfitMargin'] = om
        dy = info.get('dividendYield')
        if dy: ratios['dividendYield'] = dy
        eps = info.get('trailingEps')
        if eps: ratios['netIncomePerShare'] = eps
        ev_ebitda = info.get('enterpriseToEbitda')
        if ev_ebitda: ratios['enterpriseValueMultiple'] = ev_ebitda

        # Historical prices
        prices = []
        try:
            hist = stock.history(period="6mo", interval="1d")
            if hist is not None and not hist.empty:
                for date, row in hist.iterrows():
                    prices.append({
                        'date': date.strftime('%Y-%m-%d'),
                        'open': round(float(row.get('Open', 0)), 2),
                        'high': round(float(row.get('High', 0)), 2),
                        'low': round(float(row.get('Low', 0)), 2),
                        'close': round(float(row.get('Close', 0)), 2),
                        'volume': int(row.get('Volume', 0)),
                    })
                prices.reverse()  # Most recent first (like FMP)
        except Exception as e:
            print(f"  [WARN] YF prices: {e}")

        return {
            'profile': profile,
            'income': income,
            'balance': balance,
            'cashflow': cashflow,
            'ratios': ratios,
            'prices': prices,
            'source': 'yfinance',
        }

    except Exception as e:
        print(f"  [ERR] Yahoo Finance fallback failed: {e}")
        return None


def fetch_company_data(ticker):
    """
    Fetch all required financial data for a company.
    Uses FMP as primary, falls back to Yahoo Finance for unsupported stocks.
    """
    cache_key = f"full_{ticker}"
    if cache_key in _cache and (time.time() - _cache[cache_key]['time']) < _cache_ttl:
        print(f"  [CACHE] Using cached data for {ticker}")
        return _cache[cache_key]['data']

    print(f"  [FETCH] Fetching data for {ticker} from FMP...")

    # 1. Try FMP profile first
    profile_data = _get('profile', {'symbol': ticker})

    if not profile_data or len(profile_data) == 0:
        # FMP doesn't have this stock - try Yahoo Finance
        print(f"  [INFO] {ticker} not found on FMP, trying Yahoo Finance...")
        result = _fetch_via_yfinance(ticker)
        if result:
            _cache[cache_key] = {'data': result, 'time': time.time()}
        return result

    profile = profile_data[0]
    print(f"  [OK] Company: {profile.get('companyName', 'N/A')}")

    # 2. Fetch financial data from FMP
    income   = _get('income-statement',       {'symbol': ticker, 'period': 'annual', 'limit': 5})
    balance  = _get('balance-sheet-statement',{'symbol': ticker, 'period': 'annual', 'limit': 5})
    cashflow = _get('cash-flow-statement',    {'symbol': ticker, 'period': 'annual', 'limit': 5})
    ratios   = _get('ratios',                 {'symbol': ticker, 'period': 'annual', 'limit': 1})
    prices   = _get('historical-price-eod/full', {'symbol': ticker})

    # Normalise prices — ensure it's a plain list
    if isinstance(prices, dict):
        prices = prices.get('historical', [])
    if prices is None:
        prices = []

    def _is_empty(v):
        if v is None:
            return True
        if isinstance(v, (list, dict)) and len(v) == 0:
            return True
        return False

    # Count how many critical data points are missing
    missing_count = sum([
        _is_empty(income),
        _is_empty(ratios),
        _is_empty(prices),
        _is_empty(balance),
    ])

    # If 2+ critical data sources are unavailable, fall back to Yahoo Finance
    if missing_count >= 2:
        print(f"  [INFO] FMP data incomplete for {ticker} ({missing_count}/4 missing), using Yahoo Finance...")
        yf_data = _fetch_via_yfinance(ticker)
        if yf_data:
            # Merge: prefer FMP profile, fill rest from yfinance
            result = {
                'profile': profile,
                'income':   yf_data.get('income', [])  if _is_empty(income)   else income,
                'balance':  yf_data.get('balance', []) if _is_empty(balance)  else balance,
                'cashflow': yf_data.get('cashflow', [])if _is_empty(cashflow) else cashflow,
                'ratios':   yf_data.get('ratios', {})  if _is_empty(ratios)
                            else (ratios[0] if isinstance(ratios, list) and len(ratios) > 0 else ratios),
                'prices':   yf_data.get('prices', [])  if _is_empty(prices)   else prices[:365],
            }
            _cache[cache_key] = {'data': result, 'time': time.time()}
            return result

    result = {
        'profile':  profile,
        'income':   income   or [],
        'balance':  balance  or [],
        'cashflow': cashflow or [],
        'ratios':   ratios[0] if ratios and isinstance(ratios, list) and len(ratios) > 0
                    else (ratios if isinstance(ratios, dict) else {}),
        'prices':   prices[:365] if prices else [],
    }

    _cache[cache_key] = {'data': result, 'time': time.time()}
    return result

