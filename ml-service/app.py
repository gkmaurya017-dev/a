"""
StockRiskAI -- Python ML Microservice
Flask API using Financial Modeling Prep (FMP) for real stock data and AI risk assessment.
"""
import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from data_fetcher import fetch_company_data, _get
from feature_engineering import calculate_features
from risk_model import assess_risk

load_dotenv()

app = Flask(__name__)
CORS(app)

FMP_KEY = os.getenv('FMP_API_KEY', 'Yx06tYhsykfe9l3AbyIOSZba82Vt3i0v')


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'StockRiskAI ML Engine (FMP)'})


@app.route('/analyze', methods=['POST'])
def analyze():
    """Run AI/ML risk assessment for a given stock ticker."""
    data = request.get_json()
    ticker = data.get('ticker', '').upper()

    if not ticker:
        return jsonify({'error': 'Ticker is required'}), 400

    try:
        print(f"\n{'='*50}")
        print(f"  [ANALYZE] {ticker}")
        print(f"{'='*50}")

        company_data = fetch_company_data(ticker)
        if not company_data:
            return jsonify({'error': f'Could not fetch data for {ticker}'}), 404

        features = calculate_features(company_data)
        result = assess_risk(ticker, features, company_data)

        print(f"  [RESULT] Risk Score: {result['riskScore']} ({result['riskClass']})")
        print(f"{'='*50}\n")

        return jsonify(result)

    except Exception as e:
        print(f"  [ERROR] analyzing {ticker}: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500


@app.route('/stock/search', methods=['GET'])
def search_stocks():
    """Search for stocks using FMP symbol search."""
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'results': []})

    try:
        data = _get('search-symbol', {'query': query})
        if not data:
            return jsonify({'results': []})

        results = []
        for item in data[:10]:
            results.append({
                'symbol': item.get('symbol', ''),
                'name': item.get('name', ''),
                'type': 'Equity',
                'exchange': item.get('exchange', ''),
                'currency': item.get('currency', 'USD'),
            })

        return jsonify({'results': results})

    except Exception as e:
        print(f"  [ERROR] search: {e}")
        return jsonify({'results': []})


@app.route('/stock/<ticker>', methods=['GET'])
def get_stock_overview(ticker):
    """Get stock overview/profile data."""
    ticker = ticker.upper()
    try:
        company_data = fetch_company_data(ticker)
        if not company_data:
            return jsonify({'error': 'Company not found'}), 404

        profile = company_data['profile']

        price = profile.get('price', 0)
        change_pct = profile.get('changePercentage', 0)

        # Calculate dividend yield as percentage (lastDividend is $ amount per share)
        last_dividend = profile.get('lastDividend', 0) or 0
        dividend_yield = round((last_dividend / price) * 100, 2) if price and price > 0 else 0

        return jsonify({
            'symbol': profile.get('symbol', ticker),
            'name': profile.get('companyName', ''),
            'description': profile.get('description', ''),
            'exchange': profile.get('exchangeFullName', profile.get('exchange', '')),
            'sector': profile.get('sector', ''),
            'industry': profile.get('industry', ''),
            'marketCap': profile.get('marketCap', 0),
            'price': price,
            'changePercent': round(change_pct, 2),
            'peRatio': None,
            'eps': None,
            'dividendYield': dividend_yield,
            'beta': profile.get('beta'),
            'employees': profile.get('fullTimeEmployees'),
            'country': profile.get('country', ''),
            'ceo': profile.get('ceo', ''),
            'website': profile.get('website', ''),
            'image': profile.get('image', ''),
            'ipoDate': profile.get('ipoDate', ''),
            'range': profile.get('range', ''),
            'volume': profile.get('volume', 0),
            'avgVolume': profile.get('averageVolume', 0),
        })

    except Exception as e:
        print(f"  [ERROR] overview {ticker}: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/stock/<ticker>/price', methods=['GET'])
def get_stock_price(ticker):
    """Get historical price data for charts."""
    ticker = ticker.upper()
    try:
        company_data = fetch_company_data(ticker)
        if not company_data:
            return jsonify({'prices': []})

        raw_prices = company_data.get('prices', [])
        if not raw_prices:
            return jsonify({'prices': []})

        # Take last 90 days of daily data and reverse for chronological order
        prices = []
        for p in reversed(raw_prices[:90]):
            prices.append({
                'date': p.get('date', ''),
                'open': p.get('open', 0),
                'high': p.get('high', 0),
                'low': p.get('low', 0),
                'close': p.get('close', 0),
                'volume': p.get('volume', 0),
            })

        return jsonify({'prices': prices})

    except Exception as e:
        print(f"  [ERROR] price {ticker}: {e}")
        return jsonify({'prices': []})


@app.route('/stock/<ticker>/financials', methods=['GET'])
def get_stock_financials(ticker):
    """Get financial statement data for charts."""
    ticker = ticker.upper()
    try:
        company_data = fetch_company_data(ticker)
        if not company_data:
            return jsonify({'financials': []})

        income_list = company_data.get('income', [])
        if not income_list:
            return jsonify({'financials': []})

        financials = []
        for report in reversed(income_list[:5]):
            financials.append({
                'year': report.get('fiscalYear', ''),
                'fiscalDateEnding': report.get('date', ''),
                'revenue': report.get('revenue', 0),
                'grossProfit': report.get('grossProfit', 0),
                'netIncome': report.get('netIncome', 0),
                'operatingIncome': report.get('operatingIncome', 0),
                'ebitda': report.get('ebitda', 0),
            })

        return jsonify({'financials': financials})

    except Exception as e:
        print(f"  [ERROR] financials {ticker}: {e}")
        return jsonify({'financials': []})


if __name__ == '__main__':
    port = int(os.getenv('ML_PORT', 5001))
    print(f"\n[ML] StockRiskAI ML Service starting on http://localhost:{port}")
    print(f"    Data source: Financial Modeling Prep (FMP)")
    print(f"    Health check: http://localhost:{port}/health\n")
    app.run(host='0.0.0.0', port=port, debug=True)
