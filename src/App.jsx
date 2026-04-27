import { useState, useMemo, useCallback } from "react";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";

// ═══════════════════════════════════════════════════════════
// ДЕМО-ДАННЫЕ: Семья, пользователи, транзакции за 3 месяца
// ═══════════════════════════════════════════════════════════

const USERS = [
  { id: 1, name: "Алексей", avatar: "А", role: "admin", color: "#6366f1" },
  { id: 2, name: "Марина", avatar: "М", role: "editor", color: "#ec4899" },
  { id: 3, name: "Дима", avatar: "Д", role: "viewer", color: "#14b8a6" },
];

const FAMILY = { id: 1, name: "Семья Ивановых", currency: "UZS", created_by: 1 };

const CATEGORIES = {
  expense: [
    { id: 1, name: "Продукты", icon: "🛒", color: "#f97316" },
    { id: 2, name: "Транспорт", icon: "🚗", color: "#3b82f6" },
    { id: 3, name: "Жильё", icon: "🏠", color: "#8b5cf6" },
    { id: 4, name: "Здоровье", icon: "💊", color: "#ef4444" },
    { id: 5, name: "Развлечения", icon: "🎬", color: "#f59e0b" },
    { id: 6, name: "Одежда", icon: "👕", color: "#10b981" },
    { id: 7, name: "Образование", icon: "📚", color: "#6366f1" },
    { id: 8, name: "Связь", icon: "📱", color: "#64748b" },
    { id: 9, name: "Питомцы", icon: "🐾", color: "#d946ef" },
    { id: 10, name: "Рестораны", icon: "🍽️", color: "#ea580c" },
  ],
  income: [
    { id: 11, name: "Зарплата", icon: "💰", color: "#22c55e" },
    { id: 12, name: "Подработка", icon: "💼", color: "#0ea5e9" },
    { id: 13, name: "Инвестиции", icon: "📈", color: "#a855f7" },
    { id: 14, name: "Подарки", icon: "🎁", color: "#f43f5e" },
  ],
};

const ACCOUNTS = [
  { id: 1, name: "Наличные", type: "cash", icon: "💵" },
  { id: 2, name: "Карта Uzcard", type: "bank", icon: "💳" },
  { id: 3, name: "Карта Humo", type: "bank", icon: "💳" },
];

const PAYMENT_METHODS = ["Наличные", "Карта Uzcard", "Карта Humo"];

// Генерация 100 демо-транзакций за последние 3 месяца
function generateTransactions() {
  const txns = [];
  const now = new Date();
  const descriptions = {
    1: ["Корзинка", "Макро", "Korzinka Go", "Фрукты на базаре"],
    2: ["Яндекс Такси", "Метро", "Бензин АИ-95", "Мойка"],
    3: ["Аренда квартиры", "Коммунальные", "Ремонт крана"],
    4: ["Аптека", "Стоматолог", "Анализы"],
    5: ["Кинотеатр", "Netflix", "Парк развлечений"],
    6: ["Zara", "H&M", "Обувь"],
    7: ["Курсы английского", "Учебники"],
    8: ["Мобильная связь", "Интернет"],
    9: ["Корм для кота", "Ветеринар"],
    10: ["Oqtepa Lavash", "Evos", "Кофейня"],
    11: ["Зарплата Алексей", "Зарплата Марина"],
    12: ["Фриланс проект", "Репетиторство"],
    13: ["Дивиденды", "Проценты по вкладу"],
    14: ["Подарок от родителей"],
  };

  for (let i = 0; i < 100; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);

    const isIncome = Math.random() < 0.25;
    const cats = isIncome ? CATEGORIES.income : CATEGORIES.expense;
    const cat = cats[Math.floor(Math.random() * cats.length)];
    const user = USERS[Math.floor(Math.random() * USERS.length)];
    const account = ACCOUNTS[Math.floor(Math.random() * ACCOUNTS.length)];
    const descs = descriptions[cat.id] || ["Прочее"];

    let amount;
    if (isIncome) {
      amount = cat.id === 11 ? (8000000 + Math.random() * 7000000) : (500000 + Math.random() * 3000000);
    } else {
      if (cat.id === 3) amount = 3000000 + Math.random() * 2000000;
      else if (cat.id === 1) amount = 100000 + Math.random() * 900000;
      else amount = 50000 + Math.random() * 500000;
    }

    txns.push({
      id: i + 1,
      type: isIncome ? "income" : "expense",
      category: cat,
      amount: Math.round(amount),
      currency: "UZS",
      date: date.toISOString().split("T")[0],
      user,
      account,
      description: descs[Math.floor(Math.random() * descs.length)],
      tags: [],
    });
  }

  return txns.sort((a, b) => new Date(b.date) - new Date(a.date));
}

const BUDGETS = [
  { categoryId: 1, limit: 5000000, name: "Продукты" },
  { categoryId: 2, limit: 2000000, name: "Транспорт" },
  { categoryId: 3, limit: 5000000, name: "Жильё" },
  { categoryId: 5, limit: 1500000, name: "Развлечения" },
  { categoryId: 10, limit: 1500000, name: "Рестораны" },
];

// ═══════════════════════════════════════════════════════════
// ФОРМАТИРОВАНИЕ
// ═══════════════════════════════════════════════════════════

function formatMoney(amount) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(amount)) + " сум";
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

function getMonthName(dateStr) {
  return new Date(dateStr).toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
}

// ═══════════════════════════════════════════════════════════
// КОМПОНЕНТЫ
// ═══════════════════════════════════════════════════════════

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Geologica:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  :root {
    --bg-primary: #0a0a0f;
    --bg-secondary: #12121a;
    --bg-card: #16161f;
    --bg-card-hover: #1c1c28;
    --bg-input: #1a1a26;
    --border: #2a2a3a;
    --border-light: #333348;
    --text-primary: #e8e8f0;
    --text-secondary: #8888a0;
    --text-muted: #5a5a72;
    --accent: #7c5cfc;
    --accent-light: #9b82fc;
    --accent-glow: rgba(124, 92, 252, 0.15);
    --green: #34d399;
    --green-bg: rgba(52, 211, 153, 0.1);
    --red: #f87171;
    --red-bg: rgba(248, 113, 113, 0.1);
    --yellow: #fbbf24;
    --yellow-bg: rgba(251, 191, 36, 0.1);
    --shadow: 0 4px 24px rgba(0,0,0,0.3);
    --radius: 14px;
    --radius-sm: 10px;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  
  body, #root {
    font-family: 'Geologica', sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    min-height: 100vh;
  }

  .app {
    display: flex;
    min-height: 100vh;
  }

  /* SIDEBAR */
  .sidebar {
    width: 260px;
    background: var(--bg-secondary);
    border-right: 1px solid var(--border);
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 100;
    transition: transform 0.3s ease;
  }

  .sidebar-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 8px 24px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 20px;
  }

  .sidebar-logo-icon {
    width: 38px;
    height: 38px;
    background: linear-gradient(135deg, var(--accent), #a855f7);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    box-shadow: 0 4px 12px rgba(124, 92, 252, 0.3);
  }

  .sidebar-logo h1 {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }

  .sidebar-logo span {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 400;
  }

  .nav-section {
    margin-bottom: 24px;
  }

  .nav-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--text-muted);
    padding: 0 12px;
    margin-bottom: 8px;
    font-weight: 600;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.2s;
    font-size: 13.5px;
    font-weight: 450;
    color: var(--text-secondary);
    position: relative;
  }

  .nav-item:hover {
    background: var(--bg-card);
    color: var(--text-primary);
  }

  .nav-item.active {
    background: var(--accent-glow);
    color: var(--accent-light);
    font-weight: 600;
  }

  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 20px;
    background: var(--accent);
    border-radius: 0 4px 4px 0;
  }

  .nav-icon {
    font-size: 17px;
    width: 24px;
    text-align: center;
  }

  .sidebar-users {
    margin-top: auto;
    border-top: 1px solid var(--border);
    padding-top: 16px;
  }

  .user-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    margin-bottom: 4px;
    border-radius: 8px;
    font-size: 12px;
    color: var(--text-secondary);
  }

  .user-avatar {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: white;
  }

  .user-role {
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--bg-card);
    color: var(--text-muted);
    margin-left: auto;
  }

  /* MAIN CONTENT */
  .main {
    flex: 1;
    margin-left: 260px;
    padding: 28px 32px;
    max-width: 1200px;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .page-title {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .page-subtitle {
    font-size: 13px;
    color: var(--text-muted);
    margin-top: 4px;
    font-weight: 400;
  }

  /* CARDS & GRID */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 28px;
  }

  .stat-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    transition: all 0.25s;
  }

  .stat-card:hover {
    border-color: var(--border-light);
    transform: translateY(-2px);
    box-shadow: var(--shadow);
  }

  .stat-label {
    font-size: 11.5px;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .stat-value {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.02em;
    font-family: 'JetBrains Mono', monospace;
  }

  .stat-change {
    font-size: 11px;
    margin-top: 6px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .stat-up { color: var(--green); }
  .stat-down { color: var(--red); }

  /* CHARTS AREA */
  .charts-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    margin-bottom: 28px;
  }

  .chart-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
  }

  .chart-title {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 16px;
    letter-spacing: -0.01em;
  }

  /* TRANSACTIONS */
  .txn-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .txn-filters {
    display: flex;
    gap: 8px;
  }

  .filter-btn {
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text-secondary);
    font-size: 12px;
    font-family: 'Geologica', sans-serif;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .filter-btn:hover, .filter-btn.active {
    background: var(--accent-glow);
    border-color: var(--accent);
    color: var(--accent-light);
  }

  .txn-list {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }

  .txn-row {
    display: grid;
    grid-template-columns: 40px 1.5fr 1fr 0.8fr 1fr 0.6fr;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    transition: background 0.15s;
    font-size: 13px;
  }

  .txn-row:last-child { border-bottom: none; }
  .txn-row:hover { background: var(--bg-card-hover); }

  .txn-cat-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }

  .txn-desc {
    font-weight: 500;
  }

  .txn-cat-name {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 2px;
  }

  .txn-amount {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 600;
    font-size: 13px;
    text-align: right;
  }

  .txn-amount.income { color: var(--green); }
  .txn-amount.expense { color: var(--red); }

  .txn-date {
    color: var(--text-muted);
    font-size: 12px;
  }

  .txn-user-small {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
    color: white;
  }

  .txn-account {
    font-size: 11px;
    color: var(--text-muted);
  }

  /* BUDGETS */
  .budget-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    margin-bottom: 28px;
  }

  .budget-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 18px;
  }

  .budget-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .budget-cat {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13.5px;
    font-weight: 600;
  }

  .budget-pct {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 700;
  }

  .budget-bar-bg {
    height: 8px;
    background: var(--bg-input);
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 8px;
  }

  .budget-bar-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.6s ease;
  }

  .budget-info {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-muted);
  }

  .budget-info span {
    font-family: 'JetBrains Mono', monospace;
  }

  /* ADD TRANSACTION MODAL */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(8px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 18px;
    width: 460px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 28px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.4);
    animation: slideUp 0.25s ease;
  }

  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .modal-title {
    font-size: 18px;
    font-weight: 800;
    margin-bottom: 20px;
    letter-spacing: -0.02em;
  }

  .form-group {
    margin-bottom: 16px;
  }

  .form-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    font-weight: 600;
    margin-bottom: 6px;
    display: block;
  }

  .form-input {
    width: 100%;
    padding: 10px 14px;
    background: var(--bg-input);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: 'Geologica', sans-serif;
    font-size: 13.5px;
    outline: none;
    transition: border 0.2s;
  }

  .form-input:focus {
    border-color: var(--accent);
  }

  .form-input::placeholder {
    color: var(--text-muted);
  }

  .type-toggle {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .type-btn {
    flex: 1;
    padding: 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-input);
    color: var(--text-secondary);
    font-family: 'Geologica', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
  }

  .type-btn.active-expense {
    background: var(--red-bg);
    border-color: var(--red);
    color: var(--red);
  }

  .type-btn.active-income {
    background: var(--green-bg);
    border-color: var(--green);
    color: var(--green);
  }

  .cat-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
  }

  .cat-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 4px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: var(--bg-input);
    cursor: pointer;
    transition: all 0.2s;
    font-size: 10px;
    color: var(--text-muted);
    text-align: center;
  }

  .cat-option:hover {
    border-color: var(--border-light);
    background: var(--bg-card-hover);
  }

  .cat-option.selected {
    border-color: var(--accent);
    background: var(--accent-glow);
    color: var(--accent-light);
  }

  .cat-option-icon {
    font-size: 20px;
  }

  .btn-primary {
    width: 100%;
    padding: 12px;
    border-radius: var(--radius-sm);
    border: none;
    background: linear-gradient(135deg, var(--accent), #a855f7);
    color: white;
    font-family: 'Geologica', sans-serif;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 8px;
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(124, 92, 252, 0.35);
  }

  .btn-secondary {
    width: 100%;
    padding: 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text-secondary);
    font-family: 'Geologica', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    margin-top: 8px;
  }

  .add-fab {
    position: fixed;
    bottom: 28px;
    right: 32px;
    width: 54px;
    height: 54px;
    border-radius: 16px;
    border: none;
    background: linear-gradient(135deg, var(--accent), #a855f7);
    color: white;
    font-size: 26px;
    cursor: pointer;
    box-shadow: 0 8px 28px rgba(124, 92, 252, 0.4);
    transition: all 0.25s;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .add-fab:hover {
    transform: translateY(-3px) scale(1.05);
    box-shadow: 0 12px 36px rgba(124, 92, 252, 0.5);
  }

  /* CUSTOM SCROLLBAR */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  /* PIE CHART LEGEND */
  .pie-legend {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 12px;
  }

  .pie-legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--text-secondary);
  }

  .pie-legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 3px;
    flex-shrink: 0;
  }

  .pie-legend-val {
    margin-left: auto;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: var(--text-muted);
  }

  /* SETTINGS PAGE */
  .settings-section {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    margin-bottom: 16px;
  }

  .settings-title {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 14px;
  }

  .member-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid var(--border);
  }

  .member-row:last-child { border-bottom: none; }

  .invite-code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    background: var(--bg-input);
    padding: 10px 14px;
    border-radius: 8px;
    border: 1px dashed var(--border-light);
    color: var(--accent-light);
    word-break: break-all;
  }

  /* RESPONSIVE */
  @media (max-width: 1024px) {
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
    .charts-grid { grid-template-columns: 1fr; }
    .budget-grid { grid-template-columns: 1fr; }
  }

  @media (max-width: 768px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main { margin-left: 0; padding: 16px; }
    .stats-grid { grid-template-columns: 1fr 1fr; }
    .txn-row { grid-template-columns: 36px 1fr 1fr; font-size: 12px; }
    .txn-row > :nth-child(4),
    .txn-row > :nth-child(5),
    .txn-row > :nth-child(6) { display: none; }
    .modal { width: 95%; margin: 16px; padding: 20px; }
  }

  /* TOOLTIP */
  .recharts-tooltip-wrapper .custom-tooltip {
    background: var(--bg-secondary) !important;
    border: 1px solid var(--border) !important;
    border-radius: 10px !important;
    padding: 10px 14px !important;
    box-shadow: var(--shadow) !important;
  }

  .tooltip-label {
    font-size: 11px;
    color: var(--text-muted);
    margin-bottom: 4px;
  }

  .tooltip-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 600;
  }

  .mobile-menu-btn {
    display: none;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 8px 12px;
    color: var(--text-primary);
    font-size: 18px;
    cursor: pointer;
  }

  @media (max-width: 768px) {
    .mobile-menu-btn { display: block; }
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    background: var(--bg-input);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    margin-bottom: 16px;
  }

  .search-box input {
    background: none;
    border: none;
    outline: none;
    color: var(--text-primary);
    font-family: 'Geologica', sans-serif;
    font-size: 13px;
    flex: 1;
  }

  .search-box input::placeholder { color: var(--text-muted); }

  .empty-state {
    text-align: center;
    padding: 40px;
    color: var(--text-muted);
    font-size: 14px;
  }

  .pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 16px;
  }

  .page-btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text-secondary);
    font-family: 'Geologica', sans-serif;
    font-size: 12px;
    cursor: pointer;
  }

  .page-btn.active {
    background: var(--accent-glow);
    border-color: var(--accent);
    color: var(--accent-light);
  }

  .page-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }
`;

// Custom Tooltip
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="tooltip-val" style={{ color: p.color }}>
          {p.name}: {formatMoney(p.value)}
        </div>
      ))}
    </div>
  );
}

// ═══════ ADD TRANSACTION MODAL ═══════
function AddTransactionModal({ onClose, onAdd }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [catId, setCatId] = useState(null);
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [account, setAccount] = useState("Карта Uzcard");

  const cats = type === "expense" ? CATEGORIES.expense : CATEGORIES.income;

  const handleSubmit = () => {
    if (!amount || !catId) return;
    const cat = cats.find(c => c.id === catId);
    onAdd({
      id: Date.now(),
      type,
      category: cat,
      amount: parseFloat(amount),
      currency: "UZS",
      date,
      user: USERS[0],
      account: ACCOUNTS.find(a => a.name === account) || ACCOUNTS[0],
      description: desc || cat.name,
      tags: [],
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Новая транзакция</div>
        <div className="type-toggle">
          <button className={`type-btn ${type === "expense" ? "active-expense" : ""}`} onClick={() => { setType("expense"); setCatId(null); }}>
            Расход
          </button>
          <button className={`type-btn ${type === "income" ? "active-income" : ""}`} onClick={() => { setType("income"); setCatId(null); }}>
            Доход
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Сумма (сум)</label>
          <input className="form-input" type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "18px", fontWeight: 700 }} />
        </div>

        <div className="form-group">
          <label className="form-label">Категория</label>
          <div className="cat-grid">
            {cats.map(c => (
              <div key={c.id} className={`cat-option ${catId === c.id ? "selected" : ""}`} onClick={() => setCatId(c.id)}>
                <span className="cat-option-icon">{c.icon}</span>
                <span>{c.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Описание</label>
          <input className="form-input" placeholder="Комментарий..." value={desc} onChange={e => setDesc(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Дата</label>
            <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Счёт</label>
            <select className="form-input" value={account} onChange={e => setAccount(e.target.value)}>
              {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>

        <button className="btn-primary" onClick={handleSubmit}>Добавить</button>
        <button className="btn-secondary" onClick={onClose}>Отмена</button>
      </div>
    </div>
  );
}

// ═══════ DASHBOARD PAGE ═══════
function DashboardPage({ transactions }) {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const monthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });

  const prevMonthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    const pm = thisMonth === 0 ? 11 : thisMonth - 1;
    const py = thisMonth === 0 ? thisYear - 1 : thisYear;
    return d.getMonth() === pm && d.getFullYear() === py;
  });

  const income = monthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = monthTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const prevIncome = prevMonthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const prevExpense = prevMonthTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const incomeChange = prevIncome ? Math.round((income - prevIncome) / prevIncome * 100) : 0;
  const expenseChange = prevExpense ? Math.round((expense - prevExpense) / prevExpense * 100) : 0;

  // Категории расходов для pie chart
  const catData = {};
  monthTxns.filter(t => t.type === "expense").forEach(t => {
    const key = t.category.name;
    if (!catData[key]) catData[key] = { name: key, value: 0, color: t.category.color, icon: t.category.icon };
    catData[key].value += t.amount;
  });
  const pieData = Object.values(catData).sort((a, b) => b.value - a.value);

  // Линейный график — последние 30 дней
  const dailyData = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split("T")[0];
    const dayTxns = transactions.filter(t => t.date === ds);
    const dayInc = dayTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const dayExp = dayTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    dailyData.push({
      date: d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
      Доходы: dayInc,
      Расходы: dayExp,
    });
  }

  const topTxns = monthTxns.filter(t => t.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Дашборд</div>
          <div className="page-subtitle">{FAMILY.name} · {getMonthName(now.toISOString())}</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">💰 Баланс</div>
          <div className="stat-value" style={{ color: balance >= 0 ? "var(--green)" : "var(--red)" }}>
            {formatMoney(balance)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">📥 Доходы</div>
          <div className="stat-value" style={{ color: "var(--green)" }}>{formatMoney(income)}</div>
          <div className={`stat-change ${incomeChange >= 0 ? "stat-up" : "stat-down"}`}>
            {incomeChange >= 0 ? "↑" : "↓"} {Math.abs(incomeChange)}% к пред. месяцу
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">📤 Расходы</div>
          <div className="stat-value" style={{ color: "var(--red)" }}>{formatMoney(expense)}</div>
          <div className={`stat-change ${expenseChange <= 0 ? "stat-up" : "stat-down"}`}>
            {expenseChange >= 0 ? "↑" : "↓"} {Math.abs(expenseChange)}% к пред. месяцу
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">📊 Транзакций</div>
          <div className="stat-value">{monthTxns.length}</div>
          <div className="stat-change" style={{ color: "var(--text-muted)" }}>за текущий месяц</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title">Доходы и расходы за 30 дней</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dailyData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
              <XAxis dataKey="date" tick={{ fill: "#5a5a72", fontSize: 10 }} interval={4} />
              <YAxis tick={{ fill: "#5a5a72", fontSize: 10 }} tickFormatter={v => (v / 1e6).toFixed(1) + "M"} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Доходы" fill="#34d399" radius={[3, 3, 0, 0]} maxBarSize={12} />
              <Bar dataKey="Расходы" fill="#f87171" radius={[3, 3, 0, 0]} maxBarSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Расходы по категориям</div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={75} paddingAngle={2}>
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend" style={{ flex: 1 }}>
              {pieData.slice(0, 6).map((d, i) => (
                <div key={i} className="pie-legend-item">
                  <div className="pie-legend-dot" style={{ background: d.color }} />
                  <span>{d.icon} {d.name}</span>
                  <span className="pie-legend-val">{formatMoney(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-title">Топ-5 расходов за месяц</div>
        {topTxns.map(t => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: 20 }}>{t.category.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{t.description}</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{t.category.name} · {formatDate(t.date)}</div>
            </div>
            <div className="txn-amount expense">{formatMoney(t.amount)}</div>
          </div>
        ))}
      </div>
    </>
  );
}

// ═══════ TRANSACTIONS PAGE ═══════
function TransactionsPage({ transactions }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const filtered = useMemo(() => {
    let f = transactions;
    if (filter === "income") f = f.filter(t => t.type === "income");
    if (filter === "expense") f = f.filter(t => t.type === "expense");
    if (search) {
      const s = search.toLowerCase();
      f = f.filter(t => t.description.toLowerCase().includes(s) || t.category.name.toLowerCase().includes(s));
    }
    return f;
  }, [transactions, filter, search]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Транзакции</div>
          <div className="page-subtitle">{filtered.length} записей</div>
        </div>
      </div>

      <div className="search-box">
        <span>🔍</span>
        <input placeholder="Поиск по описанию или категории..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="txn-header">
        <div className="txn-filters">
          {[["all", "Все"], ["expense", "Расходы"], ["income", "Доходы"]].map(([k, v]) => (
            <button key={k} className={`filter-btn ${filter === k ? "active" : ""}`} onClick={() => { setFilter(k); setPage(1); }}>{v}</button>
          ))}
        </div>
      </div>

      <div className="txn-list">
        {paginated.length === 0 && <div className="empty-state">Транзакции не найдены</div>}
        {paginated.map(t => (
          <div key={t.id} className="txn-row">
            <div className="txn-cat-icon" style={{ background: t.category.color + "20" }}>
              {t.category.icon}
            </div>
            <div>
              <div className="txn-desc">{t.description}</div>
              <div className="txn-cat-name">{t.category.name}</div>
            </div>
            <div className={`txn-amount ${t.type}`}>
              {t.type === "income" ? "+" : "−"}{formatMoney(t.amount)}
            </div>
            <div className="txn-date">{formatDate(t.date)}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span className="txn-user-small" style={{ background: t.user.color }}>{t.user.avatar}</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.user.name}</span>
            </div>
            <div className="txn-account">{t.account.icon} {t.account.name}</div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${page === p ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          {totalPages > 5 && <span style={{ color: "var(--text-muted)", fontSize: 12 }}>...</span>}
          <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>→</button>
        </div>
      )}
    </>
  );
}

// ═══════ BUDGETS PAGE ═══════
function BudgetsPage({ transactions }) {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const daysInMonth = new Date(thisYear, thisMonth + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();

  const monthExpenses = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Бюджеты</div>
          <div className="page-subtitle">{getMonthName(now.toISOString())} · осталось {daysLeft} дн.</div>
        </div>
      </div>

      <div className="budget-grid">
        {BUDGETS.map(b => {
          const spent = monthExpenses.filter(t => t.category.id === b.categoryId).reduce((s, t) => s + t.amount, 0);
          const pct = Math.min(Math.round(spent / b.limit * 100), 100);
          const cat = CATEGORIES.expense.find(c => c.id === b.categoryId);
          const barColor = pct > 90 ? "var(--red)" : pct > 70 ? "var(--yellow)" : "var(--green)";
          return (
            <div key={b.categoryId} className="budget-card">
              <div className="budget-top">
                <div className="budget-cat">
                  <span>{cat?.icon}</span>
                  <span>{b.name}</span>
                </div>
                <div className="budget-pct" style={{ color: barColor }}>{pct}%</div>
              </div>
              <div className="budget-bar-bg">
                <div className="budget-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
              </div>
              <div className="budget-info">
                <span>{formatMoney(spent)}</span>
                <span>из {formatMoney(b.limit)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ═══════ ANALYTICS PAGE ═══════
function AnalyticsPage({ transactions }) {
  // Месячные данные за последние 3 месяца
  const monthlyData = [];
  const now = new Date();
  for (let i = 2; i >= 0; i--) {
    const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const txns = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear();
    });
    monthlyData.push({
      month: m.toLocaleDateString("ru-RU", { month: "short", year: "2-digit" }),
      Доходы: txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
      Расходы: txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    });
  }

  // Расходы по пользователям
  const userExpenses = USERS.map(u => {
    const total = transactions.filter(t => t.type === "expense" && t.user.id === u.id).reduce((s, t) => s + t.amount, 0);
    return { name: u.name, value: total, color: u.color };
  });

  // Средний расход по дням недели
  const dowData = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((name, i) => {
    const dayTxns = transactions.filter(t => {
      let d = new Date(t.date).getDay();
      d = d === 0 ? 6 : d - 1; // Monday = 0
      return t.type === "expense" && d === i;
    });
    return { name, Расходы: dayTxns.reduce((s, t) => s + t.amount, 0) / Math.max(1, Math.ceil(90 / 7)) };
  });

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Аналитика</div>
          <div className="page-subtitle">Тренды и сравнения</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title">Доходы vs Расходы по месяцам</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
              <XAxis dataKey="month" tick={{ fill: "#5a5a72", fontSize: 11 }} />
              <YAxis tick={{ fill: "#5a5a72", fontSize: 10 }} tickFormatter={v => (v / 1e6).toFixed(0) + "M"} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#8888a0" }} />
              <Bar dataKey="Доходы" fill="#34d399" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Расходы" fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Расходы по участникам</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={userExpenses} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {userExpenses.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card" style={{ marginBottom: 28 }}>
        <div className="chart-title">Средний расход по дням недели</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={dowData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis dataKey="name" tick={{ fill: "#5a5a72", fontSize: 11 }} />
            <YAxis tick={{ fill: "#5a5a72", fontSize: 10 }} tickFormatter={v => (v / 1e6).toFixed(1) + "M"} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Расходы" fill="#7c5cfc" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

// ═══════ FAMILY SETTINGS PAGE ═══════
function FamilyPage() {
  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Семья</div>
          <div className="page-subtitle">Управление участниками и настройки</div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-title">Участники семьи</div>
        {USERS.map(u => (
          <div key={u.id} className="member-row">
            <span className="txn-user-small" style={{ background: u.color }}>{u.avatar}</span>
            <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{u.name}</span>
            <span className="user-role">{u.role === "admin" ? "Админ" : u.role === "editor" ? "Редактор" : "Наблюдатель"}</span>
          </div>
        ))}
      </div>

      <div className="settings-section">
        <div className="settings-title">Ссылка-приглашение</div>
        <div className="invite-code">https://family-budget.app/invite/f1a2b3c4d5e6</div>
        <button className="btn-secondary" style={{ width: "auto", padding: "8px 20px", marginTop: 12 }}>Скопировать ссылку</button>
      </div>

      <div className="settings-section">
        <div className="settings-title">Настройки семьи</div>
        <div style={{ display: "grid", gap: 14 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Название семьи</label>
            <input className="form-input" defaultValue={FAMILY.name} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Основная валюта</label>
            <select className="form-input" defaultValue="UZS">
              <option>UZS</option>
              <option>USD</option>
              <option>EUR</option>
              <option>RUB</option>
            </select>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-title">Счета</div>
        {ACCOUNTS.map(a => (
          <div key={a.id} className="member-row">
            <span style={{ fontSize: 18 }}>{a.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{a.name}</span>
            <span className="user-role">{a.type}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ═══════ MAIN APP ═══════
export default function App() {
  const [transactions, setTransactions] = useState(() => generateTransactions());
  const [page, setPage] = useState("dashboard");
  const [showModal, setShowModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleAddTransaction = useCallback((txn) => {
    setTransactions(prev => [txn, ...prev]);
  }, []);

  const navItems = [
    { id: "dashboard", icon: "📊", label: "Дашборд" },
    { id: "transactions", icon: "💸", label: "Транзакции" },
    { id: "budgets", icon: "🎯", label: "Бюджеты" },
    { id: "analytics", icon: "📈", label: "Аналитика" },
    { id: "family", icon: "👨‍👩‍👦", label: "Семья" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">💰</div>
            <div>
              <h1>Family Budget</h1>
              <span>Учёт расходов</span>
            </div>
          </div>

          <div className="nav-section">
            <div className="nav-label">Меню</div>
            {navItems.map(n => (
              <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => { setPage(n.id); setSidebarOpen(false); }}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </div>

          <div className="sidebar-users">
            <div className="nav-label">Участники</div>
            {USERS.map(u => (
              <div key={u.id} className="user-chip">
                <span className="user-avatar" style={{ background: u.color }}>{u.avatar}</span>
                <span>{u.name}</span>
                <span className="user-role">{u.role === "admin" ? "👑" : u.role === "editor" ? "✏️" : "👁️"}</span>
              </div>
            ))}
          </div>
        </aside>

        <main className="main">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          </div>

          {page === "dashboard" && <DashboardPage transactions={transactions} />}
          {page === "transactions" && <TransactionsPage transactions={transactions} />}
          {page === "budgets" && <BudgetsPage transactions={transactions} />}
          {page === "analytics" && <AnalyticsPage transactions={transactions} />}
          {page === "family" && <FamilyPage />}
        </main>

        <button className="add-fab" onClick={() => setShowModal(true)} title="Добавить транзакцию">+</button>

        {showModal && <AddTransactionModal onClose={() => setShowModal(false)} onAdd={handleAddTransaction} />}
      </div>
    </>
  );
}
