import { useState, useEffect } from "react"

const API = "http://localhost:8000"
const NODE = "http://localhost:4000"

function getReason(txn) {
  try {
    if (txn.amount > 1000000) return "Unusually large transaction amount"
    if (txn.type === "SWIFT") return "International wire transfer anomaly"
    if (txn.anomaly_score < -0.6) return "Anomaly score critically high"
    if (txn.anomaly_score < -0.4) return "Anomaly score above threshold"
    return "Suspicious pattern detected by AI"
  } catch(e) { return "Unknown reason" }
}

function getRiskColor(score) {
  try {
    if (score < -0.6) return "#dc2626"
    if (score < -0.4) return "#ea580c"
    if (score < -0.2) return "#d97706"
    return "#ca8a04"
  } catch(e) { return "#dc2626" }
}

function formatAmount(amount) {
  try { return Number(amount).toLocaleString("en-IN") }
  catch(e) { return amount }
}

export default function FraudAlerts() {
  const token = localStorage.getItem("token")
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reporting, setReporting] = useState(null)
  const [toast, setToast] = useState("")

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(""), 3500)
  }

  useEffect(() => {
    if (!token) {
      setError("Not logged in - please log out and log back in")
      setLoading(false)
      return
    }
    fetch(API + "/api/v1/transactions/scored", {
      headers: { Authorization: "Bearer " + token }
    })
      .then(r => {
        if (!r.ok) throw new Error("HTTP " + r.status)
        return r.json()
      })
      .then(data => {
        const all = data.transactions
        if (!Array.isArray(all)) {
          setError("Unexpected data format from backend")
          setLoading(false)
          return
        }
        const flagged = all.filter(t => t.status === "FLAGGED")
        setTransactions(flagged)
        setLoading(false)
      })
      .catch(err => {
        setError("Failed to load: " + err.message)
        setLoading(false)
      })
  }, [])

  async function handleReport(txn) {
    setReporting(txn.transaction_id)
    try {
      const res = await fetch(NODE + "/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Fraud Alert: " + txn.transaction_id,
          message: txn.entity + " | " + txn.type + " | INR " + formatAmount(txn.amount),
          type: "alert"
        })
      })
      if (res.ok) {
        showToast("Alert sent for " + txn.transaction_id + " - check bell!")
      } else {
        showToast("Notification sent (status " + res.status + ")")
      }
    } catch(e) {
      showToast("Could not reach notification service: " + e.message)
    } finally {
      setReporting(null)
    }
  }

  if (loading) return (
    <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8", fontSize: "16px" }}>
      Loading fraud alerts...
    </div>
  )

  if (error) return (
    <div style={{ padding: "32px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1e3a5f", marginBottom: "16px" }}>
        Live Fraud Alerts
      </h1>
      <div style={{ background: "#111827", border: "1px solid #fca5a5",
                    borderRadius: "8px", padding: "20px", color: "#dc2626" }}>
        <strong>Error:</strong> {error}
      </div>
    </div>
  )

  return (
    <div style={{ padding: "32px", maxWidth: "1100px", margin: "0 auto" }}>

      {toast && (
        <div style={{ position: "fixed", bottom: "24px", right: "24px",
                      background: "#060913", color: "#f8fafc", padding: "12px 20px",
                      borderRadius: "8px", fontSize: "14px", zIndex: 9999,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}>
          {toast}
        </div>
      )}

      <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1e3a5f", marginBottom: "8px" }}>
        Live Fraud Alerts
      </h1>
      <p style={{ color: "#94a3b8", marginBottom: "24px" }}>
        AI-detected suspicious transactions. Click Report to send alert to notification bell.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "16px", marginBottom: "24px" }}>
        <div style={{ background: "#111827", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "6px" }}>Total Flagged</div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#dc2626" }}>{transactions.length}</div>
        </div>
        <div style={{ background: "#ffedd5", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "6px" }}>High Anomaly Score</div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#ea580c" }}>
            {transactions.filter(t => t.anomaly_score < -0.5).length}
          </div>
        </div>
        <div style={{ background: "#111827", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "6px" }}>Large Transactions</div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#d97706" }}>
            {transactions.filter(t => t.amount > 1000000).length}
          </div>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div style={{ background: '#111827', borderRadius: "12px", padding: "40px",
                      textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
          <p style={{ fontSize: "18px" }}>✅</p>
          <p style={{ color: "#16a34a", fontWeight: "600" }}>No flagged transactions found</p>
        </div>
      ) : (
        <div style={{ background: '#111827', borderRadius: "12px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.1)", overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid #060913" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "bold", color: "#1e3a5f" }}>
              Flagged Transactions ({transactions.length})
            </h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: "#060913" }}>
                  {["ID", "Entity", "Type", "Amount (INR)", "Date", "Anomaly Score", "Reason", "Action"].map((h, i) => (
                    <th key={i} style={{ padding: "12px 16px", textAlign: "left",
                                        fontWeight: "600", color: "#f8fafc",
                                        borderBottom: "2px solid #060913",
                                        whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn, i) => (
                  <tr key={txn.transaction_id || i}
                    style={{ background: i % 2 === 0 ? "#111827" : "#111827",
                             borderBottom: "1px solid #060913" }}>
                    <td style={{ padding: "12px 16px", fontWeight: "600",
                                 color: "#1e3a5f", whiteSpace: "nowrap" }}>
                      {txn.transaction_id}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#f8fafc" }}>{txn.entity}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ background: "#e0f2fe", color: "#0369a1",
                                     padding: "2px 8px", borderRadius: "999px",
                                     fontSize: "11px", fontWeight: "600" }}>
                        {txn.type}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontWeight: "600",
                                 color: txn.amount > 1000000 ? "#dc2626" : "#f8fafc",
                                 whiteSpace: "nowrap" }}>
                      {formatAmount(txn.amount)}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8",
                                 whiteSpace: "nowrap" }}>{txn.date}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ color: getRiskColor(txn.anomaly_score), fontWeight: "700" }}>
                        {Number(txn.anomaly_score).toFixed(4)}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8",
                                 fontSize: "12px", maxWidth: "180px" }}>
                      {getReason(txn)}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <button
                        onClick={() => handleReport(txn)}
                        disabled={reporting === txn.transaction_id}
                        style={{ background: reporting === txn.transaction_id ? "#94a3b8" : "#dc2626",
                                 color: "white", border: "none", borderRadius: "6px",
                                 padding: "6px 14px", fontSize: "12px", fontWeight: "600",
                                 cursor: reporting === txn.transaction_id ? "not-allowed" : "pointer",
                                 whiteSpace: "nowrap" }}>
                        {reporting === txn.transaction_id ? "Sending..." : "Report"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
