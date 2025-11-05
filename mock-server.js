const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const users = {
  'test@example.com': { password: 'password123', id: 1, balance: 1000.50 },
  'admin@example.com': { password: 'admin123', id: 2, balance: 5000.00 },
};

const refreshTokens = new Map();

function generateTokens(userId) {
  const accessToken = `access_token_${userId}_${Date.now()}`;
  const refreshToken = `refresh_token_${userId}_${Date.now()}`;
  refreshTokens.set(refreshToken, { userId, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return { accessToken, refreshToken };
}
function verifyToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7);
  const match = token.match(/access_token_(\d+)/);
  if (!match) return null;
  return parseInt(match[1]);
}

app.post('/api/auth/login', (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) return res.status(400).json({ message: 'Логин и пароль обязательны' });
  const user = users[login];
  if (!user || user.password !== password) return res.status(401).json({ message: 'Неверный логин или пароль' });
  const { accessToken, refreshToken } = generateTokens(user.id);
  res.json({ accessToken, refreshToken });
});

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) return res.status(400).json({ message: 'Refresh token обязателен' });
  const tokenData = refreshTokens.get(token);
  if (!tokenData || tokenData.expiresAt < Date.now()) return res.status(401).json({ message: 'Недействительный или истекший refresh token' });
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(tokenData.userId);
  refreshTokens.delete(token);
  res.json({ accessToken, refreshToken: newRefreshToken });
});

app.get('/api/balance', (req, res) => {
  const userId = verifyToken(req.headers.authorization);
  if (!userId) return res.status(401).json({ message: 'Недействительный токен' });
  const user = Object.values(users).find(u => u.id === userId);
  if (!user) return res.status(404).json({ message: 'Пользователь не найден' });
  res.json({ balance: user.balance });
});

app.post('/api/balance/top-up', (req, res) => {
  const userId = verifyToken(req.headers.authorization);
  if (!userId) return res.status(401).json({ message: 'Недействительный токен' });
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ message: 'Сумма должна быть больше нуля' });
  const user = Object.values(users).find(u => u.id === userId);
  if (!user) return res.status(404).json({ message: 'Пользователь не найден' });
  user.balance += parseFloat(amount);
  const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  res.json({ balance: user.balance, transactionId });
});

app.listen(PORT, () => {
  console.log(`Mock server: http://localhost:${PORT}`);
  console.log(`Учётки: test@example.com / password123; admin@example.com / admin123`);
});
