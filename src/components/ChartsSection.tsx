import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ALL_CATEGORIES, ALL_PRIORITIES, ALL_SENTIMENTS, ALL_TEAMS, PRIORITY_LABELS } from '../types/ticket';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const BASE_GRID_COLOR = 'rgba(30, 46, 74, 0.7)';
const TICK_LABEL_COLOR = '#94A3B8';

export function CategoryBarChart({ byCategory }: { byCategory: Record<string, number> }) {
  const labels = ALL_CATEGORIES;
  const values = labels.map((cat) => byCategory[cat] ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Tickets',
        data: values,
        backgroundColor: '#2563EB',
        hoverBackgroundColor: '#3B82F6',
        borderRadius: 6,
        barThickness: 32,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0A1324',
        borderColor: '#25385A',
        borderWidth: 1,
        titleColor: '#F8FAFC',
        bodyColor: '#CBD5E1',
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: TICK_LABEL_COLOR, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: BASE_GRID_COLOR },
        ticks: {
          color: TICK_LABEL_COLOR,
          precision: 0,
          font: { size: 11 },
        },
      },
    },
  };

  return (
    <div className="h-72 w-full">
      <Bar data={data} options={options} />
    </div>
  );
}

export function PriorityDoughnutChart({ byPriority }: { byPriority: Record<string, number> }) {
  const labels = ALL_PRIORITIES.map((p) => PRIORITY_LABELS[p]);
  const values = ALL_PRIORITIES.map((p) => byPriority[p] ?? 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: ['#EF4444', '#F59E0B', '#3B82F6', '#64748B'],
        borderColor: '#0F1A2E',
        borderWidth: 3,
        hoverOffset: 4,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#CBD5E1',
          boxWidth: 12,
          padding: 16,
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#0A1324',
        borderColor: '#25385A',
        borderWidth: 1,
        titleColor: '#F8FAFC',
        bodyColor: '#CBD5E1',
        padding: 10,
      },
    },
  };

  return (
    <div className="h-72 w-full">
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function SentimentDoughnutChart({ bySentiment }: { bySentiment: Record<string, number> }) {
  const labels = ALL_SENTIMENTS;
  const values = labels.map((s) => bySentiment[s] ?? 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: ['#10B981', '#64748B', '#F43F5E'],
        borderColor: '#0F1A2E',
        borderWidth: 3,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#CBD5E1',
          boxWidth: 12,
          padding: 16,
          font: { size: 12 },
        },
      },
    },
  };

  return (
    <div className="h-72 w-full">
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function TeamBarChart({ byTeam }: { byTeam: Record<string, number> }) {
  const labels = ALL_TEAMS;
  const values = labels.map((t) => byTeam[t] ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Assigned Tickets',
        data: values,
        backgroundColor: '#38BDF8',
        hoverBackgroundColor: '#60A5FA',
        borderRadius: 6,
        barThickness: 22,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: BASE_GRID_COLOR },
        ticks: { color: TICK_LABEL_COLOR, precision: 0, font: { size: 11 } },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#CBD5E1', font: { size: 11 } },
      },
    },
  };

  return (
    <div className="h-72 w-full">
      <Bar data={data} options={options} />
    </div>
  );
}
