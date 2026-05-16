import { useState, useContext } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, TextField, Button, 
  Box, Typography, Alert, Avatar, IconButton, Stack 
} from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import CloseIcon from '@mui/icons-material/Close';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function AuthModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { login } = useContext(AuthContext);
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Стейты для аватарки
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Обработчик выбора файла
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      // Создаем временную ссылку для предпросмотра картинки
      setAvatarPreview(URL.createObjectURL(file)); 
    }
  };

  const handleClose = () => {
    setError('');
    setAvatarFile(null);
    setAvatarPreview(null);
    onClose();
  };

  const handleSubmit = async () => {
    setError('');
    try {
      if (isLoginMode) {
        // Логин (JSON)
        const response = await api.post('/auth/login', { email, password });
        login(response.data.token);
        handleClose();
      } else {
        // Регистрация с файлом (Используем FormData вместо JSON)
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        formData.append('role', 'User');
        
        if (avatarFile) {
          formData.append('avatar', avatarFile); // Это поле поймает .NET и отправит в S3
        }

        // Запрос на регистрацию с заголовком multipart/form-data
        await api.post('/auth/register', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        setIsLoginMode(true);
        setAvatarFile(null);
        setAvatarPreview(null);
        setError('Реєстрація успішна! Тепер увійдіть.');
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (Array.isArray(data)) {
        setError(data.map((e: any) => e.description).join(' '));
      } else if (data?.message) {
        setError(data.message);
      } else if (typeof data === 'string') {
        setError(data);
      } else {
        setError('Помилка авторизації. Перевірте введені дані.');
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="bold">
          {isLoginMode ? 'Вхід' : 'Реєстрація'}
        </Typography>
        <IconButton onClick={handleClose} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
          {error && <Alert severity={error.includes('успішна') ? 'success' : 'error'}>{error}</Alert>}
          
          {/* БЛОК ЗАГРУЗКИ АВАТАРКИ (Только для регистрации) */}
          {!isLoginMode && (
            <Stack alignItems="center" spacing={1}>
              <Box sx={{ position: 'relative' }}>
                <Avatar 
                  src={avatarPreview || undefined} 
                  sx={{ width: 80, height: 80, bgcolor: 'background.paper', border: '2px dashed gray' }}
                >
                  {!avatarPreview && <PhotoCamera fontSize="large" color="action" />}
                </Avatar>
                
                {/* Скрытый инпут для файла */}
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="avatar-upload-file"
                  type="file"
                  onChange={handleFileChange}
                />
                
                {/* Кнопка-триггер, которая кликает по скрытому инпуту */}
                <label htmlFor="avatar-upload-file" style={{ position: 'absolute', bottom: -10, right: -10 }}>
                  <IconButton color="primary" component="span" sx={{ bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.default' } }}>
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                </label>
              </Box>
              <Typography variant="caption" color="text.secondary">
                {avatarFile ? 'Фото обрано' : 'Завантажте аватар'}
              </Typography>
            </Stack>
          )}

          <TextField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} fullWidth />
          <TextField label="Пароль" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth />
          
          <Button variant="contained" size="large" onClick={handleSubmit} fullWidth sx={{ fontWeight: 'bold', mt: 1 }}>
            {isLoginMode ? 'Увійти' : 'Зареєструватися'}
          </Button>

          <Typography variant="body2" textAlign="center" sx={{ cursor: 'pointer', color: 'text.secondary', '&:hover': { color: 'primary.main' } }} onClick={() => { setIsLoginMode(!isLoginMode); setError(''); setAvatarPreview(null); setAvatarFile(null); }}>
            {isLoginMode ? 'Немає акаунту? ' : 'Вже є акаунт? '}
            <span style={{ fontWeight: 'bold' }}>{isLoginMode ? 'Створити' : 'Увійти'}</span>
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}