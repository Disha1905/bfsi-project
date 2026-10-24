import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, CheckCircle, AlertTriangle } from 'lucide-react';

const AnomalyMonitor = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, anomalies: 0, safe: 0 });

  useEffect(() => {
    const fetchAnomalies = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8000/api/v1/transactions/scored', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = res.data;
        setTransactions(data);
        setStats({
          total: data.length,
          anomalies: data.filter(t => t.is_anomaly).length,
          safe: data.filter(t => !t.is_anomaly).length
        });
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch anomalies", err);
        setError("Could not load transaction data.");
        setLoading(false);
      }
    };
    fetchAnomalies();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">AI Anomaly Monitor</h1>
      <p className="text-gray-500 mb-6">Powered by Isolation Forest — real-time transaction analysis</p>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Total Transactions</p>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <p className="text-sm text-gray-500">Anomalies Detected</p>
          <p className="text-3xl font-bold text-red-600">{stats.anomalies}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Safe Transactions</p>
          <p className="text-3xl font-bold text-green-600">{stats.safe}</p>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500 animate-pulse">Analyzing transactions with AI...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-red-700">{error}</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.map((tx) => (
                <tr key={tx.id} className={tx.is_anomaly ? 'bg-red-50' : ''}>
                  <td className="px-6 py-4 font-medium">#{tx.id}</td>
                  <td className="px-6 py-4">₹{tx.amount.toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                      {tx.transaction_type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${tx.anomaly_score > 0.8 ? 'bg-red-500' : 'bg-green-500'}`}
                          style={{ width: `${tx.anomaly_score * 100}%` }}
                        />
                      </div>
                      <span className="text-sm">{(tx.anomaly_score * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {tx.is_anomaly ? (
                      <span className="flex items-center gap-1 text-red-600 font-semibold">
                        <ShieldAlert size={16}/> Anomaly
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-green-600 font-semibold">
                        <CheckCircle size={16}/> Safe
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {tx.explanations.map((exp, i) => (
                        <span key={i} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AnomalyMonitor;