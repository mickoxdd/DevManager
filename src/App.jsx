// import на глобални настройки
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import './App.css';

const API_URL = 'http://localhost:5000';

// навигация
const Navbar = ({ user, onLogout }) => (
  <nav className="navbar">
    <div className="nav-container">
      <Link to="/" className="logo">Dev<span>Manager</span></Link>
      <div className="nav-links">
        <Link to="/">Начало</Link>
        {user ? (
          <>
            <Link to="/dashboard">Проекти</Link>
            <div className="user-control">
              <span className="user-badge">👤 {user.username}</span>
              <button onClick={onLogout} className="btn-logout">Изход</button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register" className="btn-reg">Регистрация</Link>
          </>
        )}
      </div>
    </div>
  </nav>
);

// вход и рег.
const AuthPage = ({ mode, onAuth }) => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'register') {
        const res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: String(Date.now()) })
        });
        if (res.ok) { alert("Регистрацията е успешна!"); navigate('/login'); }
      } else {
        const res = await fetch(`${API_URL}/users`);
        const users = await res.json();
        const found = users.find(u => u.username.trim() === formData.username.trim() && u.password === formData.password);
        if (found) { onAuth(found); navigate('/dashboard'); } 
        else { alert("Грешни данни за достъп!"); }
      }
    } catch (err) { alert("Грешка при връзка със сървъра!"); }
  };

  return (
    <div className="auth-card-container">
      <div className="auth-card">
        <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Потребител" onChange={e => setFormData({...formData, username: e.target.value})} required />
          <input type="password" placeholder="Парола" onChange={e => setFormData({...formData, password: e.target.value})} required />
          <button type="submit" className="btn-primary">{mode === 'login' ? 'Влез' : 'Регистрирай се'}</button>
        </form>
      </div>
    </div>
  );
};

// управление на проекти
const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');

  const loadProjects = () => {
    fetch(`${API_URL}/projects`).then(res => res.json()).then(setProjects);
  };

  useEffect(() => { loadProjects(); }, []);

  const addProject = async (e) => {
    e.preventDefault();
    if (!name) return;
    await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: String(Date.now()), name, status: 'В процес' })
    });
    setName('');
    loadProjects();
  };

  const deleteProject = async (id) => {
    await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
    loadProjects();
  };

  const toggleStatus = async (p) => {
    const newStatus = p.status === 'Завършен' ? 'В процес' : 'Завършен';
    await fetch(`${API_URL}/projects/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...p, status: newStatus })
    });
    loadProjects();
  };

  return (
    <div className="dashboard-view">
      <h1>Моите Проекти</h1>
      
      {/* Форма за добавяне */}
      <form onSubmit={addProject} className="add-form">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Име на проекта..." required />
        <button type="submit" className="btn-add">Добави нов</button>
      </form>

      <div className="project-grid">
        {projects.map(p => (
          <div key={p.id} className="project-card">
            <h3>{p.name}</h3>
            <span className={`status-tag ${p.status === 'Завършен' ? 'done' : 'pending'}`}>{p.status}</span>
            <div className="actions">
              <button onClick={() => toggleStatus(p)} className="btn-status">Статус</button>
              <button onClick={() => deleteProject(p.id)} className="btn-del">❌</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const login = (u) => { setUser(u); localStorage.setItem('user', JSON.stringify(u)); };
  const logout = () => { setUser(null); localStorage.removeItem('user'); };

  return (
    <Router>
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<div className="hero-section"><h1>Добре дошли в DevManager</h1></div>} />
        <Route path="/login" element={<AuthPage mode="login" onAuth={login} />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}