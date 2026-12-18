import { useEffect, useState } from 'react';

export default function App() {
  const [items, setItems] = useState([]);
  const [pos, setPos] = useState(null);
  const [msg, setMsg] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));

async function auth(e) {
  e.preventDefault();
  const action = e.nativeEvent.submitter.value; // 'login' or 'register'
  const body = JSON.stringify(Object.fromEntries(new FormData(e.target)));
  const res = await fetch(`/auth/${action}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body
  });
  const data = action === 'login' ? await res.json() : {};
  if (!res.ok) return setMsg(data.error || 'Failed');
  if (action === 'register') return setMsg('Registered. Now log in.');
  localStorage.setItem('token', data.token);
  setToken(data.token);
  setMsg('Logged in');
}

  async function load(p) {
    const res = await fetch(`/listings?lng=${p.longitude}&lat=${p.latitude}`);
    if (!res.ok) return setMsg('Could not load food');
    setItems(await res.json());
  }

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPos(coords); load(coords); },
      () => setMsg('Please allow location access')
    );
  }, []);

  async function claim(id) {
    const res = await fetch(`/listings/${id}/claim`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    setMsg(res.ok ? 'Claimed!' : 'Could not claim');
    load(pos);
  }

  async function post(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const res = await fetch('/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: f.get('title'),
        quantity: Number(f.get('quantity')),
        expiresAt: new Date(f.get('expiresAt')).toISOString(),
        location: { type: 'Point', coordinates: [pos.longitude, pos.latitude] }
      })
    });
    setMsg(res.ok ? 'Posted!' : 'Could not post');
    load(pos);
  }

  return (
    <main>
      <h1>FoodRescue</h1>
      <p>{msg}</p>
      {token ? (
  <button onClick={() => { localStorage.removeItem('token'); setToken(null); }}>Logout</button>
) : (
  <form onSubmit={auth}>
    <input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" required />
    <button value="login">Login</button>
    <button value="register">Register</button>
  </form>
)}
      <form onSubmit={post}>
        <input name="title" placeholder="Food" required />
        <input name="quantity" type="number" min="1" placeholder="Qty" required />
        <input name="expiresAt" type="datetime-local" required />
        <button disabled={!pos}>Post</button>
      </form>
      {items.map(i => (
        <p key={i._id}>
          {i.title} ({i.quantity}) <button onClick={() => claim(i._id)}>Claim</button>
        </p>
      ))}
    </main>
  );
}