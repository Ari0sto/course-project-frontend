import React, { useContext } from 'react';
import { Box, Typography, Button, TextField, InputAdornment, Avatar} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

// 1. Импорт контекст
import { AuthContext } from '../context/AuthContext';

// 2. новый пропс onOpenAuthModal
interface HeaderProps {
  searchQuery: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenAuthModal: () => void;
  onOpenAdminModal: () => void; // пропс для открытия админ-модалки
}

export default function Header({ searchQuery, onSearchChange, onOpenAuthModal, onOpenAdminModal }: HeaderProps) {
  // 3. Достаем данные пользователя из контекста
  const { user, logout } = useContext(AuthContext);

  return (
    <Box sx={{ width: '100%', backgroundColor: '#000000', borderBottom: '2px solid', borderColor: 'primary.main', display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ 
        maxWidth: '1400px', width: '100%', px: { xs: 2, md: 4 }, py: 2, 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', md: '1fr auto 1fr' }, 
        alignItems: 'center', 
        gap: 2 
      }}>
        
        {/* ЛЕВАЯ КОЛОНКА: Логотип */}
        <Box sx={{ display: 'flex', justifyContent: { xs: 'center', md: 'flex-start' } }}>
          <Box component="img" src="/logo_l.png" alt="CARS HUB Logo" sx={{ height: { xs: '60px', md: '100px' }, width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }} />
        </Box>
        
        {/* ЦЕНТРАЛЬНАЯ КОЛОНКА: Поиск */}
        <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          <TextField 
            variant="outlined" 
            placeholder="Пошук..." 
            value={searchQuery} 
            onChange={onSearchChange} 
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="primary"/></InputAdornment> }} 
            size="small"
            sx={{ 
              width: { xs: '100%', md: '450px' }, 
              backgroundColor: '#1E1E1E', 
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.15)' },
                '&:hover fieldset': { borderColor: 'primary.main' },
              }
            }}
          />
        </Box>

        {/* ПРАВАЯ КОЛОНКА: Авторизация */}
        <Box sx={{ display: 'flex', justifyContent: { xs: 'center', md: 'flex-end' }, alignItems: 'center', gap: 2 }}>
          {user ? (
            <>
              {/* Круглая аватарка пользователя */}
              <Avatar 
                src={user.avatarUrl || undefined} 
                sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontWeight: 'bold' }}
              >
                {!user.avatarUrl && user.email.charAt(0).toUpperCase()}
              </Avatar>

              {/* Информация о пользователе (скрыто на мобилках для экономии места) */}
              <Box sx={{ textAlign: 'right', display: { xs: 'none', lg: 'block' } }}>
                <Typography variant="body2" color="text.secondary" fontWeight="bold">
                  {user.email.split('@')[0]}
                </Typography>
                <Typography variant="caption" color="primary">
                  Роль: {user.role}
                </Typography>
              </Box>

              {/* Кнопка Админа */}
              {user.role === 'Admin' && (
                <Button variant="contained" color="success" size="small" onClick={onOpenAdminModal}>
                  Адмін-панель
                </Button>
              )}

              {/* Кнопка Выхода */}
              <Button variant="outlined" color="error" size="small" onClick={logout}>
                Вийти
              </Button>
            </>
          ) : (
            /* Кнопка Входа для гостей */
            <Button variant="contained" color="primary" size="small" onClick={onOpenAuthModal}>
              Увійти
            </Button>
          )}
        </Box>

      </Box>
    </Box>
  );
}