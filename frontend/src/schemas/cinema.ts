import { z } from 'zod';

export const movieSchema = z.object({
  title: z.string().trim().min(2, 'Введите название фильма'),
  originalTitle: z.string().trim().optional(),
  posterUrl: z.string().trim().min(1, 'Укажите ссылку или загрузите постер'),
  backdropUrl: z.string().trim().optional(),
  description: z.string().trim().min(10, 'Минимум 10 символов в описании'),
  genresText: z.string().trim().min(2, 'Укажите жанры через запятую'),
  category: z.string().trim().min(2, 'Выберите категорию'),
  durationMinutes: z.coerce.number().int().min(30, 'Минимум 30 мин').max(360, 'Максимум 360 мин'),
  ageRating: z.string().trim().min(2, 'Укажите возрастное ограничение'),
  rating: z.coerce.number().min(0, 'От 0').max(10, 'До 10'),
  country: z.string().trim().min(2, 'Укажите страну'),
  year: z.coerce.number().int().min(1950, 'От 1950').max(2035, 'До 2035'),
  director: z.string().trim().min(2, 'Укажите режиссёра'),
  castText: z.string().trim().optional(),
  trailerUrl: z.string().trim().optional(),
  releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат даты YYYY-MM-DD'),
  status: z.enum(['now_showing', 'coming_soon', 'archived']),
  formatsText: z.string().trim().min(2, 'Укажите форматы (например 3D, 2D)'),
  language: z.string().trim().min(2, 'Укажите язык'),
  isPopular: z.boolean(),
  isNew: z.boolean()
});

export const cinemaSchema = z.object({
  name: z.string().trim().min(2, 'Введите название кинотеатра'),
  city: z.string().trim().min(2, 'Введите город'),
  address: z.string().trim().min(4, 'Введите адрес'),
  phone: z.string().trim().min(6, 'Введите телефон'),
  workingHours: z.string().trim().min(4, 'Укажите график работы'),
  description: z.string().trim().min(5, 'Добавьте описание'),
  amenitiesText: z.string().trim().optional(),
  imageUrl: z.string().trim().optional()
});

export const hallSchema = z.object({
  cinemaId: z.string().trim().min(1, 'Выберите кинотеатр'),
  name: z.string().trim().min(2, 'Введите название зала'),
  format: z.string().trim().min(2, 'Укажите формат зала'),
  rows: z.coerce.number().int().min(2, 'От 2 рядов').max(20, 'До 20 рядов'),
  seatsPerRow: z.coerce.number().int().min(4, 'От 4 мест').max(24, 'До 24 мест'),
  vipRowsText: z.string().trim().optional(),
  aisleAfterSeatsText: z.string().trim().optional()
});

export const sessionSchema = z.object({
  movieId: z.string().trim().min(1, 'Выберите фильм'),
  hallId: z.string().trim().min(1, 'Выберите зал'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Выберите дату'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Укажите время HH:MM'),
  format: z.string().trim().min(2, 'Укажите формат'),
  price: z.coerce.number().min(10, 'Минимум 10 с.'),
  vipPrice: z.coerce.number().min(15, 'Минимум 15 с.'),
  language: z.string().trim().min(2, 'Укажите язык')
});

export const bookingCheckoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Введите ваше имя'),
  customerEmail: z.string().trim().email('Введите корректный email'),
  customerPhone: z.string().trim().min(7, 'Введите контактный телефон')
});

export type MovieFormValues = z.infer<typeof movieSchema>;
export type CinemaFormValues = z.infer<typeof cinemaSchema>;
export type HallFormValues = z.infer<typeof hallSchema>;
export type SessionFormValues = z.infer<typeof sessionSchema>;
export type BookingCheckoutValues = z.infer<typeof bookingCheckoutSchema>;
