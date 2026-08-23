      // لكن الأفضل<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SIMS v2.0 - نظام إدارة المخزون الذكي</title>
    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <style>
        /* ===== Reset & Variables ===== */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
        }
        :root {
            --bg-main: #f8fafc;
            --bg-sidebar: #ffffff;
            --bg-card: #ffffff;
            --bg-input: #f1f5f9;
            --text-primary: #0f172a;
            --text-secondary: #475569;
            --border-color: #e2e8f0;
            --shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            --radius: 16px;
            --transition: 0.3s ease;
            --accent: #2563eb;
            --accent-hover: #1d4ed8;
            --danger: #ef4444;
            --success: #22c55e;
            --warning: #eab308;
        }
        [data-theme="dark"] {
            --bg-main: #0f172a;
            --bg-sidebar: #1e293b;
            --bg-card: #1e293b;
            --bg-input: #334155;
            --text-primary: #f1f5f9;
            --text-secondary: #94a3b8;
            --border-color: #334155;
            --shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }
        body {
            background: var(--bg-main);
            color: var(--text-primary);
            transition: background var(--transition), color var(--transition);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            margin: 0;
            padding: 20px;
        }
        /* ===== حاوية التطبيق ===== */
        #app {
            width: 100%;
            max-width: 1400px;
            background: var(--bg-main);
            border-radius: var(--radius);
            box-shadow: var(--shadow);
            display: none; /* يظهر بعد تسجيل الدخول */
            flex-direction: row;
            min-height: 90vh;
            overflow: hidden;
            transition: background var(--transition);
        }
        /* ===== صفحة تسجيل الدخول ===== */
        #loginPage {
            width: 100%;
            max-width: 420px;
            background: var(--bg-card);
            padding: 40px 32px;
            border-radius: var(--radius);
            box-shadow: var(--shadow);
            border: 1px solid var(--border-color);
            transition: background var(--transition), border var(--transition);
        }
        #loginPage h1 {
            font-size: 28px;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        #loginPage h1 i {
            color: var(--accent);
        }
        #loginPage p {
            color: var(--text-secondary);
            margin-bottom: 28px;
        }
        #loginPage .form-group {
            margin-bottom: 20px;
        }
        #loginPage label {
            display: block;
            font-weight: 500;
            margin-bottom: 6px;
            font-size: 14px;
        }
        #loginPage input {
            width: 100%;
            padding: 12px 16px;
            border-radius: 12px;
            border: 1px solid var(--border-color);
            background: var(--bg-input);
            color: var(--text-primary);
            font-size: 16px;
            outline: none;
            transition: border var(--transition);
        }
        #loginPage input:focus {
            border-color: var(--accent);
        }
        #loginPage button {
            width: 100%;
            padding: 14px;
            border: none;
            border-radius: 12px;
            background: var(--accent);
            color: #fff;
            font-size: 18px;
            font-weight: 600;
            cursor: pointer;
            transition: background var(--transition);
            margin-top: 8px;
        }
        #loginPage button:hover {
            background: var(--accent-hover);
        }
        #loginError {
            color: var(--danger);
            font-size: 14px;
            margin-top: 12px;
            display: none;
        }
        /* ===== Sidebar ===== */
        .sidebar {
            width: 260px;
            background: var(--bg-sidebar);
            border-left: 1px solid var(--border-color);
            padding: 24px 16px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            transition: background var(--transition), border var(--transition);
            flex-shrink: 0;
        }
        .sidebar .logo {
            font-size: 24px;
            font-weight: 700;
            color: var(--accent);
            margin-bottom: 24px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .sidebar .logo i {
            font-size: 28px;
        }
        .sidebar a {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            border-radius: 12px;
            color: var(--text-secondary);
            text-decoration: none;
            transition: background var(--transition), color var(--transition);
            font-weight: 500;
        }
        .sidebar a:hover,
        .sidebar a.active {
            background: var(--accent);
            color: #fff;
        }
        .sidebar a i {
            width: 20px;
            text-align: center;
        }
        .sidebar .bottom {
            margin-top: auto;
            border-top: 1px solid var(--border-color);
            padding-top: 16px;
        }
        /* ===== Main Content ===== */
        .main {
            flex: 1;
            padding: 24px 32px;
            overflow-y: auto;
            max-height: 90vh;
        }
        /* ===== Header ===== */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 32px;
            flex-wrap: wrap;
            gap: 12px;
        }
        .header .page-title {
            font-size: 28px;
            font-weight: 700;
        }
        .header .actions {
            display: flex;
            align-items: center;
            gap: 16px;
        }
        .header .actions button {
            background: transparent;
            border: none;
            color: var(--text-secondary);
            font-size: 20px;
            cursor: pointer;
            padding: 8px;
            border-radius: 50%;
            transition: background var(--transition);
        }
        .header .actions button:hover {
            background: var(--border-color);
        }
        .header .actions .lang-toggle {
            font-size: 16px;
            font-weight: 600;
            padding: 6px 14px;
            border-radius: 30px;
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            color: var(--text-primary);
            cursor: pointer;
            transition: all var(--transition);
        }
        .header .actions .lang-toggle:hover {
            background: var(--accent);
            color: #fff;
        }
        /* ===== KPI Cards ===== */
        .kpi-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 32px;
        }
        .kpi-card {
            background: var(--bg-card);
            padding: 20px 24px;
            border-radius: var(--radius);
            box-shadow: var(--shadow);
            border: 1px solid var(--border-color);
            transition: background var(--transition), border var(--transition), transform 0.2s;
        }
        .kpi-card:hover {
            transform: translateY(-4px);
        }
        .kpi-card .label {
            font-size: 14px;
            color: var(--text-secondary);
            margin-bottom: 6px;
        }
        .kpi-card .value {
            font-size: 28px;
            font-weight: 700;
        }
        .kpi-card .change {
            font-size: 13px;
            margin-top: 6px;
            display: inline-block;
            padding: 2px 10px;
            border-radius: 30px;
            background: #dcfce7;
            color: #166534;
        }
        .kpi-card .change.danger {
            background: #fee2e2;
            color: #991b1b;
        }
        .kpi-card .change.warning {
            background: #fef9c3;
            color: #854d0e;
        }
        /* ===== Charts ===== */
        .charts-row {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 24px;
            margin-bottom: 32px;
        }
        .chart-box {
            background: var(--bg-card);
            padding: 20px;
            border-radius: var(--radius);
            box-shadow: var(--shadow);
            border: 1px solid var(--border-color);
        }
        .chart-box h3 {
            margin-bottom: 16px;
            font-size: 18px;
        }
        .chart-box canvas {
            max-height: 240px;
            width: 100% !important;
        }
        /* ===== Citizen Portal ===== */
        .citizen-section {
            background: var(--bg-card);
            padding: 24px;
            border-radius: var(--radius);
            border: 1px solid var(--border-color);
            margin-top: 20px;
        }
        .citizen-section .search-box {
            display: flex;
            gap: 12px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }
        .citizen-section .search-box input {
            flex: 1;
            padding: 12px 18px;
            border-radius: 30px;
            border: 1px solid var(--border-color);
            background: var(--bg-input);
            color: var(--text-primary);
            font-size: 16px;
            outline: none;
            transition: border var(--transition);
        }
        .citizen-section .search-box input:focus {
            border-color: var(--accent);
        }
        .citizen-section .search-box button {
            padding: 12px 28px;
            border-radius: 30px;
            border: none;
            background: var(--accent);
            color: #fff;
            font-weight: 600;
            cursor: pointer;
            transition: background var(--transition);
        }
        .citizen-section .search-box button:hover {
            background: var(--accent-hover);
        }
        .product-result {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 16px;
        }
        .product-item {
            background: var(--bg-main);
            padding: 16px;
            border-radius: 12px;
            border: 1px solid var(--border-color);
        }
        .product-item h4 {
            font-size: 16px;
            margin-bottom: 4px;
        }
        .product-item .price {
            font-weight: 700;
            color: var(--accent);
        }
        .product-item .location {
            font-size: 13px;
            color: var(--text-secondary);
        }
        /* ===== Responsive ===== */
        @media (max-width: 900px) {
            #app { flex-direction: column; }
            .sidebar { width: 100%; border-left: none; border-bottom: 1px solid var(--border-color); flex-direction: row; flex-wrap: wrap; height: auto; padding: 12px 16px; }
            .sidebar .logo { margin-bottom: 0; }
            .sidebar a { padding: 8px 12px; font-size: 14px; }
            .sidebar .bottom { border-top: none; padding-top: 0; margin-top: 0; }
            .main { padding: 16px; max-height: none; }
            .charts-row { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
            .header .page-title { font-size: 20px; }
            .kpi-grid { grid-template-columns: 1fr; }
            #loginPage { padding: 24px 16px; }
        }
        /* ===== RTL/LTR ===== */
        [dir="ltr"] .sidebar { border-left: none; border-right: 1px solid var(--border-color); }
        [dir="ltr"] .header .actions { flex-direction: row; }
        /* ===== تسجيل الدخول - إخفاء/إظهار ===== */
        .hidden { display: none !important; }
        .flex-center { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    </style>
</head>
<body>
    <!-- ===== صفحة تسجيل الدخول ===== -->
    <div id="loginPage" class="flex-center">
        <div style="width:100%;">
            <h1><i class="fas fa-cubes"></i> SIMS</h1>
            <p data-i18n="loginSub">تسجيل الدخول إلى نظام إدارة المخزون الذكي</p>
            <div class="form-group">
                <label data-i18n="email">البريد الإلكتروني</label>
                <input type="email" id="loginEmail" placeholder="admin@sims.com" value="admin@sims.com">
            </div>
            <div class="form-group">
                <label data-i18n="password">كلمة المرور</label>
                <input type="password" id="loginPassword" placeholder="••••••••" value="123456">
            </div>
            <button id="loginBtn" data-i18n="login">تسجيل الدخول</button>
            <div id="loginError">بيانات الدخول غير صحيحة</div>
        </div>
    </div>

    <!-- ===== التطبيق الرئيسي (يظهر بعد تسجيل الدخول) ===== -->
    <div id="app">
        <!-- Sidebar -->
        <nav class="sidebar" id="sidebar">
            <div class="logo"><i class="fas fa-cubes"></i> SIMS</div>
            <a href="#" class="active"><i class="fas fa-chart-pie"></i> <span data-i18n="dashboard">لوحة التحكم</span></a>
            <a href="#"><i class="fas fa-boxes"></i> <span data-i18n="inventory">المخزون</span></a>
            <a href="#"><i class="fas fa-receipt"></i> <span data-i18n="invoices">الفواتير</span></a>
            <a href="#"><i class="fas fa-users"></i> <span data-i18n="customers">العملاء</span></a>
            <a href="#"><i class="fas fa-robot"></i> <span data-i18n="ai">الذكاء الاصطناعي</span></a>
            <a href="#"><i class="fas fa-search"></i> <span data-i18n="citizen">البوابة العامة</span></a>
            <div class="bottom">
                <a href="#"><i class="fas fa-cog"></i> <span data-i18n="settings">الإعدادات</span></a>
                <a href="#" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> <span data-i18n="logout">تسجيل الخروج</span></a>
            </div>
        </nav>

        <!-- Main -->
        <div class="main">
            <!-- Header -->
            <header class="header">
                <h1 class="page-title" data-i18n="dashboard">لوحة التحكم</h1>
                <div class="actions">
                    <button class="dark-toggle" id="darkToggle" aria-label="تبديل الوضع المظلم">
                        <i class="fas fa-moon"></i>
                    </button>
                    <button class="lang-toggle" id="langToggle">EN</button>
                    <button><i class="fas fa-bell"></i></button>
                    <button><i class="fas fa-user-circle"></i></button>
                </div>
            </header>

            <!-- KPI -->
            <section class="kpi-grid">
                <div class="kpi-card">
                    <div class="label" data-i18n="todaySales">المبيعات اليوم</div>
                    <div class="value" id="todaySales">1,250,000 SDG</div>
                    <span class="change"><i class="fas fa-arrow-up"></i> +12%</span>
                </div>
                <div class="kpi-card">
                    <div class="label" data-i18n="profit">الربح</div>
                    <div class="value" id="profit">340,000 SDG</div>
                    <span class="change"><i class="fas fa-arrow-up"></i> +8%</span>
                </div>
                <div class="kpi-card">
                    <div class="label" data-i18n="invoicesCount">عدد الفواتير</div>
                    <div class="value" id="invoicesCount">42</div>
                    <span class="change"><i class="fas fa-arrow-up"></i> +5%</span>
                </div>
                <div class="kpi-card">
                    <div class="label" data-i18n="lowStock">أقل مخزون</div>
                    <div class="value" id="lowStock">7</div>
                    <span class="change danger"><i class="fas fa-exclamation-triangle"></i> تنبيه</span>
                </div>
            </section>

            <!-- Charts -->
            <section class="charts-row">
                <div class="chart-box">
                    <h3 data-i18n="sales30Days">المبيعات آخر 30 يوم</h3>
                    <canvas id="salesChart"></canvas>
                </div>
                <div class="chart-box">
                    <h3 data-i18n="topProducts">أفضل 10 منتجات</h3>
                    <canvas id="topProductsChart"></canvas>
                </div>
            </section>

            <!-- Citizen Portal -->
            <section class="citizen-section">
                <h3 style="margin-bottom:12px;" data-i18n="citizenSearch">🔍 بوابة المواطن - ابحث عن منتج</h3>
                <div class="search-box">
                    <input type="text" id="citizenSearchInput" placeholder="مثال: دواء بندول في الخرطوم" data-i18n="searchPlaceholder">
                    <button id="citizenSearchBtn" data-i18n="search">بحث</button>
                </div>
                <div class="product-result" id="productResult">
                    <!-- سيتم ملؤها بواسطة JS -->
                </div>
            </section>
        </div>
    </div>

    <script>
        // ===== الترجمة (i18n) =====
        const translations = {
            ar: {
                loginSub: 'تسجيل الدخول إلى نظام إدارة المخزون الذكي',
                email: 'البريد الإلكتروني',
                password: 'كلمة المرور',
                login: 'تسجيل الدخول',
                dashboard: 'لوحة التحكم',
                inventory: 'المخزون',
                invoices: 'الفواتير',
                customers: 'العملاء',
                ai: 'الذكاء الاصطناعي',
                citizen: 'البوابة العامة',
                settings: 'الإعدادات',
                logout: 'تسجيل الخروج',
                todaySales: 'المبيعات اليوم',
                profit: 'الربح',
                invoicesCount: 'عدد الفواتير',
                lowStock: 'أقل مخزون',
                sales30Days: 'المبيعات آخر 30 يوم',
                topProducts: 'أفضل 10 منتجات',
                citizenSearch: '🔍 بوابة المواطن - ابحث عن منتج',
                searchPlaceholder: 'مثال: دواء بندول في الخرطوم',
                search: 'بحث'
            },
            en: {
                loginSub: 'Login to Smart Inventory Management System',
                email: 'Email',
                password: 'Password',
                login: 'Login',
                dashboard: 'Dashboard',
                inventory: 'Inventory',
                invoices: 'Invoices',
                customers: 'Customers',
                ai: 'AI Assistant',
                citizen: 'Public Portal',
                settings: 'Settings',
                logout: 'Logout',
                todaySales: "Today's Sales",
                profit: 'Profit',
                invoicesCount: 'Invoices Count',
                lowStock: 'Low Stock',
                sales30Days: 'Sales Last 30 Days',
                topProducts: 'Top 10 Products',
                citizenSearch: '🔍 Citizen Portal - Search Product',
                searchPlaceholder: 'e.g. Panadol in Khartoum',
                search: 'Search'
            }
        };
        let currentLang = 'ar';

        function applyLanguage(lang) {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (translations[lang] && translations[lang][key]) {
                    el.textContent = translations[lang][key];
                }
            });
            if (lang === 'ar') {
                document.documentElement.dir = 'rtl';
                document.documentElement.lang = 'ar';
                document.getElementById('langToggle').textContent = 'EN';
            } else {
                document.documentElement.dir = 'ltr';
                document.documentElement.lang = 'en';
                document.getElementById('langToggle').textContent = 'ع';
            }
            currentLang = lang;
        }

        document.getElementById('langToggle').addEventListener('click', () => {
            const next = currentLang === 'ar' ? 'en' : 'ar';
            applyLanguage(next);
        });

        // ===== Dark Mode =====
        const darkToggle = document.getElementById('darkToggle');
        let darkMode = false;
        darkToggle.addEventListener('click', () => {
            darkMode = !darkMode;
            document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
            darkToggle.innerHTML = darkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });

        // ===== تسجيل الدخول (وهمي) =====
        const loginPage = document.getElementById('loginPage');
        const app = document.getElementById('app');
        const loginBtn = document.getElementById('loginBtn');
        const loginError = document.getElementById('loginError');

        loginBtn.addEventListener('click', () => {
            const email = document.getElementById('loginEmail').value.trim();
            const pass = document.getElementById('loginPassword').value.trim();
            // أي بريد وكلمة مرور غير فارغة تعتبر صحيحة (للعرض)
            if (email && pass) {
                loginPage.style.display = 'none';
                app.style.display = 'flex';
                loginError.style.display = 'none';
                // تهيئة الرسوم البيانية بعد ظهور التطبيق
                initCharts();
                // عرض نتائج البوابة الافتراضية
                renderDefaultProducts();
            } else {
                loginError.style.display = 'block';
            }
        });

        // زر تسجيل الخروج
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            app.style.display = 'none';
            loginPage.style.display = 'flex';
        });

        // ===== الرسوم البيانية =====
        let salesChartInstance, topChartInstance;

        function initCharts() {
            // تجنب إعادة إنشاء الرسم البياني إذا كان موجوداً
            if (salesChartInstance) {
                salesChartInstance.destroy();
                topChartInstance.destroy();
            }
            // 1. مبيعات 30 يوم
            const ctxSales = document.getElementById('salesChart').getContext('2d');
            salesChartInstance = new Chart(ctxSales, {
                type: 'line',
                data: {
                    labels: ['1', '5', '10', '15', '20', '25', '30'],
                    datasets: [{
                        label: currentLang === 'ar' ? 'المبيعات (SDG)' : 'Sales (SDG)',
                        data: [1200, 1800, 1500, 2200, 2800, 2500, 3100],
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                }
            });

            // 2. أفضل المنتجات (دونات)
            const ctxTop = document.getElementById('topProductsChart').getContext('2d');
            topChartInstance = new Chart(ctxTop, {
                type: 'doughnut',
                data: {
                    labels: ['بانادول', 'أوميغا 3', 'كريم', 'فيتامين C', 'مضاد حيوي'],
                    datasets: [{
                        data: [30, 22, 18, 15, 15],
                        backgroundColor: ['#2563eb', '#22c55e', '#eab308', '#ef4444', '#8b5cf6'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } }
                }
            });
        }

        // ===== بوابة المواطن =====
        const defaultProducts = [
            { name: 'بانادول أدفانس', price: '1,200 SDG', location: 'صيدلية النيل، الخرطوم', stock: '15 عبوة' },
            { name: 'أوميغا 3', price: '2,500 SDG', location: 'صيدلية السلام، أمدرمان', stock: '8 عبوات' },
            { name: 'كريم ترطيب', price: '850 SDG', location: 'صيدلية النخبة، الخرطوم', stock: '20 قطعة' },
            { name: 'فيتامين سي', price: '600 SDG', location: 'صيدلية الشفاء، الخرطوم بحري', stock: '12 عبوة' }
        ];

        function renderDefaultProducts() {
            const container = document.getElementById('productResult');
            container.innerHTML = defaultProducts.map(p => `
                <div class="product-item">
                    <h4>${p.name}</h4>
                    <div class="price">${p.price}</div>
                    <div class="location"><i class="fas fa-map-marker-alt"></i> ${p.location}</div>
                    <div style="font-size:13px; color:var(--text-secondary);">متوفر: ${p.stock}</div>
                </div>
            `).join('');
        }

        document.getElementById('citizenSearchBtn').addEventListener('click', () => {
            const query = document.getElementById('citizenSearchInput').value.trim();
            if (!query) {
                renderDefaultProducts();
                return;
            }
            // تصفية وهمية: أي منتج يحتوي على الكلمة المبحوثة (حالة بسيطة)
            const filtered = defaultProducts.filter(p => 
                p.name.includes(query) || p.location.includes(query)
            );
            const container = document.getElementById('productResult');
            if (filtered.length === 0) {
                container.innerHTML = `<p style="color:var(--text-secondary);" data-i18n="noResults">لا توجد نتائج</p>`;
                return;
            }
            container.innerHTML = filtered.map(p => `
                <div class="product-item">
                    <h4>${p.name}</h4>
                    <div class="price">${p.price}</div>
                    <div class="location"><i class="fas fa-map-marker-alt"></i> ${p.location}</div>
                    <div style="font-size:13px; color:var(--text-secondary);">متوفر: ${p.stock}</div>
                </div>
            `).join('');
        });

        // ===== محاكاة التحديث اللحظي =====
        setInterval(() => {
            if (app.style.display === 'flex') {
                const salesEl = document.getElementById('todaySales');
                const current = parseInt(salesEl.textContent.replace(/,/g, '').replace(' SDG', ''));
                if (!isNaN(current)) {
                    const newVal = current + Math.floor(Math.random() * 50000);
                    salesEl.textContent = newVal.toLocaleString() + ' SDG';
                }
                const invEl = document.getElementById('invoicesCount');
                const invCur = parseInt(invEl.textContent);
                if (!isNaN(invCur)) {
                    invEl.textContent = invCur + Math.floor(Math.random() * 3);
                }
            }
        }, 10000);

        // ===== تطبيق اللغة الافتراضية =====
        applyLanguage('ar');

        // ===== إذا كان المستخدم مسجل دخول مسبقاً (للتجربة) =====
        // يمكن تفعيل هذا السطر لفتح التطبيق مباشرة (للتجربة):
        // loginPage.style.display = 'none'; app.style.display = 'flex'; initCharts(); renderDefaultProducts();
    </script>
</body>
</html> استخدام Interceptor، لكن سنقوم بتعيين السياق مؤقتاً باستخدام runWithTenant
      // ولكننا لا نستطيع استدعاء runWithTenant هكذا لأنها تحتاج إلى تنفيذ async.
      // لذا سنستخدم middleware أو interceptor بدلاً من ذلك.
      // لكن الحل البديل: سنقوم بتعيين tenantId في AsyncLocalStorage باستخدام middleware.
      // لذلك سنضيف TenantMiddleware منفصل.
      // لكن لتجنب التعقيد، سنقوم بإضافة Interceptor في main.ts.
    }
    return true;
  }
}// apps/api/src/modules/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { AsyncLocalStorage } from 'async_hooks';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly als = new AsyncLocalStorage<{ tenantId: string }>();

  constructor() {
    super({ log: ['error', 'warn'] });
    this.applyTenantMiddleware();
  }

  private applyTenantMiddleware() {
    const tenantModels = [
      'User', 'Product', 'Invoice', 'Customer', 'Supplier', 'Branch',
      'Inventory', 'Notification', 'AuditLog', 'AIPrediction',
      'AutomationTask', 'Setting', 'StockMovement'
    ];

    this.$use(async (params, next) => {
      const store = this.als.getStore();
      const tenantId = store?.tenantId;

      if (tenantModels.includes(params.model) && tenantId) {
        if (['findMany', 'findFirst', 'findUnique'].includes(params.action)) {
          params.args = {
            ...params.args,
            where: { ...params.args?.where, tenantId }
          };
        } else if (params.action === 'create') {
          params.args.data = { ...params.args.data, tenantId };
        } else if (['update', 'updateMany', 'delete', 'deleteMany'].includes(params.action)) {
          params.args = {
            ...params.args,
            where: { ...params.args?.where, tenantId }
          };
        }
      }
      return next(params);
    });
  }

  // تشغيل دالة ضمن سياق tenantId
  runWithTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    return this.als.run({ tenantId }, fn);
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      // نضع tenantId في السياق لكل استعلام Prisma خلال هذا الطلب
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}// apps/api/src/app.module.ts (إضافة داخل imports)
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TenantMiddleware } from './modules/common/tenant.middleware';

@Module({ ... })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
// apps/api/src/modules/products/products.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto, tenantId: string) {
    if (createProductDto.barcode) {
      const existing = await this.prisma.product.findUnique({
        where: { barcode: createProductDto.barcode }
      });
      if (existing) throw new BadRequestException('الباركود مستخدم مسبقاً');
    }
    const product = await this.prisma.product.create({
      data: { ...createProductDto, tenantId }
    });
    return product;
  }

  async findAll(tenantId: string, filters?: { category?: string; status?: ProductStatus; search?: string }) {
    const where: any = { tenantId };
    if (filters?.category) where.category = filters.category;
    if (filters?.status) where.status = filters.status;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { nameAr: { contains: filters.search, mode: 'insensitive' } },
        { barcode: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return this.prisma.product.findMany({
      where,
      include: {
        inventories: { // تأكد من أن العلاقة اسمها inventories
          select: { branchId: true, quantity: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, tenantId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
      include: { inventories: { include: { branch: true } } }
    });
    if (!product) throw new NotFoundException('المنتج غير موجود');
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, tenantId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('المنتج غير موجود أو لا ينتمي للقطاع');
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto
    });
  }

  async remove(id: string, tenantId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('المنتج غير موجود');
    await this.prisma.product.delete({ where: { id } });
    return { message: 'تم حذف المنتج بنجاح' };
  }

  // إضافة مخزون باستخدام نموذج Inventory فقط
  async addStock(productId: string, branchId: string, quantity: number, tenantId: string) {
    // التحقق من أن الفرع يتبع القطاع
    const branch = await this.prisma.branch.findFirst({ where: { id: branchId, tenantId } });
    if (!branch) throw new NotFoundException('الفرع غير موجود');

    const inventory = await this.prisma.inventory.upsert({
      where: { branchId_productId: { branchId, productId } },
      update: { quantity: { increment: quantity } },
      create: { branchId, productId, quantity, minStock: 0 }
    });

    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId,
        type: 'IN',
        quantity,
        referenceId: `STOCK-${Date.now()}`
      }
    });

    return inventory;
  }
}// apps/api/src/modules/inventory/inventory.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getInventory(tenantId: string, branchId?: string) {
    const where: any = { product: { tenantId } };
    if (branchId) where.branchId = branchId;
    return this.prisma.inventory.findMany({
      where,
      include: { product: true, branch: true },
      orderBy: { quantity: 'asc' }
    });
  }

  async getLowStock(tenantId: string) {
    // جلب جميع المخزون مع المنتجات
    const all = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true, branch: true }
    });
    // تصفية حسب minStock
    return all.filter(item => item.quantity <= item.product.minStock);
  }

  async adjustStock(tenantId: string, inventoryId: string, quantityChange: number) {
    const inventory = await this.prisma.inventory.findFirst({
      where: { id: inventoryId, product: { tenantId } }
    });
    if (!inventory) throw new NotFoundException('عنصر المخزون غير موجود');

    const newQuantity = inventory.quantity + quantityChange;
    if (newQuantity < 0) throw new BadRequestException('المخزون غير كافٍ');

    const updated = await this.prisma.inventory.update({
      where: { id: inventoryId },
      data: { quantity: newQuantity }
    });

    await this.prisma.stockMovement.create({
      data: {
        productId: inventory.productId,
        branchId: inventory.branchId,
        type: quantityChange > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(quantityChange),
        referenceId: `ADJ-${Date.now()}`
      }
    });

    return updated;
  }

  async transferStock(tenantId: string, productId: string, fromBranchId: string, toBranchId: string, quantity: number) {
    // التحقق من صحة الفروع
    const branches = await this.prisma.branch.findMany({
      where: { id: { in: [fromBranchId, toBranchId] }, tenantId }
    });
    if (branches.length !== 2) throw new BadRequestException('أحد الفروع غير صحيح');

    const fromInventory = await this.prisma.inventory.findFirst({
      where: { productId, branchId: fromBranchId, product: { tenantId } }
    });
    if (!fromInventory || fromInventory.quantity < quantity) {
      throw new BadRequestException('المخزون غير كافٍ في الفرع المصدر');
    }

    await this.prisma.$transaction([
      this.prisma.inventory.update({
        where: { id: fromInventory.id },
        data: { quantity: { decrement: quantity } }
      }),
      this.prisma.inventory.upsert({
        where: { branchId_productId: { branchId: toBranchId, productId } },
        update: { quantity: { increment: quantity } },
        create: { branchId: toBranchId, productId, quantity }
      })
    ]);

    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId: fromBranchId,
        type: 'TRANSFER',
        quantity,
        referenceId: `TRF-${Date.now()}`
      }
    });

    return { message: 'تم نقل المخزون بنجاح' };
  }
}// apps/api/src/modules/invoices/invoices.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceStatus, PaymentMethod } from '@prisma/client';
import { SocketGateway } from '../socket/socket.gateway';
import { AutomationService } from '../automation/automation.service';

@Injectable()
export class InvoicesService {
  constructor(
    private prisma: PrismaService,
    private socketGateway: SocketGateway,
    private automationService: AutomationService,
  ) {}

  async create(createInvoiceDto: CreateInvoiceDto, tenantId: string, userId: string) {
    const { items, customerId, branchId, discount = 0, tax = 0 } = createInvoiceDto;

    // التحقق من المخزون
    for (const item of items) {
      const inventory = await this.prisma.inventory.findFirst({
        where: { productId: item.productId, branchId }
      });
      if (!inventory || inventory.quantity < item.quantity) {
        throw new BadRequestException(`المخزون غير كافٍ للمنتج ${item.productId}`);
      }
    }

    let totalAmount = 0;
    const invoiceItems = [];
    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, tenantId }
      });
      if (!product) throw new NotFoundException(`المنتج ${item.productId} غير موجود`);

      const unitPrice = product.price;
      const cost = product.cost; // حفظ التكلفة
      const itemTotal = unitPrice * item.quantity - (item.discount || 0);
      totalAmount += itemTotal;

      invoiceItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        cost, // 👈 إضافة
        totalPrice: itemTotal,
        discount: item.discount || 0,
        tax: 0,
      });
    }
    totalAmount = totalAmount - discount + tax;

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const invoice = await this.prisma.$transaction(async (prisma) => {
      const newInvoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          customerId,
          branchId,
          totalAmount,
          discount,
          tax,
          status: InvoiceStatus.Paid,
          paymentMethod: PaymentMethod.Cash,
          createdById: userId,
          tenantId,
          items: { create: invoiceItems },
        },
        include: { items: true },
      });

      // خصم المخزون
      for (const item of items) {
        await prisma.inventory.update({
          where: { branchId_productId: { branchId, productId: item.productId } },
          data: { quantity: { decrement: item.quantity } }
        });
        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            branchId,
            type: 'OUT',
            quantity: item.quantity,
            referenceId: invoiceNumber,
            userId,
          }
        });
      }

      return newInvoice;
    });

    this.socketGateway.emitToTenant(tenantId, 'invoice-created', invoice);
    this.automationService.triggerEvent('InvoiceCreated', { tenantId, invoiceId: invoice.id });

    return invoice;
  }

  // باقي الدوال (findAll, findOne, cancel) تبقى كما هي مع إضافة التحقق من tenantId
  async findAll(tenantId: string, filters?: { status?: InvoiceStatus; from?: string; to?: string }) {
    const where: any = { tenantId };
    if (filters?.status) where.status = filters.status;
    if (filters?.from && filters?.to) {
      where.createdAt = { gte: new Date(filters.from), lte: new Date(filters.to) };
    }
    return this.prisma.invoice.findMany({
      where,
      include: { customer: true, branch: true, items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { customer: true, branch: true, items: { include: { product: true } }, payments: true }
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    return invoice;
  }

  async cancel(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { items: true }
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    if (invoice.status === InvoiceStatus.Cancelled) {
      throw new BadRequestException('الفاتورة ملغاة بالفعل');
    }

    await this.prisma.$transaction(async (prisma) => {
      for (const item of invoice.items) {
        await prisma.inventory.update({
          where: { branchId_productId: { branchId: invoice.branchId, productId: item.productId } },
          data: { quantity: { increment: item.quantity } }
        });
      }
      await prisma.invoice.update({
        where: { id },
        data: { status: InvoiceStatus.Cancelled }
      });
    });

    return { message: 'تم إلغاء الفاتورة وإعادة المخزون' };
  }
}// apps/api/src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getKPIs(tenantId: string, branchId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = { tenantId, createdAt: { gte: today, lt: tomorrow } };
    if (branchId) where.branchId = branchId;

    const salesToday = await this.prisma.invoice.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // الربح اليوم باستخدام cost المخزنة في InvoiceItem
    const invoicesToday = await this.prisma.invoice.findMany({
      where,
      include: { items: true } // لا حاجة لجلب product، لأن cost موجود
    });
    let profitToday = 0;
    for (const inv of invoicesToday) {
      for (const item of inv.items) {
        profitToday += (item.unitPrice - item.cost) * item.quantity;
      }
    }

    const invoiceCount = await this.prisma.invoice.count({ where });

    // أقل مخزون
    const lowStock = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true }
    });
    const criticalLow = lowStock.filter(inv => inv.quantity <= inv.product.minStock).length;

    return {
      salesToday: salesToday._sum.totalAmount || 0,
      profitToday,
      invoiceCount: salesToday._count,
      lowStockItems: criticalLow,
    };
  }

  // باقي الدوال (getSalesChart, getTopProducts, getSalesByBranch) تبقى كما هي
  // ...
}// apps/api/src/modules/socket/socket.gateway.ts
import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/' })
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(SocketGateway.name);

  handleConnection(client: Socket) {
    const tenantId = client.handshake.query.tenantId as string;
    if (tenantId) {
      client.join(`tenant:${tenantId}`);
      this.logger.log(`Client ${client.id} joined tenant ${tenantId}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitToTenant(tenantId: string, event: string, data: any) {
    this.server.to(`tenant:${tenantId}`).emit(event, data);
  }

  @SubscribeMessage('joinTenant')
  handleJoinTenant(client: Socket, payload: { tenantId: string }) {
    if (payload.tenantId) {
      client.join(`tenant:${payload.tenantId}`);
    }
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket, payload: any) {
    client.emit('pong', { received: payload, timestamp: Date.now() });
  }
}// apps/api/src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getKPIs(tenantId: string, branchId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = { tenantId, createdAt: { gte: today, lt: tomorrow } };
    if (branchId) where.branchId = branchId;

    const salesToday = await this.prisma.invoice.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // الربح اليوم باستخدام cost المخزنة في InvoiceItem
    const invoicesToday = await this.prisma.invoice.findMany({
      where,
      include: { items: true } // لا حاجة لجلب product، لأن cost موجود
    });
    let profitToday = 0;
    for (const inv of invoicesToday) {
      for (const item of inv.items) {
        profitToday += (item.unitPrice - item.cost) * item.quantity;
      }
    }

    const invoiceCount = await this.prisma.invoice.count({ where });

    // أقل مخزون
    const lowStock = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true }
    });
    const criticalLow = lowStock.filter(inv => inv.quantity <= inv.product.minStock).length;

    return {
      salesToday: salesToday._sum.totalAmount || 0,
      profitToday,
      invoiceCount: salesToday._count,
      lowStockItems: criticalLow,
    };
  }

  // باقي الدوال (getSalesChart, getTopProducts, getSalesByBranch) تبقى كما هي
  // ...
}// apps/api/src/modules/automation/automation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(private prisma: PrismaService, private mailService: MailService) {}

  async triggerEvent(event: string, payload: any) {
    const automations = await this.prisma.automationTask.findMany({
      where: { trigger: event, isActive: true }
    });
    for (const automation of automations) {
      this.executeAutomation(automation, payload).catch(err => {
        this.logger.error(`فشل تنفيذ الأتمتة ${automation.id}: ${err.message}`);
      });
    }
  }

  private async executeAutomation(automation: any, payload: any) {
    switch (automation.action) {
      case 'SendNotification':
        await this.sendNotification(automation, payload);
        break;
      case 'SendEmail':
        await this.sendEmail(automation, payload);
        break;
      case 'AdjustStock':
        // منطق مخصص
        break;
      default:
        this.logger.warn(`Action ${automation.action} غير مدعوم`);
    }
  }

  private async sendNotification(automation: any, payload: any) {
    const title = automation.config?.title || 'تنبيه';
    const message = automation.config?.message || 'حدث نظام';
    const level = automation.config?.level || 'Info';
    await this.prisma.notification.create({
      data: {
        tenantId: payload.tenantId,
        type: 'Automation',
        title,
        message,
        level,
        metadata: payload,
      }
    });
  }

  private async sendEmail(automation: any, payload: any) {
    const to = automation.config?.to || 'admin@example.com';
    const subject = automation.config?.subject || 'تنبيه';
    const body = automation.config?.body || 'حدث نظام';
    await this.mailService.sendMail(to, subject, body);
  }
}// apps/api/src/modules/auth/auth.service.ts (إضافة دوال refreshToken وتعديل login)
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true }
    });
    if (!user || !user.isActive) throw new UnauthorizedException('بيانات الدخول غير صحيحة');

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new UnauthorizedException('بيانات الدخول غير صحيحة');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const accessToken = this.generateToken(user);
    const refreshToken = crypto.randomBytes(64).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 أيام
      }
    });

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken
    };
  }

  // دوال أخرى (register, sendOtp, verifyOtp) تبقى كما هي

  async refreshToken(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true }
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('رمز التحديث غير صالح');
    }
    const newAccessToken = this.generateToken(stored.user);
    return { accessToken: newAccessToken };
  }

  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      fullName: user.fullName,
    };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, otpCode, otpExpiresAt, ...safeUser } = user;
    return safeUser;
  }
}
// apps/api/src/modules/auth/auth.controller.ts (إضافة داخل class)
@Post('refresh')
@ApiOperation({ summary: 'تجديد التوكن' })
async refresh(@Body('refreshToken') refreshToken: string) {
  return this.authService.refreshToken(refreshToken);
}// apps/api/src/app.module.ts
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaService } from './modules/prisma/prisma.service';
import { MailService } from './modules/mail/mail.service';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { CustomersModule } from './modules/customers/customers.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AiModule } from './modules/ai/ai.module';
import { AutomationModule } from './modules/automation/automation.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PublicPortalModule } from './modules/public-portal/public-portal.module';
import { SocketModule } from './modules/socket/socket.module';
import { TenantMiddleware } from './modules/common/tenant.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot({ ttl: 60, limit: 10 }),
    AuthModule,
    ProductsModule,
    InventoryModule,
    InvoicesModule,
    CustomersModule,
    DashboardModule,
    AiModule,
    AutomationModule,
    NotificationsModule,
    PublicPortalModule,
    SocketModule,
  ],
  providers: [
    PrismaService,
    MailService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard }, // إضافة ThrottlerGuard كـ APP_GUARD
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}// apps/api/src/main.ts (كما هو مع إضافة maybe compression)
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as compression from 'compression';
import * as helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3001);

  app.enableCors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true });
  app.use(helmet());
  app.use(compression());

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true })
  );

  const config = new DocumentBuilder()
    .setTitle('SIMS API')
    .setDescription('نظام SIMS - Smart Integrated Management System')
    .setVersion('2.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  console.log(`SIMS API running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}
// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}// أضف هذا النموذج في ملف schema.prisma
model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  createdAt DateTime @default(now())
}// apps/web/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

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

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">مبيعات آخر 30 يوم</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">أفضل 10 منتجات</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantity" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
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
}// apps/web/lib/auth.ts
export function setToken(token: string) {
  localStorage.setItem('sims_token', token);
}
export function getToken(): string | null {
  return localStorage.getItem('sims_token');
}
export function removeToken() {
  localStorage.removeItem('sims_token');
  localStorage.removeItem('sims_refresh_token');
}
export function isAuthenticated(): boolean {
  return !!getToken();
}
export function setRefreshToken(token: string) {
  localStorage.setItem('sims_refresh_token', token);
}
export function getRefreshToken(): string | null {
  return localStorage.getItem('sims_refresh_token');
}
# Database
DATABASE_URL=postgresql://sims_user:sims_password@localhost:5432/sims_db?schema=public

# JWT
JWT_SECRET=your_super_secret_jwt_key_2024
JWT_EXPIRES_IN=1d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@sims.com.sd

# Redis (اختياري)
REDIS_URL=redis://localhost:6379

# OpenAI (اختياري)
OPENAI_API_KEY=sk-...

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Server port
PORT=3001"dependencies": {
  "@nestjs/throttler": "^5.0.0",
  ...
}// apps/api/src/modules/products/products.service.spec.ts
import { Test } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ProductsService, PrismaService],
    }).compile();
    service = module.get(ProductsService);
    prisma = module.get(PrismaService);
  });

  it('should create a product', async () => {
    const dto = { name: 'Test', sku: 'TST', price: 10, cost: 5, minStock: 1, maxStock: 10, status: 'Active', isPublic: true };
    prisma.product.create = jest.fn().mockResolvedValue({ id: '1', ...dto, tenantId: 'tenant1' });
    const result = await service.create(dto, 'tenant1');
    expect(result).toHaveProperty('id');
  });
});
