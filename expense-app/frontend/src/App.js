import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import "./App.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:8000";

const CATEGORIES = ["Food","Transport","Shopping","Health","Entertainment","Utilities","Other"];
const CAT_COLORS = {
  Food: "#1D9E75", Transport: "#378ADD", Shopping: "#D85A30",
  Health: "#D4537E", Entertainment: "#7F77DD", Utilities: "#BA7517", Other: "#888780"
};

function fmt(n) {
  return "₹" + Math.round(n || 0).toLocaleString("en-IN");
}

export default function App() {
  const [expenses, setExpenses]   = useState([]);
  const [summary, setSummary]     = useState({});
  const [desc, setDesc]           = useState("");
  const [cat, setCat]             = useState("Food");
  const [amount, setAmount]       = useState("");
  const [loading, setLoading]     = useState(true);
  const [adding, setAdding]       = useState(false);
  const [error, setError]         = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [expRes, sumRes] = await Promise.all([
        axios.get(`${API}/expenses`),
        axios.get(`${API}/summary`)
      ]);
      setExpenses(expRes.data);
      setSummary(sumRes.data);
      setError("");
    } catch {
      setError("Cannot connect to API. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function addExpense() {
    if (!desc.trim() || !amount || Number(amount) <= 0) return;
    setAdding(true);
    try {
      await axios.post(`${API}/expenses`, {
        description: desc.trim(),
        category: cat,
        amount: Number(amount),
        date: new Date().toISOString().split("T")[0]
      });
      setDesc(""); setAmount("");
      fetchData();
    } catch {
      setError("Failed to add expense. Check your connection.");
    } finally {
      setAdding(false);
    }
  }

  async function removeExpense(id) {
    try {
      await axios.delete(`${API}/expenses/${id}`);
      fetchData();
    } catch {
      setError("Failed to delete expense.");
    }
  }

  const pieData = Object.entries(summary.by_category || {}).map(([name, value]) => ({
    name, value: Math.round(value)
  }));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString("en-IN", { weekday: "short" });
    const value = expenses
      .filter(e => e.date === dateStr)
      .reduce((s, e) => s + e.amount, 0);
    return { label, value: Math.round(value) };
  });

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Expense Tracker</h1>
          <span className="subtitle">Data stored in Firebase via backend</span>
        </div>
        <button className="refresh-btn" onClick={fetchData}>↻ Refresh</button>
      </header>

      {error && <div className="error-bar">{error}</div>}

      <div className="metrics">
        <div className="metric-card">
          <span className="metric-label">Total spent</span>
          <span className="metric-value">{fmt(summary.total)}</span>
          <span className="metric-sub">{summary.count || 0} transactions</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Daily average</span>
          <span className="metric-value">{fmt(summary.daily_average)}</span>
          <span className="metric-sub">based on 30 days</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Top category</span>
          <span className="metric-value" style={{fontSize:18,marginTop:6}}>
            {pieData.sort((a,b)=>b.value-a.value)[0]?.name || "—"}
          </span>
          <span className="metric-sub">
            {pieData[0] ? fmt(pieData[0].value) : "no data yet"}
          </span>
        </div>
      </div>

      <div className="charts">
        <div className="chart-card">
          <p className="chart-title">Spending by category</p>
          <div className="legend">
            {pieData.map(d => (
              <span key={d.name} className="legend-item">
                <span className="legend-dot" style={{background: CAT_COLORS[d.name]}}/>
                {d.name} {summary.total ? Math.round(d.value/summary.total*100) : 0}%
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={48} outerRadius={78}>
                {pieData.map(d => <Cell key={d.name} fill={CAT_COLORS[d.name]}/>)}
              </Pie>
              <Tooltip formatter={v => fmt(v)}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <p className="chart-title">Last 7 days</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={last7Days} margin={{top:8,right:8,left:0,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="label" tick={{fontSize:11}}/>
              <YAxis tick={{fontSize:11}} tickFormatter={v => "₹"+v}/>
              <Tooltip formatter={v => fmt(v)}/>
              <Bar dataKey="value" fill="#378ADD" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="add-card">
        <p className="chart-title" style={{marginBottom:14}}>Add expense</p>
        <div className="form-row">
          <input className="inp" placeholder="Description e.g. Lunch"
            value={desc} onChange={e => setDesc(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addExpense()}/>
          <select className="inp" value={cat} onChange={e => setCat(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input className="inp" type="number" placeholder="Amount ₹"
            value={amount} onChange={e => setAmount(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addExpense()}/>
          <button className="add-btn" onClick={addExpense} disabled={adding}>
            {adding ? "Saving…" : "+ Add"}
          </button>
        </div>
      </div>

      <div className="txn-card">
        <p className="chart-title">All transactions</p>
        {loading && <p className="empty">Loading from Firebase…</p>}
        {!loading && expenses.length === 0 && <p className="empty">No expenses yet. Add one above!</p>}
        <div className="txn-table-wrap">
          {expenses.length > 0 && (
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td>{e.description}</td>
                    <td>
                      <span className="cat-badge"
                        style={{background: CAT_COLORS[e.category]+"22", color: CAT_COLORS[e.category]}}>
                        {e.category}
                      </span>
                    </td>
                    <td className="muted">{e.date}</td>
                    <td className="amount-col">{fmt(e.amount)}</td>
                    <td>
                      <button className="del-btn" onClick={() => removeExpense(e.id)}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
