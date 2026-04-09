import { useState, useContext } from 'react';
import { Dialog, DialogTitle, DialogContent, TextField, Button, Box, Typography, Alert } from '@mui/material';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function AuthModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { login } = useContext(AuthContext);
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    try {
      if (isLoginMode) {
        // Запрос на логин
        const response = await api.post('/auth/login', { email, password });
        login(response.data.token); // Сохраняем токен в контекст
        onClose(); // Закрываем модалку
      } else {
        // Запрос на регистрацию (по умолчанию регаем как User)
        await api.post('/auth/register', { email, password, role: 'User' });
        setIsLoginMode(true); // После успешной реги перекидываем на логин
        setError('Реєстрація успішна! Тепер увійдіть.');
      }
    } catch (err: any) {
      const data = err.response?.data;

      // 1. Если C# вернул массив ошибок (как при регистрации)
      if (Array.isArray(data)) {
        // Достаем все описания (description) и склеиваем их в одну строку
        const errorMessages = data.map((e: any) => e.description).join(' ');
        setError(errorMessages);
      } 
      // 2. Если пришла стандартная ошибка с сообщением
      else if (data?.message) {
        setError(data.message);
      } 
      // 3. Если пришел просто текст (например, от метода Login)
      else if (typeof data === 'string') {
        setError(data);
      } 
      // 4. На крайний случай
      else {
        setError('Помилка авторизації. Перевірте введені дані.');
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{isLoginMode ? 'Вхід' : 'Реєстрація'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {error && <Alert severity={error.includes('успішна') ? 'success' : 'error'}>{error}</Alert>}
          
          <TextField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} fullWidth />
          <TextField label="Пароль" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth />
          
          <Button variant="contained" onClick={handleSubmit} fullWidth>
            {isLoginMode ? 'Увійти' : 'Зареєструватися'}
          </Button>

          <Typography variant="body2" textAlign="center" sx={{ cursor: 'pointer', color: 'primary.main' }} onClick={() => { setIsLoginMode(!isLoginMode); setError(''); }}>
            {isLoginMode ? 'Немає акаунту? Реєстрація' : 'Вже є акаунт? Увійти'}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}