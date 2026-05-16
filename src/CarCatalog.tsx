import * as React from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Box, Typography, Grid, Pagination, CircularProgress } from '@mui/material';

import FavoriteIcon from '@mui/icons-material/Favorite'; 
import BalanceIcon from '@mui/icons-material/Balance';

// ИМПОРТ МОДАЛОК
import AuthModal from './components/AuthModal';
import AdminModal from './components/AdminModal'; // Импорт админки

// ИМПОРТ AXIOS
import api from './api/axios';

// ИМПОРТ КОНТЕКСТА АВТОРИЗАЦИИ
import { AuthContext } from './context/AuthContext';

import CarCard from './components/CarCard';
import Header from './components/Header';
import Modals from './components/Modals';
import FilterBar from './components/FilterBar';

const darkOrangeTheme = createTheme({
  palette: { mode: 'dark', background: { default: '#121212', paper: '#1E1E1E' }, primary: { main: '#FF6B00' } },
  shape: { borderRadius: 12 },
});

const ITEMS_PER_PAGE = 6;

const uniqueMarks = ["Mercedes-Benz", "BMW", "Jeep", "Toyota", "Land Rover", "Honda", "Nissan", "Volkswagen", "Tesla", "Kia", "Porsche", "Daewoo", "Ford", "ВАЗ", "Hyundai", "Skoda", "Subaru", "Citroen", "Renault", "Volvo"];
const uniqueTransmissions = ["Автомат", "Ручна / Механіка", "Варіатор", "Редуктор"];
const uniqueFuels = ["Дизель", "Бензин", "Газ пропан-бутан / Бензин", "Електро", "Гібрид (HEV)"];
const minDataYear = 2004;
const maxDataYear = 2023;

export default function CarCatalog() {
  // Получаем юзера из контекста
  const { user } = React.useContext(AuthContext);

  // СОСТОЯНИЯ ДЛЯ РАБОТЫ С API 
  const [cars, setCars] = React.useState<any[]>([]); 
  const [totalItems, setTotalItems] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  // Состояния для модальных окон (данные)
  const [favCarsData, setFavCarsData] = React.useState<any[]>([]);
  const [compCarsData, setCompCarsData] = React.useState<any[]>([]);

  // СОСТОЯНИЯ UI 
  const [page, setPage] = React.useState(1);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  // СТЕЙТЫ МОДАЛОК
  const [openFavModal, setOpenFavModal] = React.useState(false);
  const [openCompModal, setOpenCompModal] = React.useState(false);
  const [openAuthModal, setOpenAuthModal] = React.useState(false);
  const [openAdminModal, setOpenAdminModal] = React.useState(false); // ДОБАВЛЕНО: Стейт для админки

  // LOCAL STORAGE 
  const [favorites, setFavorites] = React.useState<number[]>(() => {
    const saved = localStorage.getItem('carsHub_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [compare, setCompare] = React.useState<number[]>(() => {
    const saved = localStorage.getItem('carsHub_compare');
    return saved ? JSON.parse(saved) : [];
  });

  React.useEffect(() => { localStorage.setItem('carsHub_favorites', JSON.stringify(favorites)); }, [favorites]);
  React.useEffect(() => { localStorage.setItem('carsHub_compare', JSON.stringify(compare)); }, [compare]);

  const toggleFavorite = (rawId: any) => { 
    const id = Number(rawId);
    setFavorites(prev => prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]); 
  };
  const toggleCompare = (rawId: any) => { 
    const id = Number(rawId);
    setCompare(prev => prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]); 
  };

  const handleDeleteCar = async (id: number) => {
    if (window.confirm("Ви впевнені, що хочете видалити це авто?")) {
      try {
        await api.delete(`/cars/${id}`);
        // Сразу убираем машину из интерфейса, чтобы не перезагружать страницу
        setCars(prevCars => prevCars.filter(car => car.id !== id));
      } catch (error) {
        console.error("Помилка видалення авто", error);
        alert("Помилка видалення авто. Перевірте консоль.");
      }
    }
  };

  // ФИЛЬТРЫ 
  const [markFilter, setMarkFilter] = React.useState<string>('Все');
  const [modelFilter, setModelFilter] = React.useState<string>('Все'); 
  const [transmissionFilter, setTransmissionFilter] = React.useState<string>('Все');
  const [fuelFilter, setFuelFilter] = React.useState<string>('Все');
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const [sortBy, setSortBy] = React.useState('price_asc'); 
  
  const [priceRange, setPriceRange] = React.useState<(number | string)[]>([0, 50000]);
  const [yearRange, setYearRange] = React.useState<(number | string)[]>([minDataYear, maxDataYear]); 

  // ОСНОВНОЙ ЗАПРОС К API 
  React.useEffect(() => {
    const fetchCars = async () => {
      setLoading(true);
      try {
        const params: any = {
          PageNumber: page,
          PageSize: ITEMS_PER_PAGE,
          SortBy: sortBy
        };

        if (searchQuery) params.SearchTerm = searchQuery;
        if (markFilter !== 'Все') params.Mark = markFilter;
        if (modelFilter !== 'Все') params.Model = modelFilter;
        if (fuelFilter !== 'Все') params.FuelType = fuelFilter;
        if (transmissionFilter !== 'Все') params.Transmission = transmissionFilter;
        
        params.MinPrice = priceRange[0];
        params.MaxPrice = priceRange[1];
        params.MinYear = yearRange[0];
        params.MaxYear = yearRange[1];

        const response = await api.get('/cars', { params });
        
        setCars(response.data.items);
        setTotalItems(response.data.totalItems);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error("Ошибка при загрузке данных:", error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchCars();
    }, 300);

    return () => clearTimeout(timeoutId);

  }, [page, markFilter, modelFilter, transmissionFilter, fuelFilter, searchQuery, sortBy, priceRange, yearRange]);


  // ЗАГРУЗКА ИЗБРАННЫХ МАШИН ДЛЯ МОДАЛКИ
  React.useEffect(() => {
    const fetchModalsData = async () => {
      try {
        if (openFavModal) {
            if (favorites.length > 0) {
                // 1. Добавлено .catch(() => null), чтобы ошибка одной машины (404) не ломала весь Promise.all
                const favPromises = favorites.map(id => api.get(`/cars/${id}`).catch(() => null));
                const favResponses = await Promise.all(favPromises);
                
                // 2. фильтр пустых (null) ответов
                const validCars = favResponses.filter(res => res !== null).map((res: any) => res.data);
                setFavCarsData(validCars);

                // 3. Авто-очистка: если найдены "мертвые" ID, удаляем их из стейта и LocalStorage
                if (validCars.length !== favorites.length) {
                    setFavorites(validCars.map((c: any) => c.id));
                }
            } else {
                setFavCarsData([]); 
            }
        }
        
        if (openCompModal) {
            if (compare.length > 0) {
                const compPromises = compare.map(id => api.get(`/cars/${id}`).catch(() => null));
                const compResponses = await Promise.all(compPromises);
                
                const validCars = compResponses.filter(res => res !== null).map((res: any) => res.data);
                setCompCarsData(validCars);

                if (validCars.length !== compare.length) {
                    setCompare(validCars.map((c: any) => c.id));
                }
            } else {
                setCompCarsData([]); 
            }
        }
      } catch(e) { 
        console.error("Помилка завантаження даних модалок:", e); 
      }
    };
    
    fetchModalsData();
  }, [openFavModal, openCompModal, favorites, compare]);


  // ОБРАБОТЧИКИ
  const handlePageChange = (_e: any, value: number) => { setPage(value); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const resetPage = () => setPage(1);

  const handleMarkChange = (e: any) => { setMarkFilter(e.target.value); setModelFilter('Все'); resetPage(); };
  const handleModelChange = (e: any) => { setModelFilter(e.target.value); resetPage(); };
  const handleTransmChange = (e: any) => { setTransmissionFilter(e.target.value); resetPage(); };
  const handleFuelChange = (e: any) => { setFuelFilter(e.target.value); resetPage(); };
  const handleSearchChange = (e: any) => { setSearchQuery(e.target.value); resetPage(); };
  const handleSortChange = (e: any) => { setSortBy(e.target.value); resetPage(); };
  const handlePriceSliderChange = (_e: Event, newValue: number | number[]) => { setPriceRange(newValue as number[]); resetPage(); };

  // Словарь марок и их моделей
  const markModelsMap: { [key: string]: string[] } = {
    "Mercedes-Benz": ["GLE-Class", "eVito", "G-Class", "S-Class"],
    "BMW": ["X5", "3 Series", "5 Series"],
    "Jeep": ["Cherokee", "Grand Cherokee"],
    "Toyota": ["Highlander", "Camry"],
    "Land Rover": ["Discovery"],
    "Honda": ["CR-V", "M-NV"],
    "Nissan": ["Juke"],
    "Volkswagen": ["Touareg", "Tiguan", "Golf Plus"],
    "Tesla": ["Model Y"],
    "Kia": ["Sorento", "EV6"],
    "Porsche": ["Macan"],
    "Daewoo": ["Lanos"],
    "Ford": ["Kuga", "Tourneo Connect", "Focus"],
    "ВАЗ": ["2115 Samara"],
    "Hyundai": ["Ioniq", "Elantra", "Accent"],
    "Skoda": ["Octavia"],
    "Subaru": ["Forester", "Outback"],
    "Citroen": ["Berlingo"],
    "Renault": ["Megane"],
    "Volvo": ["V50"]
  };

  const availableModels = React.useMemo(() => {
    if (markFilter === 'Все') return [];
    return markModelsMap[markFilter] || [];
  }, [markFilter]);

  const handlePriceInput = (idx: number) => (e: React.ChangeEvent<HTMLInputElement>) => { 
    let val: number | string = e.target.value;
    if (val !== '') { val = Number(val); if (val < 0) val = Math.abs(val); }
    const r = [...priceRange]; r[idx] = val; 
    setPriceRange(r); resetPage(); 
  };

  const handleYearInput = (idx: number) => (e: React.ChangeEvent<HTMLInputElement>) => { 
    let val: number | string = e.target.value;
    if (val !== '') { val = Number(val); if (val < 0) val = Math.abs(val); if (val > maxDataYear) val = maxDataYear; }
    const r = [...yearRange]; r[idx] = val; 
    setYearRange(r); resetPage(); 
  };

  const handlePriceBlur = () => { 
    let min = Number(priceRange[0]) || 0; let max = Number(priceRange[1]) || 50000;
    if (min > max) [min, max] = [max, min]; setPriceRange([min, max]); 
  };

  const handleYearBlur = () => { 
    let min = Number(yearRange[0]); let max = Number(yearRange[1]);
    if (!min || min < minDataYear) min = minDataYear; if (!max || max > maxDataYear) max = maxDataYear;
    if (min > max) [min, max] = [max, min]; setYearRange([min, max]); 
  };

  const handleResetFilters = () => {
    setMarkFilter('Все'); setModelFilter('Все'); setTransmissionFilter('Все'); setFuelFilter('Все');
    setSearchQuery(''); setSortBy('price_asc'); 
    setPriceRange([0, 50000]); setYearRange([minDataYear, maxDataYear]); setPage(1);
  };


  return (
    <ThemeProvider theme={darkOrangeTheme}>
      <CssBaseline />
      
      <Header 
        searchQuery={searchQuery} 
        onSearchChange={handleSearchChange} 
        onOpenAuthModal={() => setOpenAuthModal(true)} 
        onOpenAdminModal={() => setOpenAdminModal(true)}
      />

      <Box sx={{ px: { xs: 2, md: 4 }, py: 3, minHeight: '100vh', maxWidth: '1400px', margin: '0 auto' }}>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="subtitle1" color="text.secondary">Знайдено {totalItems} лотів</Typography>

          {/*ЭТОТ БЛОК ВИДЕН ТОЛЬКО ЕСЛИ ПОЛЬЗОВАТЕЛЬ АВТОРИЗОВАН */}
          {user && (
            <Box sx={{ display: 'flex', gap: { xs: 2, md: 4 }, alignItems: 'center' }}>
              <Box onClick={() => setOpenFavModal(true)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', transition: '0.2s', '&:hover': { color: 'primary.main' } }}>
                <FavoriteIcon fontSize="small" sx={{ mr: 1, color: favorites.length > 0 ? 'primary.main' : 'text.secondary' }} />
                <Typography variant="body2" fontWeight="bold">Обрані лоти ({favorites.length})</Typography>
              </Box>

              <Box onClick={() => setOpenCompModal(true)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', transition: '0.2s', '&:hover': { color: 'primary.main' } }}>
                <BalanceIcon fontSize="small" sx={{ mr: 1, color: compare.length > 0 ? 'primary.main' : 'text.secondary' }} />
                <Typography variant="body2" fontWeight="bold">Порівняння ({compare.length})</Typography>
              </Box>
            </Box>
          )}
        </Box>

        <FilterBar 
          markFilter={markFilter} handleMarkChange={handleMarkChange} uniqueMarks={uniqueMarks}
          modelFilter={modelFilter} handleModelChange={handleModelChange} availableModels={availableModels}
          sortBy={sortBy} handleSortChange={handleSortChange}
          showAdvanced={showAdvanced} setShowAdvanced={setShowAdvanced} handleResetFilters={handleResetFilters}
          transmissionFilter={transmissionFilter} handleTransmChange={handleTransmChange} uniqueTransmissions={uniqueTransmissions}
          fuelFilter={fuelFilter} handleFuelChange={handleFuelChange} uniqueFuels={uniqueFuels}
          yearRange={yearRange} handleYearInput={handleYearInput} handleYearBlur={handleYearBlur} minDataYear={minDataYear} maxDataYear={maxDataYear}
          priceRange={priceRange} handlePriceInput={handlePriceInput} handlePriceBlur={handlePriceBlur} handlePriceSliderChange={handlePriceSliderChange}
        />

        {loading ? (
            <Box display="flex" justifyContent="center" mt={10}>
                <CircularProgress color="primary" />
            </Box>
        ) : cars.length === 0 ? (
          <Typography variant="h5" color="text.secondary" textAlign="center" sx={{ mt: 10 }}>За вашими параметрами нічого не знайдено</Typography>
        ) : (
          <Grid container spacing={3}>
            {cars.map((car) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={car.id}>
                <CarCard 
                  car={car} 
                  isFavorite={favorites.includes(car.id)} 
                  isCompared={compare.includes(car.id)} 
                  onToggleFavorite={toggleFavorite} 
                  onToggleCompare={toggleCompare}
                  onDelete={handleDeleteCar}
                />
              </Grid>
            ))}
          </Grid>
        )}

        {totalPages > 1 && (
          <Box display="flex" justifyContent="center" mt={6} pb={4}>
            <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" size="large" />
          </Box>
        )}
      </Box>

      {/* МОДАЛКИ */}
      <Modals 
        openFavModal={openFavModal} setOpenFavModal={setOpenFavModal}
        openCompModal={openCompModal} setOpenCompModal={setOpenCompModal}
        favCarsData={favCarsData} compCarsData={compCarsData}
        toggleFavorite={toggleFavorite} toggleCompare={toggleCompare}
      />

      <AuthModal 
        open={openAuthModal} 
        onClose={() => setOpenAuthModal(false)} 
      />

      {/* Вызов админ-модалки */}
      <AdminModal 
        open={openAdminModal} 
        onClose={() => setOpenAdminModal(false)} 
      />

    </ThemeProvider>
  );
}