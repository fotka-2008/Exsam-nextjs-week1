const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function validateRegisterBody(body) {
  const errors = [];
  !isNonEmptyString(body.name) && errors.push('Имя обязательно');
  !EMAIL_REGEX.test(String(body.email ?? '').trim()) && errors.push('Введите корректный email');
  String(body.password ?? '').length < 6 && errors.push('Пароль должен содержать не менее 6 символов');
  return errors;
}

export function validateLoginBody(body) {
  const errors = [];
  !EMAIL_REGEX.test(String(body.email ?? '').trim()) && errors.push('Введите корректный email');
  !isNonEmptyString(body.password) && errors.push('Введите пароль');
  return errors;
}

export function validateProfileBody(body) {
  const errors = [];
  !isNonEmptyString(body.name) && errors.push('Имя обязательно');
  return errors;
}

export function validateMovieBody(body) {
  const errors = [];
  !isNonEmptyString(body.title) && errors.push('Название фильма обязательно');
  !isNonEmptyString(body.description) && errors.push('Описание фильма обязательно');
  const duration = Number(body.durationMinutes);
  !isPositiveNumber(duration) && errors.push('Укажите корректную продолжительность');
  const genres = Array.isArray(body.genres) ? body.genres.filter(isNonEmptyString) : [];
  genres.length === 0 && errors.push('Укажите хотя бы один жанр');
  return errors;
}

export function validateCinemaBody(body) {
  const errors = [];
  !isNonEmptyString(body.name) && errors.push('Название кинотеатра обязательно');
  !isNonEmptyString(body.city) && errors.push('Укажите город');
  !isNonEmptyString(body.address) && errors.push('Укажите адрес');
  return errors;
}

export function validateHallBody(body) {
  const errors = [];
  !isNonEmptyString(body.cinemaId) && errors.push('Выберите кинотеатр');
  !isNonEmptyString(body.name) && errors.push('Название зала обязательно');
  const rows = Number(body.rows);
  const seatsPerRow = Number(body.seatsPerRow);
  const badRows = !Number.isInteger(rows) ? true : rows < 2 ? true : rows > 20;
  const badSeats = !Number.isInteger(seatsPerRow) ? true : seatsPerRow < 4 ? true : seatsPerRow > 24;
  badRows && errors.push('Количество рядов должно быть от 2 до 20');
  badSeats && errors.push('Количество мест в ряду должно быть от 4 до 24');
  return errors;
}

export function validateSessionBody(body) {
  const errors = [];
  !isNonEmptyString(body.movieId) && errors.push('Выберите фильм');
  !isNonEmptyString(body.hallId) && errors.push('Выберите зал');
  !DATE_REGEX.test(String(body.date ?? '')) && errors.push('Дата должна быть в формате YYYY-MM-DD');
  !TIME_REGEX.test(String(body.time ?? '')) && errors.push('Время должно быть в формате HH:MM');
  const price = Number(body.price);
  !isPositiveNumber(price) && errors.push('Укажите корректную цену билета');
  return errors;
}

export function validateBookingBody(body) {
  const errors = [];
  !isNonEmptyString(body.sessionId) && errors.push('Выберите сеанс');
  const seats = Array.isArray(body.seats) ? body.seats : [];
  seats.length === 0 && errors.push('Выберите хотя бы одно место');
  seats.length > 10 && errors.push('Максимум 10 мест за одно бронирование');
  !isNonEmptyString(body.customerName) && errors.push('Укажите имя');
  !EMAIL_REGEX.test(String(body.customerEmail ?? '').trim()) && errors.push('Укажите корректный email');
  !isNonEmptyString(body.customerPhone) && errors.push('Укажите номер телефона');
  return errors;
}
