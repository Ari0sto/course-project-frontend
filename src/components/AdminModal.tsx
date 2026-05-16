import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, Box, Tab, Tabs, Typography, TextField, Button, Grid, Alert, Stack } from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import api from '../api/axios';

export default function AdminModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const [tabIndex, setTabIndex] = useState(0);
  const [logs, setLogs] = useState<any[]>([]);
  const [message, setMessage] = useState({ text: '', type: 'info' });

  // 1. Стейт для файла
  const [carImage, setCarImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [newCar, setNewCar] = useState({
    markName: '', modelName: '', year: 2020, priceUSD: '', 
    mileage: '', city: '', transmission: 'Автомат', 
    fuelAndVolume: 'Бензин', drive: 'Передній'
  });

  useEffect(() => {
    if (tabIndex === 1 && open) {
      api.get('/actionlogs')
         .then(res => setLogs(res.data))
         .catch(err => console.error("Помилка завантаження логів", err));
    }
  }, [tabIndex, open]);

  // 2. Обработчик выбора файла
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCarImage(file);
      setImagePreview(URL.createObjectURL(file)); // Создание временной ссылки для предпросмотра картинки
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCar({ ...newCar, [e.target.name]: e.target.value });
  };

  const handleCreateCar = async () => {
    setMessage({ text: '', type: 'info' });
    
    if (!carImage) {
      setMessage({ text: 'Будь ласка, завантажте фото автомобіля', type: 'error' });
      return;
    }

    try {
      // 3. FormData для отправки файла + данных
      const formData = new FormData();
      formData.append('markName', newCar.markName);
      formData.append('modelName', newCar.modelName);
      formData.append('year', newCar.year.toString());
      formData.append('priceUSD', newCar.priceUSD);
      formData.append('priceUAH', (Number(newCar.priceUSD) * 40).toString());
      formData.append('mileage', newCar.mileage);
      formData.append('city', newCar.city);
      formData.append('transmission', newCar.transmission);
      formData.append('fuelAndVolume', newCar.fuelAndVolume);
      formData.append('drive', newCar.drive);
      formData.append('vinVerified', 'true');
      
      // Добавление файла в FormData
      formData.append('imageFile', carImage); 

      await api.post('/cars', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage({ text: 'Авто успішно додано!', type: 'success' });
      
      // Очистка формы после успешного добавления
      setNewCar({ markName: '', modelName: '', year: 2020, priceUSD: '', mileage: '', city: '', transmission: 'Автомат', fuelAndVolume: 'Бензин', drive: 'Передній' });
      setCarImage(null);
      setImagePreview(null);
    } catch (err: any) {
      setMessage({ text: 'Помилка при додаванні: ' + (err.response?.data || err.message), type: 'error' });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: '#1E1E1E', borderBottom: '1px solid #FF6B00', color: 'white' }}>
        Панель Адміністратора
      </DialogTitle>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#121212' }}>
        <Tabs value={tabIndex} onChange={(_e, val) => setTabIndex(val)} textColor="primary" indicatorColor="primary">
          <Tab label="Додати авто" sx={{ color: 'white' }} />
          <Tab label="Журнал дій (Логи)" sx={{ color: 'white' }} />
        </Tabs>
      </Box>

      <DialogContent sx={{ bgcolor: '#121212', minHeight: '450px' }}>
        {message.text && (
            <Alert severity={message.type as any} sx={{ mb: 2 }}>{message.text}</Alert>
        )}

        {tabIndex === 0 && (
          <Box sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              {/* Блок загрузки фото */}
              <Grid size={{ xs: 12 }}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2, p: 2, border: '1px dashed #333', borderRadius: 2 }}>
                  <Box 
                    sx={{ 
                      width: 120, height: 80, borderRadius: 1, bgcolor: '#1E1E1E', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' 
                    }}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <PhotoCamera color="disabled" />
                    )}
                  </Box>
                  <Box>
                    <input accept="image/*" style={{ display: 'none' }} id="car-photo-upload" type="file" onChange={handleFileChange} />
                    <label htmlFor="car-photo-upload">
                      <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>
                        Обрати фото
                      </Button>
                    </label>
                    <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                      {carImage ? carImage.name : "Файл не обрано"}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Марка" name="markName" value={newCar.markName} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Модель" name="modelName" value={newCar.modelName} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Рік" name="year" value={newCar.year} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Ціна (USD)" name="priceUSD" value={newCar.priceUSD} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth type="number" label="Пробіг (тис. км)" name="mileage" value={newCar.mileage} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Місто" name="city" value={newCar.city} onChange={handleChange} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Коробка" name="transmission" value={newCar.transmission} onChange={handleChange} /></Grid>
              
              <Grid size={{ xs: 12 }}>
                <Button variant="contained" color="success" fullWidth size="large" onClick={handleCreateCar} sx={{ mt: 2, fontWeight: 'bold' }}>
                  Створити лот
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {tabIndex === 1 && (
          <Box>
            {logs.length === 0 ? <Typography color="text.secondary">Логів немає</Typography> : (
              logs.map((log, i) => (
                <Box key={i} sx={{ p: 1, borderBottom: '1px solid #333' }}>
                  <Typography variant="caption" color="gray">
                    {new Date(log.timestamp).toLocaleString()} | {log.userEmail}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'white' }}>{log.details}</Typography>
                </Box>
              ))
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}