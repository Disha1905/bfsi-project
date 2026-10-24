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
          headers: { Authorization: 'Bearer ' + token }
        });
        setRiskData(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Risk API failed', err);
        setLoading(false);
      }
    };
    fetchRisk();
  }, []);

  if (loading) return (
    <div style={{ padding: '24px' }}>
      <p style={{ color: '#6b7280' }}>Calculating Risk Intelligence with XGBoost AI...</p>
    </div>
  );

  if (!riskData) return (
    <div style={{ padding: '24px' }}>
      <p style={{ color: '#dc2626' }}>Failed to load risk data.</p>
    </div>
  );

  const { overall_risk, trend, categories } = riskData;

  const riskColor = overall_risk.risk_level === 'LOW' ? '#16a34a' :
                    overall_risk.risk_level === 'MEDIUM' ? '#d97706' : '#dc2626';
  const riskBorder = overall_risk.risk_level === 'LOW' ? '#22c55e' :
                     overall_risk.risk_level === 'MEDIUM' ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ padding: '24px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', color: '#1f2937' }}>Risk Intelligence Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>Powered by XGBoost + SHAP - real-time compliance risk scoring</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', borderLeft: '4px solid ' + riskBorder, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Overall Risk Level</p>
              <h3 style={{ fontSize: '32px', fontWeight: 'bold', color: riskColor }}>{overall_risk.risk_level}</h3>
            </div>
            <AlertCircle color={riskColor} size={32} />
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', borderLeft: '4px solid #3b82f6', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Risk Score</p>
              <h3 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>
                {overall_risk.risk_score.toFixed(1)}<span style={{ fontSize: '18px', color: '#9ca3af' }}>/100</span>
              </h3>
            </div>
            <ShieldCheck color="#3b82f6" size={32} />
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', borderLeft: '4px solid #8b5cf6', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Risk Probability</p>
              <h3 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>{(overall_risk.probability * 100).toFixed(1)}%</h3>
            </div>
            <TrendingUp color="#8b5cf6" size={32} />
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '16px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <CheckCircle color="#16a34a" size={20} />
        <p style={{ color: '#166534', fontWeight: '500' }}>{overall_risk.recommendation}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>AI Risk Factors (SHAP Analysis)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {overall_risk.shap_factors.map((f, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '500', color: '#374151' }}>{f.factor}</span>
                  <span style={{ color: f.direction === 'positive' ? '#16a34a' : '#dc2626' }}>
                    {f.direction === 'positive' ? '?' : '?'} {f.impact.toFixed(1)}
                  </span>
                </div>
                <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '8px' }}>
                  <div style={{ height: '8px', borderRadius: '9999px', backgroundColor: f.direction === 'positive' ? '#22c55e' : '#ef4444', width: ((f.impact / 15) * 100) + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>Compliance Category Scores</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {categories.map((cat, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '500', color: '#374151' }}>{cat.name}</span>
                  <span style={{ fontWeight: 'bold', color: '#1f2937' }}>{cat.score}%</span>
                </div>
                <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: '9999px', height: '10px' }}>
                  <div style={{ height: '10px', borderRadius: '9999px', backgroundColor: cat.score >= 75 ? '#22c55e' : cat.score >= 60 ? '#f59e0b' : '#ef4444', width: cat.score + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginTop: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>7-Day Risk Score Trend</h2>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '96px' }}>
          {trend.map((val, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <span style={{ fontSize: '12px', color: '#4b5563', marginBottom: '4px' }}>{val}</span>
              <div style={{ width: '100%', backgroundColor: '#3b82f6', borderRadius: '4px 4px 0 0', height: val + '%' }} />
              <span style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>D{idx + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskIntelligence;
