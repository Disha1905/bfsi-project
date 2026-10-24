import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react';

const RiskIntelligence = () => {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRisk = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/risk/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRiskData(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Risk API failed", err);
        setLoading(false);
      }
    };
    fetchRisk();
  }, []);

  if (loading) return <div className="p-6 animate-pulse text-gray-500">Calculating Risk Intelligence with XGBoost AI...</div>;
  if (!riskData) return <div className="p-6 text-red-600">Failed to load risk data.</div>;

  const { overall_risk, trend, categories } = riskData;
  const riskColor = overall_risk.risk_level === 'LOW' ? 'green' :
                    overall_risk.risk_level === 'MEDIUM' ? 'yellow' : 'red';

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">Risk Intelligence Dashboard</h1>
      <p className="text-gray-500 mb-6">Powered by XGBoost + SHAP — real-time compliance risk scoring</p>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`bg-white p-6 rounded-lg shadow border-l-4 border-${riskColor}-500`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 uppercase">Overall Risk Level</p>
              <h3 className={`text-3xl font-bold text-${riskColor}-600`}>{overall_risk.risk_level}</h3>
            </div>
            <AlertCircle className={`text-${riskColor}-500`} size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 uppercase">Risk Score</p>
              <h3 className="text-3xl font-bold">{overall_risk.risk_score.toFixed(1)}<span className="text-lg text-gray-400">/100</span></h3>
            </div>
            <ShieldCheck className="text-blue-500" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 uppercase">Risk Probability</p>
              <h3 className="text-3xl font-bold">{(overall_risk.probability * 100).toFixed(1)}%</h3>
            </div>
            <TrendingUp className="text-purple-500" size={32} />
          </div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8 flex items-center gap-3">
        <CheckCircle className="text-green-600" size={20} />
        <p className="text-green-800 font-medium">{overall_risk.recommendation}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SHAP Risk Factors */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">AI Risk Factors (SHAP Analysis)</h2>
          <div className="space-y-3">
            {overall_risk.shap_factors.map((f, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{f.factor}</span>
                  <span className={f.direction === 'positive' ? 'text-green-600' : 'text-red-600'}>
                    {f.direction === 'positive' ? '▲' : '▼'} {f.impact.toFixed(1)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${f.direction === 'positive' ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${(f.impact / 15) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Category Scores */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Compliance Category Scores</h2>
          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{cat.name}</span>
                  <span className="font-bold">{cat.score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${cat.score >= 75 ? 'bg-green-500' : cat.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trend Numbers */}
      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="text-lg font-semibold mb-4">7-Day Risk Score Trend</h2>
        <div className="flex items-end gap-3 h-24">
          {trend.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center flex-1">
              <div
                className="w-full bg-blue-500 rounded-t"
                style={{ height: `${val}%` }}
              />
              <span className="text-xs text-gray-500 mt-1">D{idx + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskIntelligence;