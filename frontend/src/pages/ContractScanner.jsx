import { useState } from "react"
// AuthContext imported for future use

const API = "http://localhost:8000"

export default function ContractScanner() {
  const token = localStorage.getItem("token")
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [rawResponse, setRawResponse] = useState("")

  const riskColors = {
    "Penalty and Enforcement": "#162032",
    "Indemnity and Liability": "#162032",
    "Data Privacy": "#fde8d8"
  }

  async function handleScan() {
    if (!file) { setError("Please select a PDF file first."); return }
    setLoading(true)
    setError("")
    setResult(null)
    setRawResponse("")
    try {
      const form = new FormData()
      form.append("file", file)
      const res = await fetch(API + "/api/v1/contracts/scan", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: form
      })
      const text = await res.text()
      setRawResponse(text)
      let data
      try {
        data = JSON.parse(text)
      } catch(parseErr) {
        setError("Backend returned non-JSON response: " + text.substring(0, 200))
        return
      }
      if (!res.ok) {
        setError("Backend error " + res.status + ": " + (data.detail || text))
        return
      }
      if (data.error) {
        setError("Scanner error: " + data.error)
        return
      }
      if (!data.results) {
        setError("Unexpected response format. Raw: " + text.substring(0, 300))
        return
      }
      setResult(data)
    } catch(e) {
      setError("Network error: " + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: "32px", maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1e3a5f", marginBottom: "8px" }}>
        AI Contract Scanner
      </h1>
      <p style={{ color: "#94a3b8", marginBottom: "24px" }}>
        Upload a PDF contract. The AI will read every clause and flag risky sections.
      </p>

      <div style={{ background: '#111827', borderRadius: "12px", padding: "24px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontWeight: "600", marginBottom: "8px", color: "#f8fafc" }}>
            Select PDF Contract
          </label>
          <input type="file" accept=".pdf"
            onChange={e => { setFile(e.target.files[0]); setResult(null); setError(""); setRawResponse("") }}
            style={{ padding: "8px", border: "1px solid #060913", borderRadius: "8px", width: "100%" }}
          />
        </div>
        {file && (
          <p style={{ color: "#38bdf8", fontSize: "13px", marginBottom: "12px" }}>
            Selected: {file.name} ({(file.size/1024).toFixed(1)} KB)
          </p>
        )}
        <button onClick={handleScan} disabled={loading || !file}
          style={{ background: loading ? "#94a3b8" : "#1e3a5f", color: "white",
                   padding: "10px 28px", borderRadius: "8px", border: "none",
                   cursor: loading ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "15px" }}>
          {loading ? "Scanning..." : "Scan Contract"}
        </button>
        {error && (
          <div style={{ marginTop: "12px", background: "#111827", border: "1px solid #fca5a5",
                        borderRadius: "8px", padding: "12px" }}>
            <p style={{ color: "#dc2626", fontWeight: "600", marginBottom: "4px" }}>Error:</p>
            <p style={{ color: "#dc2626", fontSize: "13px" }}>{error}</p>
          </div>
        )}
        {rawResponse && !result && (
          <div style={{ marginTop: "12px", background: "#060913", borderRadius: "8px", padding: "12px" }}>
            <p style={{ fontWeight: "600", fontSize: "13px", marginBottom: "4px" }}>Raw backend response:</p>
            <pre style={{ fontSize: "11px", overflowX: "auto", whiteSpace: "pre-wrap" }}>{rawResponse}</pre>
          </div>
        )}
      </div>

      {result && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
                        gap: "16px", marginBottom: "24px" }}>
            {[
              { label: "File", value: result.filename, color: "#1e3a5f" },
              { label: "Total Clauses", value: result.total_chunks, color: "#38bdf8" },
              { label: "Flagged Clauses", value: result.total_flagged,
                color: result.total_flagged > 0 ? "#dc2626" : "#16a34a" }
            ].map((s, i) => (
              <div key={i} style={{ background: '#111827', borderRadius: "12px", padding: "20px",
                                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)", textAlign: "center" }}>
                <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "6px" }}>{s.label}</div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: s.color,
                              wordBreak: "break-all" }}>{s.value}</div>
              </div>
            ))}
          </div>

          {(result.results || []).length === 0 ? (
            <div style={{ background: '#111827', borderRadius: "12px", padding: "40px",
                          textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
              <p style={{ fontSize: "18px", marginBottom: "8px" }}>⚠️</p>
              <p style={{ color: "#94a3b8" }}>No clauses were extracted from this PDF.</p>
              <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: "8px" }}>
                This usually means the PDF contains scanned images instead of real text.
                Try a different PDF that was created digitally (not scanned).
              </p>
            </div>
          ) : (
            <div style={{ background: '#111827', borderRadius: "12px", padding: "24px",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
              <h2 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "16px", color: "#1e3a5f" }}>
                Clause Analysis Results
              </h2>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#060913" }}>
                      {["#", "Clause Text", "Type", "Confidence", "Risk"].map((h, i) => (
                        <th key={i} style={{ padding: "10px 12px", textAlign: "left",
                                            fontWeight: "600", color: "#f8fafc",
                                            borderBottom: "2px solid #060913" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(result.results || []).map((row, i) => (
                      <tr key={i}
                        style={{ background: row.flagged
                                   ? (riskColors[row.clause_type] || "#fef9c3")
                                   : (i % 2 === 0 ? "#1e293b" : "#060913"),
                                 borderBottom: "1px solid #060913" }}>
                        <td style={{ padding: "10px 12px", color: "#94a3b8" }}>{i + 1}</td>
                        <td style={{ padding: "10px 12px", color: "#f8fafc",
                                     maxWidth: "380px" }}>{row.text}</td>
                        <td style={{ padding: "10px 12px", color: "#1e3a5f",
                                     fontWeight: "500" }}>{row.clause_type}</td>
                        <td style={{ padding: "10px 12px", color: "#f8fafc" }}>
                          {(row.confidence * 100).toFixed(0)}%
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          {row.flagged
                            ? <span style={{ background: "#dc2626", color: "white",
                                             padding: "2px 10px", borderRadius: "999px",
                                             fontSize: "11px", fontWeight: "600" }}>FLAGGED</span>
                            : <span style={{ background: "#16a34a", color: "white",
                                             padding: "2px 10px", borderRadius: "999px",
                                             fontSize: "11px", fontWeight: "606" }}>OK</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
