import React, { useState } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { Bar } from 'react-chartjs-2';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? '/register' : '/login';
    try {
      const res = await axios.post(`http://localhost:5000${endpoint}`, { username, password });
      if (!isRegister) {
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
      } else {
        alert('Registered');
      }
    } catch (err) {
      alert('Error');
    }
  };

  const handleAnalyze = async () => {
    try {
      const res = await axios.post('http://localhost:5000/analyze', { text }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
    } catch (err) {
      alert('Error');
    }
  };

  const data = result ? {
    labels: ['Score', 'Confidence'],
    datasets: [{
      label: 'Analysis',
      data: [result.score, result.confidence],
      backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(54, 162, 235, 0.2)'],
      borderColor: ['rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)'],
      borderWidth: 1
    }]
  } : null;

  if (!token) {
    return (
      <div className="App">
        <h1>Login</h1>
        <form onSubmit={handleAuth}>
          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
        </form>
        <button onClick={() => setIsRegister(!isRegister)}>{isRegister ? 'Login' : 'Register'}</button>
      </div>
    );
  }

  return (
    <div className="App">
      <h1>Phishing Analysis</h1>
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Enter text to analyze" />
      <button onClick={handleAnalyze}>Analyze</button>
      {result && (
        <div>
          <p>Is Phishing: {result.isPhishing ? 'Yes' : 'No'}</p>
          <p>Score: {result.score}</p>
          <p>Confidence: {result.confidence}</p>
          {data && <Bar data={data} />}
        </div>
      )}
    </div>
  );
}

export default App;