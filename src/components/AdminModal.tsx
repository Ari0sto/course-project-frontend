import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, Box, Tab, Tabs, Typography, TextField, Button, Grid, Alert } from '@mui/material';
import api from '../api/axios';

export default function AdminModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const [tabIndex, setTabIndex] = useState(0);
  const [logs, setLogs] = useState<any[]>([]);
  
  // Состояния для уведомлений
  const [message, setMessage] = useState({ text: '', type: 'info' });

  // Стейт для новой машины
  const [newCar, setNewCar] = useState({
    markName: '', modelName: '', year: 2020, priceUSD: '', 
    mileage: '', photoUrl: '', city: '', transmission: 'Автомат', 
    fuelAndVolume: 'Бензин', drive: 'Передній'
  });

  useEffect(() => {
    if (tabIndex === 1 && open) {
      api.get('/actionlogs')
         .then(res => setLogs(res.data))
         .catch(err => console.error("Помилка завантаження логів", err));
    }
  }, [tabIndex, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCar({ ...newCar, [e.target.name]: e.target.value });
  };

  const handleCreateCar = async () => {
    setMessage({ text: '', type: 'info' });
    try {
      // Подготавливаем данные (преобразуем строки в числа там, где нужно)
      const carData = {
        ...newCar,
        year: Number(newCar.year),
        priceUSD: Number(newCar.priceUSD),
        priceUAH: Number(newCar.priceUSD) * 40, // Примерная конвертация
        mileage: Number(newCar.mileage),
        vinVerified: true // Пусть админские тачки будут проверенными
      };

      await api.post('/cars', carData);
      setMessage({ text: 'Авто успішно додано!', type: 'success' });
      
      // Очищаем форму после успеха
      setNewCar({ markName: '', modelName: '', year: 2020, priceUSD: '', mileage: '', photoUrl: '', city: '', transmission: 'Автомат', fuelAndVolume: 'Бензин', drive: 'Передній' });
    } catch (err: any) {
      setMessage({ text: 'Помилка при додаванні: ' + (err.response?.data || err.message), type: 'error' });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: '#1E1E1E', borderBottom: '1px solid #FF6B00' }}>
        Панель Адміністратора
      </DialogTitle>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#121212' }}>
        <Tabs value={tabIndex} onChange={(_e, val) => setTabIndex(val)} textColor="primary" indicatorColor="primary">
          <Tab label="Додати авто" />
          <Tab label="Журнал дій (Логи)" />
        </Tabs>
      </Box>

      <DialogContent sx={{ bgcolor: '#121212', minHeight: '400px' }}>
        
        {message.text && (
            <Alert severity={message.type as any} sx={{ mb: 2 }}>{message.text}</Alert>
        )}

        {/* ВКЛАДКА 1: Форма добавления авто */}
        {tabIndex === 0 && (
          <Box>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Марка (напр. BMW)" name="markName" value={newCar.markName} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Модель (напр. X5)" name="modelName" value={newCar.modelName} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Рік" name="year" value={newCar.year} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Ціна (USD)" name="priceUSD" value={newCar.priceUSD} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Пробіг (тис. км)" name="mileage" value={newCar.mileage} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12 }}><TextField fullWidth label="URL Фотографії" name="photoUrl" value={newCar.photoUrl} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Місто" name="city" value={newCar.city} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Коробка (Автомат/Механіка)" name="transmission" value={newCar.transmission} onChange={handleChange} /></Grid>
              
              <Grid size={{ xs: 12 }}>
                <Button variant="contained" color="success" fullWidth size="large" onClick={handleCreateCar} sx={{ mt: 2 }}>
                  Створити лот
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* ВКЛАДКА 2: Логи */}
        {tabIndex === 1 && (
          <Box>
            {logs.length === 0 ? <Typography color="text.secondary">Логів немає</Typography> : (
              logs.map((log, i) => (
                <Box key={i} sx={{ p: 1, borderBottom: '1px solid #333' }}>
                  <Typography variant="caption" color="gray">
                    {new Date(log.timestamp).toLocaleString()} | {log.userEmail}
                  </Typography>
                  <Typography variant="body2">{log.details}</Typography>
                </Box>
              ))
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}