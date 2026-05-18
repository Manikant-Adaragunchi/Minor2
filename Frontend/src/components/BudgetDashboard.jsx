import { useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const BudgetDashboard = ({ tripSummary, itinerary }) => {
  const dashRef = useRef(null);
  const { costBreakdown, totalCost, costPerPerson, totalDays, destination, source } = tripSummary;

  // ── Pie chart data ──────────────────────────────────────────────
  const pieData = {
    labels: ['Stay', 'Transport', 'Food', 'Activities'],
    datasets: [{
      data: [
        costBreakdown?.stay || 0,
        costBreakdown?.transport || 0,
        costBreakdown?.food || 0,
        costBreakdown?.activities || 0,
      ],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'],
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 2,
    }],
  };

  // ── Bar chart: day-wise cost ────────────────────────────────────
  const dayLabels = itinerary?.map((d) => `Day ${d.day}`) || [];
  const dayCosts = itinerary?.map((d) =>
    (d.activities || []).reduce((sum, a) => sum + (a.cost || 0), 0)
  ) || [];

  const barData = {
    labels: dayLabels,
    datasets: [{
      label: 'Daily Expense (₹)',
      data: dayCosts,
      backgroundColor: 'rgba(59,130,246,0.6)',
      borderColor: '#3b82f6',
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#94a3b8', callback: (v) => `₹${v}` }, grid: { color: 'rgba(255,255,255,0.05)' } },
    },
  };

  // ── Insights ───────────────────────────────────────────────────
  const breakdown = costBreakdown || {};
  const categories = [
    { label: 'Stay', value: breakdown.stay || 0 },
    { label: 'Transport', value: breakdown.transport || 0 },
    { label: 'Food', value: breakdown.food || 0 },
    { label: 'Activities', value: breakdown.activities || 0 },
  ];
  const highest = categories.reduce((a, b) => (a.value > b.value ? a : b));

  const cheapestDay = dayCosts.length
    ? dayLabels[dayCosts.indexOf(Math.min(...dayCosts))]
    : 'N/A';
  const avgPerDay = totalDays ? Math.round((totalCost || 0) / totalDays) : 0;

  // ── PDF Export ─────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!dashRef.current) return;
    const canvas = await html2canvas(dashRef.current, { scale: 2, backgroundColor: '#0f2027' });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Trip-${destination}-Budget.pdf`);
  };

  return (
    <div ref={dashRef} className="glass-container" style={{ marginTop: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ margin: 0 }}>📊 Budget Dashboard</h3>
        <button
          onClick={handleDownloadPDF}
          className="glass-button"
          style={{ margin: 0, padding: '0.5rem 1.25rem', width: 'auto', background: 'rgba(59,130,246,0.2)', border: '1px solid #3b82f6' }}
        >
          ⬇️ Download Trip PDF
        </button>
      </div>

      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Cost', value: fmt(totalCost), color: '#3b82f6' },
          { label: 'Per Person', value: fmt(costPerPerson), color: '#10b981' },
          { label: 'Avg / Day', value: fmt(avgPerDay), color: '#f59e0b' },
          { label: 'Days', value: totalDays, color: '#8b5cf6' },
        ].map((item) => (
          <div key={item.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '1rem', textAlign: 'center', border: `1px solid ${item.color}33` }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginTop: '0.25rem' }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <h4 style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.85rem', textTransform: 'uppercase' }}>Cost Distribution</h4>
          <Doughnut data={pieData} options={{ plugins: { legend: { labels: { color: '#94a3b8' } } } }} />
        </div>
        <div>
          <h4 style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.85rem', textTransform: 'uppercase' }}>Day-wise Expenses</h4>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      {/* Breakdown pills */}
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {categories.map((c) => (
          <div key={c.label} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '0.75rem 1.25rem', textAlign: 'center', minWidth: '120px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{fmt(c.value)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Insights */}
      <div style={{ marginTop: '2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '1.25rem', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>💡 Insights</h4>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>🔴 Highest Expense: </span>
            <strong>{highest.label} ({fmt(highest.value)})</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>🟢 Cheapest Day: </span>
            <strong>{cheapestDay}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>📈 Avg Cost/Day: </span>
            <strong>{fmt(avgPerDay)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetDashboard;
