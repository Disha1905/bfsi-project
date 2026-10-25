import { useState } from "react"
import { useAuth } from "../context/AuthContext"

const API = "http://localhost:8000"

export default function ContractScanner() {
  const { token } = useAuth()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")

  const riskColors = {
    "Penalty and Enforcement": "#fee2e2",
    "Indemnity and Liability": "#fef3c7",
    "Data Privacy": "#fde8d8"
  }

  async function handleScan() {
    if (!file) { setError("Please select a PDF file first."); return }
    setLoading(true)
    setError("")
    setResult(null)
    try {
      const form = new FormData()
      form.append("file", file)
      const res = await fetch(API + "/api/v1/contracts/scan", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: form
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setResult(data)
    } catch(e) {
      setError("Failed to connect to backend.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: "32px", maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1e3a5f", marginBottom: "8px" }}>
        AI Contract Scanner
      </h1>
      <p style={{ color: "#64748b", marginBottom: "24px" }}>
        Upload a PDF contract. The AI will read every clause and flag risky sections.
      </p>

      <div style={{ background: "white", borderRadius: "12px", padding: "24px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontWeight: "600", marginBottom: "8px", color: "#374151" }}>
            Select PDF Contract
          </label>
          <input type="file" accept=".pdf"
            onChange={e => { setFile(e.target.files[0]); setResult(null); setError("") }}
            style={{ padding: "8px", border: "1px solid #d1d5db", borderRadius: "8px", width: "100%" }}
          />
        </div>
        {file && (
          <p style={{ color: "#0369a1", fontSize: "13px", marginBottom: "12px" }}>
            Selected: {file.name} ({(file.size/1024).toFixed(1)} KB)
          </p>
        )}
        <button onClick={handleScan} disabled={loading || !file}
          style={{ background: loading ? "#94a3b8" : "#1e3a5f", color: "white",
                   padding: "10px 28px", borderRadius: "8px", border: "none",
                   cursor: loading ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "15px" }}>
          {loading ? "Scanning..." : "Scan Contract"}
        </button>
        {error && <p style={{ color: "#dc2626", marginTop: "12px" }}>{error}</p>}
      </div>

      {result && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "24px" }}>
            {[
              { label: "File", value: result.filename, color: "#1e3a5f" },
              { label: "Total Clauses", value: result.total_chunks, color: "#0369a1" },
              { label: "Flagged Clauses", value: result.total_flagged,
                color: result.total_flagged > 0 ? "#dc2626" : "#16a34a" }
            ].map((s, i) => (
              <div key={i} style={{ background: "white", borderRadius: "12px", padding: "20px",
                                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)", textAlign: "center" }}>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "6px" }}>{s.label}</div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: s.color,
                              wordBreak: "break-all" }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div style={{ background: "white", borderRadius: "12px", padding: "24px",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "16px", color: "#1e3a5f" }}>
              Clause Analysis Results
            </h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#f1f5f9" }}>
                    {["#", "Clause Text", "Type", "Confidence", "Risk"].map((h, i) => (
                      <th key={i} style={{ padding: "10px 12px", textAlign: "left",
                                          fontWeight: "600", color: "#374151",
                                          borderBottom: "2px solid #e2e8f0" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.results.map((row, i) => (
                    <tr key={i}
                      style={{ background: row.flagged ? (riskColors[row.clause_type] || "#fef9c3") : "white",
                               borderBottom: "1px solid #e2e8f0" }}>
                      <td style={{ padding: "10px 12px", color: "#64748b" }}>{i + 1}</td>
                      <td style={{ padding: "10px 12px", color: "#1e293b", maxWidth: "380px" }}>{row.text}</td>
                      <td style={{ padding: "10px 12px", color: "#1e3a5f", fontWeight: "500" }}>{row.clause_type}</td>
                      <td style={{ padding: "10px 12px", color: "#374151" }}>{(row.confidence * 100).toFixed(0)}%</td>
                      <td style={{ padding: "10px 12px" }}>
                        {row.flagged
                          ? <span style={{ background: "#dc2626", color: "white", padding: "2px 10px",
                                           borderRadius: "999px", fontSize: "11px", fontWeight: "600" }}>FLAGGED</span>
                          : <span style={{ background: "#16a34a", color: "white", padding: "2px 10px",
                                           borderRadius: "999px", fontSize: "11px", fontWeight: "600" }}>OK</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
