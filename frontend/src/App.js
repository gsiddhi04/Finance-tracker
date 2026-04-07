import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    amount: "",
    type: "expense",
    category: "",
  });

  const fetchTransactions = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/transactions/");
      const data = await response.json();
      setTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      amount: parseFloat(formData.amount),
      type: formData.type,
      category: formData.category,
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/api/transactions/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormData({
          amount: "",
          type: "expense",
          category: "",
        });
        fetchTransactions();
      } else {
        console.error("Failed to add transaction");
      }
    } catch (error) {
      console.error("Error adding transaction:", error);
    }
  };

  const isSameDay = (date1, date2) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const totalIncome = useMemo(() => {
    return transactions
      .filter((txn) => txn.type === "income")
      .reduce((sum, txn) => sum + Number(txn.amount), 0);
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter((txn) => txn.type === "expense")
      .reduce((sum, txn) => sum + Number(txn.amount), 0);
  }, [transactions]);

  const todayIncome = useMemo(() => {
    const today = new Date();
    return transactions
      .filter((txn) => txn.type === "income" && isSameDay(new Date(txn.date), today))
      .reduce((sum, txn) => sum + Number(txn.amount), 0);
  }, [transactions]);

  const todayExpense = useMemo(() => {
    const today = new Date();
    return transactions
      .filter((txn) => txn.type === "expense" && isSameDay(new Date(txn.date), today))
      .reduce((sum, txn) => sum + Number(txn.amount), 0);
  }, [transactions]);

  const currentMonthExpense = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return transactions
      .filter((txn) => {
        if (txn.type !== "expense") return false;
        const txnDate = new Date(txn.date);
        return (
          txnDate.getMonth() === currentMonth &&
          txnDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, txn) => sum + Number(txn.amount), 0);
  }, [transactions]);

  const averageMonthlyExpense = useMemo(() => {
    const monthlyExpenses = {};

    transactions.forEach((txn) => {
      if (txn.type === "expense") {
        const txnDate = new Date(txn.date);
        const key = `${txnDate.getFullYear()}-${txnDate.getMonth() + 1}`;

        if (!monthlyExpenses[key]) {
          monthlyExpenses[key] = 0;
        }

        monthlyExpenses[key] += Number(txn.amount);
      }
    });

    const months = Object.keys(monthlyExpenses);
    if (months.length === 0) return 0;

    const total = Object.values(monthlyExpenses).reduce(
      (sum, value) => sum + value,
      0
    );

    return total / months.length;
  }, [transactions]);

  const monthlyBreakdown = useMemo(() => {
    const grouped = {};

    transactions.forEach((txn) => {
      const txnDate = new Date(txn.date);
      const key = txnDate.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      });

      if (!grouped[key]) {
        grouped[key] = { month: key, income: 0, expense: 0 };
      }

      if (txn.type === "income") {
        grouped[key].income += Number(txn.amount);
      } else if (txn.type === "expense") {
        grouped[key].expense += Number(txn.amount);
      }
    });

    return Object.values(grouped);
  }, [transactions]);

  const categoryExpenseData = useMemo(() => {
    const grouped = {};

    transactions.forEach((txn) => {
      if (txn.type === "expense") {
        const category = txn.category.trim().toLowerCase();
        if (!grouped[category]) {
          grouped[category] = 0;
        }
        grouped[category] += Number(txn.amount);
      }
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  const summaryCards = [
    { title: "Total Income", value: totalIncome },
    { title: "Total Expense", value: totalExpense },
    { title: "Today's Income", value: todayIncome },
    { title: "Today's Expense", value: todayExpense },
    { title: "Current Month Expense", value: currentMonthExpense },
    { title: "Average Monthly Expense", value: averageMonthlyExpense },
  ];

  const chartColors = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#00C49F", "#FFBB28"];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f4f6f8",
        padding: "30px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ marginBottom: "25px" }}>💰 Personal Finance Dashboard</h1>

        <div
          style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            marginBottom: "25px",
          }}
        >
          <h2>Add Transaction</h2>
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "15px",
                marginBottom: "15px",
              }}
            >
              <input
                type="number"
                name="amount"
                placeholder="Amount"
                value={formData.amount}
                onChange={handleChange}
                required
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
              />

              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <input
                type="text"
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleChange}
                required
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
              />
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: "#111827",
                color: "#fff",
                padding: "10px 18px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Add Transaction
            </button>
          </form>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px",
            marginBottom: "25px",
          }}
        >
          {summaryCards.map((card) => (
            <div
              key={card.title}
              style={{
                background: "#fff",
                padding: "18px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>{card.title}</p>
              <h3 style={{ marginTop: "10px", marginBottom: 0 }}>
                ₹{card.value.toFixed(2)}
              </h3>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
            gap: "20px",
            marginBottom: "25px",
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            <h2>Monthly Income vs Expense</h2>
            {monthlyBreakdown.length === 0 ? (
              <p>No chart data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="income" fill="#82ca9d" />
                  <Bar dataKey="expense" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            <h2>Expense by Category</h2>
            {categoryExpenseData.length === 0 ? (
              <p>No expense category data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryExpenseData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {categoryExpenseData.map((entry, index) => (
                      <Cell key={index} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "20px",
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            <h2>Monthly Breakdown</h2>
            {monthlyBreakdown.length === 0 ? (
              <p>No monthly data yet.</p>
            ) : (
              <div>
                {monthlyBreakdown.map((item) => (
                  <div
                    key={item.month}
                    style={{
                      padding: "12px 0",
                      borderBottom: "1px solid #eee",
                    }}
                  >
                    <strong>{item.month}</strong>
                    <p style={{ margin: "6px 0 0 0" }}>
                      Income: ₹{item.income.toFixed(2)}
                    </p>
                    <p style={{ margin: "4px 0 0 0" }}>
                      Expense: ₹{item.expense.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            <h2>All Transactions</h2>
            {transactions.length === 0 ? (
              <p>No transactions yet.</p>
            ) : (
              <div>
                {transactions.map((txn) => (
                  <div
                    key={txn.id}
                    style={{
                      padding: "12px 0",
                      borderBottom: "1px solid #eee",
                    }}
                  >
                    <strong>₹{txn.amount}</strong> — {txn.type} — {txn.category}
                    <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
                      {new Date(txn.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;