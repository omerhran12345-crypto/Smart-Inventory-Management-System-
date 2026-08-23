// apps/web/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';

export default function DashboardPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [kpis, setKpis] = useState({ salesToday: 0, profitToday: 0, invoiceCount: 0, lowStockItems: 0 });
  const [salesChart, setSalesChart] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [salesByBranch, setSalesByBranch] = useState([]);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }
    const fetchData = async () => {
      try {
        const [kpiRes, chartRes, topRes, branchRes] = await Promise.all([
          api.get('/dashboard/kpis'),
          api.get('/dashboard/sales-chart'),
          api.get('/dashboard/top-products'),
          api.get('/dashboard/sales-by-branch'),
        ]);
        setKpis(kpiRes.data);
        setSalesChart(chartRes.data);
        setTopProducts(topRes.data);
        setSalesByBranch(branchRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      }
    };
    fetchData();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="container mx-auto p-4">
        <h1 className="mb-6 text-2xl font-bold text-gray-800 dark:text-white">{t('dashboard.title')}</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard title={t('dashboard.salesToday')} value={kpis.salesToday} color="green" />
          <KpiCard title={t('dashboard.profitToday')} value={kpis.profitToday} color="blue" />
          <KpiCard title={t('dashboard.invoiceCount')} value={kpis.invoiceCount} color="yellow" />
          <KpiCard title={t('dashboard.lowStock')} value={kpis.lowStockItems} color="red" />
        </div>
        {/* هنا يمكن إضافة الرسوم البيانية باستخدام recharts */}
        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">مبيعات آخر 30 يوم</h2>
            {/* <ResponsiveContainer><LineChart data={salesChart}>...</LineChart></ResponsiveContainer> */}
          </div>
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">أفضل 10 منتجات</h2>
            {/* <ResponsiveContainer><BarChart data={topProducts}>...</BarChart></ResponsiveContainer> */}
          </div>
        </div>
      </main>
    </div>
  );
}

function KpiCard({ title, value, color }: { title: string; value: number; color: string }) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };
  return (
    <div className={`rounded-lg p-4 shadow ${colorClasses[color]}`}>
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-2 text-2xl font-bold">{value.toLocaleString()}</div>
    </div>
  );
}