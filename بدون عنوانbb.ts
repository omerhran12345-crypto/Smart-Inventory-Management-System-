// apps/web/lib/i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ar: {
    translation: {
      'app.title': 'SIMS - نظام الإدارة الذكي',
      'login.title': 'تسجيل الدخول',
      'login.email': 'البريد الإلكتروني',
      'login.password': 'كلمة المرور',
      'login.submit': 'دخول',
      'dashboard.title': 'لوحة المعلومات',
      'dashboard.salesToday': 'مبيعات اليوم',
      'dashboard.profitToday': 'ربح اليوم',
      'dashboard.invoiceCount': 'عدد الفواتير',
      'dashboard.lowStock': 'مخزون منخفض',
      'products.title': 'المنتجات',
      'invoices.title': 'الفواتير',
      'logout': 'تسجيل الخروج',
      'language': 'اللغة',
      'theme.light': 'فاتح',
      'theme.dark': 'داكن',
    },
  },
  en: {
    translation: {
      'app.title': 'SIMS - Smart Integrated Management System',
      'login.title': 'Login',
      'login.email': 'Email',
      'login.password': 'Password',
      'login.submit': 'Login',
      'dashboard.title': 'Dashboard',
      'dashboard.salesToday': 'Today Sales',
      'dashboard.profitToday': 'Today Profit',
      'dashboard.invoiceCount': 'Invoice Count',
      'dashboard.lowStock': 'Low Stock',
      'products.title': 'Products',
      'invoices.title': 'Invoices',
      'logout': 'Logout',
      'language': 'Language',
      'theme.light': 'Light',
      'theme.dark': 'Dark',
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'ar', // اللغة الافتراضية
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;