const { useState, useEffect, useRef, useMemo } = React;
const { HashRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } = ReactRouterDOM;

// --- DUMMY DATA ---
const initialReports = [
    { id: 1, date: '2023-10-01', waste: 45, energy: 30, water: 60, greenCover: 120 },
    { id: 2, date: '2023-11-01', waste: 50, energy: 35, water: 65, greenCover: 125 },
    { id: 3, date: '2023-12-01', waste: 52, energy: 40, water: 70, greenCover: 130 },
    { id: 4, date: '2024-01-01', waste: 58, energy: 45, water: 75, greenCover: 135 },
];

// --- UTILS ---
function calculateOverallScore(metrics) {

    const wasteScore = metrics.waste; // out of 100
    const energyScore = metrics.energy; // out of 100
    const waterScore = metrics.water; // out of 100
    const greenScore = Math.min((metrics.greenCover / 200) * 100, 100); // 200 trees = 100%

    return ((wasteScore + energyScore + waterScore + greenScore) / 4).toFixed(1);
}

function getSustainabilityLevel(score) {
    if (score >= 75) return { label: 'Highly Sustainable', class: 'badge-success' };
    if (score >= 50) return { label: 'Moderately Sustainable', class: 'badge-warning' };
    return { label: 'Needs Improvement', class: 'badge-danger' };
}

// --- COMPONENTS ---

// 1. Chart Wrapper
function MyChart({ type, data, options }) {
    const canvasRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }
        chartInstance.current = new Chart(canvasRef.current, {
            type,
            data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                ...options
            }
        });
        return () => {
            if (chartInstance.current) chartInstance.current.destroy();
        };
    }, [type, data, options]);

    return <div style={{ position: 'relative', height: '100%', width: '100%' }}><canvas ref={canvasRef}></canvas></div>;
}

// 2. Icons
const Icons = {
    Leaf: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 14 6c0 5 3.5 10.5 7 10.5-2.5 0-5.5-2.5-6-7s-1-4-1-4-1.5 1-2.5 2C10 9 6 10.5 6 14s2.5 6 5 6Z" /><path d="M11 20c-1-2.5-1-4.505 0-7" /></svg>,
    Dashboard: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>,
    Edit: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    FileText: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
    LogOut: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
    Trash2: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
    Droplet: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" /></svg>,
    Sun: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>,
};


// 3. Main Views

function Login({ setAuth }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        if (username && password) {
            setAuth(true);
            navigate('/dashboard');
        }
    };

    return (
        <div className="login-container">
            <div className="card login-card animate-fade-in">
                <div className="login-header">
                    <div className="login-icon"><Icons.Leaf /></div>
                    <h2>Campus KPI Monitor</h2>
                    <p className="page-subtitle">Login to access the dashboard</p>
                </div>
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input type="text" className="form-input" value={username} onChange={e => setUsername(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
                        Sign In
                    </button>
                </form>
            </div>
        </div>
    );
}

function Layout({ children, setAuth }) {
    const location = useLocation();
    const navigate = useNavigate();

    const navs = [
        { path: '/dashboard', label: 'Dashboard', icon: <Icons.Dashboard /> },
        { path: '/data-entry', label: 'Data Entry', icon: <Icons.Edit /> },
        { path: '/reports', label: 'Reports', icon: <Icons.FileText /> },
    ];

    return (
        <div className="app-container">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <Icons.Leaf /> EcoCampus
                </div>
                <ul className="nav-links">
                    {navs.map(n => (
                        <li key={n.path}>
                            <Link to={n.path} className={`nav-item ${location.pathname === n.path ? 'active' : ''}`}>
                                {n.icon}
                                {n.label}
                            </Link>
                        </li>
                    ))}
                </ul>
                <div style={{ marginTop: 'auto' }}>
                    <button className="btn btn-block" style={{ color: 'var(--danger)', justifyContent: 'flex-start' }} onClick={() => { setAuth(false); navigate('/'); }}>
                        <Icons.LogOut /> Logout
                    </button>
                </div>
            </aside>
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}

function Dashboard({ reports }) {
    const latest = reports[reports.length - 1] || { waste: 0, energy: 0, water: 0, greenCover: 0 };
    const prev = reports[reports.length - 2] || latest;
    const score = calculateOverallScore(latest);
    const status = getSustainabilityLevel(score);

    // Trend calcs
    const wasteTrend = latest.waste - prev.waste;

    const barData = {
        labels: reports.map(r => r.date),
        datasets: [
            { label: 'Recycling (%)', data: reports.map(r => r.waste), backgroundColor: '#10b981', borderRadius: 4 },
            { label: 'Energy (%)', data: reports.map(r => r.energy), backgroundColor: '#f59e0b', borderRadius: 4 },
            { label: 'Water (%)', data: reports.map(r => r.water), backgroundColor: '#3b82f6', borderRadius: 4 },
        ]
    };

    const pieData = {
        labels: ['Recycling', 'Energy Renew.', 'Water Reuse'],
        datasets: [{
            data: [latest.waste, latest.energy, latest.water],
            backgroundColor: ['#10b981', '#f59e0b', '#3b82f6'],
            borderWidth: 0
        }]
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard Overview</h1>
                    <p className="page-subtitle">Track and analyze campus sustainability metrics.</p>
                </div>
                <div className="card" style={{ padding: '0.75rem 1.5rem' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Overall Score</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '2rem', fontWeight: 700 }}>{score}/100</span>
                        <span className={`badge ${status.class}`}>{status.label}</span>
                    </div>
                </div>
            </div>

            <div className="kpi-grid">
                <div className="card kpi-card delay-100 animate-fade-in">
                    <div className="kpi-header">
                        <span className="kpi-title">Recycling Rate</span>
                        <div className="kpi-icon primary"><Icons.Trash2 /></div>
                    </div>
                    <div className="kpi-value">{latest.waste}%</div>
                    <div className={`kpi-trend ${wasteTrend >= 0 ? 'positive' : 'negative'}`}>
                        {wasteTrend > 0 ? '+' : ''}{wasteTrend}% vs last month
                    </div>
                </div>

                <div className="card kpi-card delay-200 animate-fade-in">
                    <div className="kpi-header">
                        <span className="kpi-title">Renewable Energy</span>
                        <div className="kpi-icon warning"><Icons.Sun /></div>
                    </div>
                    <div className="kpi-value">{latest.energy}%</div>
                    <div className="kpi-trend positive">+{(latest.energy - prev.energy).toFixed(1)}% vs last month</div>
                </div>

                <div className="card kpi-card delay-300 animate-fade-in">
                    <div className="kpi-header">
                        <span className="kpi-title">Water Reuse</span>
                        <div className="kpi-icon secondary"><Icons.Droplet /></div>
                    </div>
                    <div className="kpi-value">{latest.water}%</div>
                    <div className="kpi-trend positive">+{(latest.water - prev.water).toFixed(1)}% vs last month</div>
                </div>

                <div className="card kpi-card delay-300 animate-fade-in">
                    <div className="kpi-header">
                        <span className="kpi-title">Green Cover</span>
                        <div className="kpi-icon primary"><Icons.Leaf /></div>
                    </div>
                    <div className="kpi-value">{latest.greenCover} <span style={{ fontSize: '1rem' }}>Trees</span></div>
                    <div className="kpi-trend positive">Total Planted</div>
                </div>
            </div>

            <div className="charts-grid delay-300 animate-fade-in">
                <div className="card chart-card">
                    <h3 className="kpi-title" style={{ marginBottom: '1rem' }}>Performance Trends (Last 4 Months)</h3>
                    <div style={{ height: '280px' }}><MyChart type="bar" data={barData} /></div>
                </div>
                <div className="card chart-card">
                    <h3 className="kpi-title" style={{ marginBottom: '1rem' }}>Current Month Distribution</h3>
                    <div style={{ height: '280px' }}><MyChart type="doughnut" data={pieData} options={{ cutout: '70%' }} /></div>
                </div>
            </div>
        </div>
    );
}

function DataEntry({ addReport }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        waste: '',
        energy: '',
        water: '',
        greenCover: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        addReport({
            id: Date.now(),
            date: formData.date,
            waste: Number(formData.waste),
            energy: Number(formData.energy),
            water: Number(formData.water),
            greenCover: Number(formData.greenCover)
        });
        alert('Data saved successfully!');
        navigate('/reports');
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Data Entry Module</h1>
                    <p className="page-subtitle">Input new sustainability metrics for the campus.</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '600px' }}>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Report Date</label>
                        <input type="date" className="form-input" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Recycling Rate (%)</label>
                        <input type="number" min="0" max="100" className="form-input" placeholder="e.g. 55" value={formData.waste} onChange={e => setFormData({ ...formData, waste: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Renewable Energy Usage (%)</label>
                        <input type="number" min="0" max="100" className="form-input" placeholder="e.g. 40" value={formData.energy} onChange={e => setFormData({ ...formData, energy: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Water Reuse Percentage (%)</label>
                        <input type="number" min="0" max="100" className="form-input" placeholder="e.g. 70" value={formData.water} onChange={e => setFormData({ ...formData, water: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Green Cover (No. of Trees)</label>
                        <input type="number" min="0" className="form-input" placeholder="e.g. 150" value={formData.greenCover} onChange={e => setFormData({ ...formData, greenCover: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Save Metrics</button>
                </form>
            </div>
        </div>
    );
}

function Reports({ reports }) {
    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Historical Reports</h1>
                    <p className="page-subtitle">View past sustainability data entries.</p>
                </div>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Recycling Rate</th>
                                <th>Renewable Energy</th>
                                <th>Water Reuse</th>
                                <th>Green Cover (Trees)</th>
                                <th>Overall Score</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.slice().reverse().map(r => {
                                const score = calculateOverallScore(r);
                                const status = getSustainabilityLevel(score);
                                return (
                                    <tr key={r.id}>
                                        <td style={{ fontWeight: 600 }}>{r.date}</td>
                                        <td>{r.waste}%</td>
                                        <td>{r.energy}%</td>
                                        <td>{r.water}%</td>
                                        <td>{r.greenCover}</td>
                                        <td><span style={{ fontWeight: 600 }}>{score}</span></td>
                                        <td><span className={`badge ${status.class}`}>{status.label}</span></td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// 4. App Root
function App() {
    const [auth, setAuth] = useState(false);
    const [reports, setReports] = useState(initialReports);

    const addReport = (newRep) => {
        setReports(prev => [...prev, newRep].sort((a, b) => new Date(a.date) - new Date(b.date)));
    };

    return (
        <HashRouter>
            <Routes>
                <Route path="/" element={!auth ? <Login setAuth={setAuth} /> : <Navigate to="/dashboard" />} />

                {/* Protected Routes enclosed in Layout */}
                <Route path="/*" element={
                    auth ? (
                        <Layout setAuth={setAuth}>
                            <Routes>
                                <Route path="/dashboard" element={<Dashboard reports={reports} />} />
                                <Route path="/data-entry" element={<DataEntry addReport={addReport} />} />
                                <Route path="/reports" element={<Reports reports={reports} />} />
                                <Route path="*" element={<Navigate to="/dashboard" />} />
                            </Routes>
                        </Layout>
                    ) : <Navigate to="/" />
                } />
            </Routes>
        </HashRouter>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
