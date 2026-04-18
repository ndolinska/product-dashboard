import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const Home = () => <h2>Strona Główna - Product Dashboard</h2>;

const Products = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');

  const fetchItems = () => {
    fetch('/api/items')
      .then(res => res.json())
      .then(data => setItems(data));
  };

  useEffect(() => fetchItems(), []);

  const addItem = (e) => {
    e.preventDefault();
    fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    }).then(() => {
      setName('');
      fetchItems();
    });
  };

  return (
    <div>
      <h2>Lista Produktów</h2>
      <ul>{items.map(i => <li key={i.id}>{i.name}</li>)}</ul>
      <form onSubmit={addItem}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nazwa produktu" required />
        <button type="submit">Dodaj</button>
      </form>
    </div>
  );
};

const Stats = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  if (!stats) return <p>Ładowanie statystyk...</p>;
  return (
    <div>
      <h2>Statystyki Systemowe</h2>
      <p><strong>Liczba produktów:</strong> {stats.totalItems}</p>
      <p><strong>ID instancji backendu:</strong> {stats.backendInstance}</p>
      <p><strong>Czas serwera:</strong> {new Date(stats.serverTime).toLocaleString()}</p>
      <p><strong>Obsłużone żądania:</strong> {stats.totalRequests}</p>
      <p><strong>Uptime kontenera:</strong> {Math.floor(stats.uptime)} sekund</p>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: '10px', borderBottom: '1px solid #ccc', marginBottom: '20px' }}>
        <Link to="/" style={{ marginRight: '10px' }}>Home</Link>
        <Link to="/products" style={{ marginRight: '10px' }}>Produkty</Link>
        <Link to="/stats">Statystyki</Link>
      </nav>
      <div style={{ padding: '20px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/stats" element={<Stats />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}