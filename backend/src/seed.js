import crypto from 'node:crypto';
import { hashPassword } from './auth.js';

function formatOffsetDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialCinemaData() {
  const now = new Date().toISOString();

  const users = [
    {
      id: 'usr-admin-1',
      name: 'Администратор KinoLux',
      email: 'admin@kinolux.tj',
      phone: '+992 93 454 00 00',
      passwordHash: hashPassword('Admin123!'),
      role: 'admin',
      status: 'active',
      avatar: '',
      createdAt: now
    },
    {
      id: 'usr-demo-1',
      name: 'Фаридун Каримов',
      email: 'user@kinolux.tj',
      phone: '+992 90 123 45 67',
      passwordHash: hashPassword('User123!'),
      role: 'user',
      status: 'active',
      avatar: '',
      createdAt: now
    },
    {
      id: 'usr-demo-2',
      name: 'Хабиба Рахимова',
      email: 'habiba@kinolux.tj',
      phone: '+992 93 555 12 34',
      passwordHash: hashPassword('User123!'),
      role: 'user',
      status: 'active',
      avatar: '',
      createdAt: now
    },
    {
      id: 'usr-demo-3',
      name: 'Алишер Сафаров',
      email: 'ali@kinolux.tj',
      phone: '+992 98 777 44 11',
      passwordHash: hashPassword('User123!'),
      role: 'user',
      status: 'active',
      avatar: '',
      createdAt: now
    }
  ];

  const cinemas = [
    {
      id: 'cin-navruz',
      name: 'KinoLux — Кохи Навруз',
      city: 'Душанбе',
      address: 'пр. Исмоила Сомони, 14/2, Дворец «Кохи Навруз»',
      phone: '+992 93 454 00 00',
      workingHours: '09:00 — 01:00',
      description: 'Флагманский 3D-кинотеатр Таджикистана в сердце комплекса «Кохи Навруз». Лазерные проекторы 4K, звук Dolby Atmos, VIP-ложа и авторский кинобар.',
      amenities: ['4K Laser', 'Dolby Atmos', '3D', 'VIP Зал', 'Кинобар', 'Парковка'],
      imageUrl: '/posters/dune-echo.jpg',
      createdAt: now
    },
    {
      id: 'cin-mall',
      name: 'KinoLux — Душанбе Молл',
      city: 'Душанбе',
      address: 'ул. Дружбы Народов, 47, ТРЦ «Душанбе Молл», 3 этаж',
      phone: '+992 93 454 00 01',
      workingHours: '10:00 — 00:00',
      description: 'Современный мультиплекс с панорамным IMAX-экраном, эргономичными креслами и зоной развлечений для всей семьи.',
      amenities: ['IMAX', 'Dolby Digital', '3D', 'Кинобар', 'Семейная зона'],
      imageUrl: '/posters/shadow-protocol.jpg',
      createdAt: now
    },
    {
      id: 'cin-javonon',
      name: 'KinoLux — Джавонон',
      city: 'Худжанд',
      address: 'пр. Исмоила Сомони, 21, центр Худжанда',
      phone: '+992 92 777 00 25',
      workingHours: '09:30 — 23:30',
      description: 'Главный кинотеатр Согдийской области с премьерным залом повышенной комфортности и кристально чистым звуком.',
      amenities: ['3D', '2D HD', 'VIP Ряды', 'Кинобар'],
      imageUrl: '/posters/pamir-wings.jpg',
      createdAt: now
    }
  ];

  const halls = [
    {
      id: 'hall-navruz-1',
      cinemaId: 'cin-navruz',
      name: 'Зал 1 — Навруз Grand 3D',
      format: '3D / Dolby Atmos',
      rows: 8,
      seatsPerRow: 12,
      vipRows: [7, 8],
      aisleAfterSeats: [3, 9],
      createdAt: now
    },
    {
      id: 'hall-navruz-2',
      cinemaId: 'cin-navruz',
      name: 'Зал 2 — VIP Lounge',
      format: 'VIP 2D / 4K',
      rows: 5,
      seatsPerRow: 8,
      vipRows: [1, 2, 3, 4, 5],
      aisleAfterSeats: [4],
      createdAt: now
    },
    {
      id: 'hall-mall-1',
      cinemaId: 'cin-mall',
      name: 'Зал 1 — IMAX Laser',
      format: 'IMAX 3D',
      rows: 9,
      seatsPerRow: 14,
      vipRows: [8, 9],
      aisleAfterSeats: [3, 11],
      createdAt: now
    },
    {
      id: 'hall-mall-2',
      cinemaId: 'cin-mall',
      name: 'Зал 2 — Комфорт',
      format: '2D Digital',
      rows: 7,
      seatsPerRow: 10,
      vipRows: [7],
      aisleAfterSeats: [5],
      createdAt: now
    },
    {
      id: 'hall-javonon-1',
      cinemaId: 'cin-javonon',
      name: 'Премьерный Зал 3D',
      format: '3D / Dolby',
      rows: 7,
      seatsPerRow: 12,
      vipRows: [6, 7],
      aisleAfterSeats: [3, 9],
      createdAt: now
    }
  ];

  const movies = [
    {
      id: 'mov-dune-echo',
      title: 'Дюна: Эхо Вечности',
      originalTitle: 'Dune: Echo of Eternity',
      slug: 'dune-echo',
      posterUrl: '/posters/dune-echo.jpg',
      backdropUrl: '/posters/dune-echo.jpg',
      description: 'На далёкой пустынной планете пробуждается древний монолит, способный изменить судьбу всей галактики. Молодому стратегу предстоит объединить кочевые племена и вступить в финальную битву за свободу своего мира.',
      genres: ['Фантастика', 'Приключения', 'Боевик'],
      category: 'blockbuster',
      durationMinutes: 158,
      ageRating: '12+',
      rating: 8.9,
      country: 'США, Канада',
      year: 2026,
      director: 'Дени Вильнёв',
      cast: ['Тимоти Шаламе', 'Зендея', 'Ребекка Фергюсон', 'Хавьер Бардем'],
      trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
      releaseDate: formatOffsetDate(-10),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['IMAX 3D', '3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-shadow-protocol',
      title: 'Протокол Тени',
      originalTitle: 'Shadow Protocol',
      slug: 'shadow-protocol',
      posterUrl: '/posters/shadow-protocol.jpg',
      backdropUrl: '/posters/shadow-protocol.jpg',
      description: 'Бывший аналитик разведки оказывается в центре глобального заговора в неоновом мегаполисе будущего. У него есть всего 24 часа, чтобы остановить запуск автономного кибероружия и очистить своё имя.',
      genres: ['Боевик', 'Триллер', 'Фантастика'],
      category: 'action',
      durationMinutes: 132,
      ageRating: '16+',
      rating: 8.4,
      country: 'Великобритания, США',
      year: 2026,
      director: 'Кристофер МакКуорри',
      cast: ['Киану Ривз', 'Ана де Армас', 'Идрис Эльба'],
      trailerUrl: 'https://www.youtube.com/embed/qEVUtrk8_B4',
      releaseDate: formatOffsetDate(-5),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-pamir-wings',
      title: 'Крылья Памира',
      originalTitle: 'Wings of Pamir',
      slug: 'pamir-wings',
      posterUrl: '/posters/pamir-wings.jpg',
      backdropUrl: '/posters/pamir-wings.jpg',
      description: 'Вдохновляющая приключенческая драма о молодом пилоте и проводнике, которые отправляются через высочайшие перевалы Памира ради спасения высокогорной экспедиции. Невероятные пейзажи Таджикистана на большом экране.',
      genres: ['Драма', 'Приключения'],
      category: 'local',
      durationMinutes: 118,
      ageRating: '6+',
      rating: 9.1,
      country: 'Таджикистан',
      year: 2026,
      director: 'Носир Саидов',
      cast: ['Комрон Саидов', 'Мадина Акназарова', 'Далер Назаров'],
      trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
      releaseDate: formatOffsetDate(-3),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['2D', 'VIP 2D'],
      language: 'Русский / Таджикский',
      createdAt: now
    },
    {
      id: 'mov-cyber-odyssey',
      title: 'Кибер-Одиссея: Остров Света',
      originalTitle: 'Cyber Odyssey',
      slug: 'cyber-odyssey',
      posterUrl: '/posters/cyber-odyssey.jpg',
      backdropUrl: '/posters/cyber-odyssey.jpg',
      description: 'Юная изобретательница и её неуклюжий робот-помощник отправляются в головокружительное путешествие по парящим островам, чтобы вернуть свет в родной город. Идеальный семейный мультфильм для зрителей всех возрастов.',
      genres: ['Мультфильм', 'Семейный', 'Фантастика'],
      category: 'family',
      durationMinutes: 102,
      ageRating: '0+',
      rating: 8.7,
      country: 'США',
      year: 2026,
      director: 'Пит Доктер',
      cast: ['Озвучка: Полина Гагарина', 'Сергей Бурунов'],
      trailerUrl: 'https://www.youtube.com/embed/67vbA5ZJdKQ',
      releaseDate: formatOffsetDate(-14),
      status: 'now_showing',
      isPopular: true,
      isNew: false,
      formats: ['3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-dragon-citadel',
      title: 'Цитадель Огня',
      originalTitle: 'Citadel of Flame',
      slug: 'dragon-citadel',
      posterUrl: '/posters/dragon-citadel.jpg',
      backdropUrl: '/posters/dragon-citadel.jpg',
      description: 'Когда древний союз королевств рушится, последний хранитель клинка должен подняться на неприступную скалу Цитадели Огня, чтобы остановить бурю, грозящую поглотить весь континент.',
      genres: ['Фэнтези', 'Боевик', 'Приключения'],
      category: 'blockbuster',
      durationMinutes: 146,
      ageRating: '16+',
      rating: 8.5,
      country: 'Новая Зеландия, США',
      year: 2026,
      director: 'Мэтт Ривз',
      cast: ['Генри Кавилл', 'Флоренс Пью', 'Педро Паскаль'],
      trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
      releaseDate: formatOffsetDate(-7),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['IMAX 3D', '3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-samarkand-heist',
      title: 'Ограбление на Шёлковом пути',
      originalTitle: 'Silk Road Heist',
      slug: 'samarkand-heist',
      posterUrl: '/posters/samarkand-heist.jpg',
      backdropUrl: '/posters/samarkand-heist.jpg',
      description: 'Команда харизматичных иллюзионистов и гонщиков планирует дерзкое похищение легендарного артефакта из неприступной галереи восточного мегаполиса — но всё идёт не по плану с первой минуты.',
      genres: ['Комедия', 'Боевик', 'Криминал'],
      category: 'comedy',
      durationMinutes: 115,
      ageRating: '12+',
      rating: 8.1,
      country: 'Франция, ОАЭ',
      year: 2026,
      director: 'Гай Ричи',
      cast: ['Джейсон Стэйтем', 'Венсан Кассель', 'Марго Робби'],
      trailerUrl: 'https://www.youtube.com/embed/qEVUtrk8_B4',
      releaseDate: formatOffsetDate(-12),
      status: 'now_showing',
      isPopular: false,
      isNew: false,
      formats: ['2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-midnight-express',
      title: 'Полуночный экспресс',
      originalTitle: 'The Midnight Express Mystery',
      slug: 'midnight-express',
      posterUrl: '/posters/midnight-express.jpg',
      backdropUrl: '/posters/midnight-express.jpg',
      description: 'В заснеженных горах роскошный ночной поезд останавливается из-за лавины. Среди пассажиров исчезает загадочный дипломат, и каждый в вагоне оказывается под подозрением.',
      genres: ['Детектив', 'Триллер', 'Драма'],
      category: 'thriller',
      durationMinutes: 124,
      ageRating: '16+',
      rating: 8.3,
      country: 'Великобритания',
      year: 2026,
      director: 'Райан Джонсон',
      cast: ['Дэниел Крейг', 'Эмили Блант', 'Киллиан Мёрфи'],
      trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
      releaseDate: formatOffsetDate(-6),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['2D', 'VIP 2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-velvet-symphony',
      title: 'Бархатная симфония',
      originalTitle: 'Velvet Symphony',
      slug: 'velvet-symphony',
      posterUrl: '/posters/velvet-symphony.jpg',
      backdropUrl: '/posters/velvet-symphony.jpg',
      description: 'История страсти, соперничества и бессмертной музыки, разворачивающаяся за кулисами грандиозного оперного театра. Безупречная операторская работа и живой оркестровый саундтрек.',
      genres: ['Драма', 'Мелодрама', 'Музыка'],
      category: 'drama',
      durationMinutes: 129,
      ageRating: '12+',
      rating: 8.2,
      country: 'Италия, Франция',
      year: 2026,
      director: 'Паоло Соррентино',
      cast: ['Моника Беллуччи', 'Лука Маринелли', 'Леа Сейду'],
      trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
      releaseDate: formatOffsetDate(-20),
      status: 'now_showing',
      isPopular: false,
      isNew: false,
      formats: ['2D', 'VIP 2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-iron-velvet',
      title: 'Предел скорости',
      originalTitle: 'Apex Velocity',
      slug: 'iron-velvet',
      posterUrl: '/posters/iron-velvet.jpg',
      backdropUrl: '/posters/iron-velvet.jpg',
      description: 'Легендарный гонщик возвращается на ночной чемпионат Формулы, чтобы обучить дерзкого новичка и сразиться с непобедимой командой соперников под проливным дождём.',
      genres: ['Боевик', 'Спорт', 'Драма'],
      category: 'action',
      durationMinutes: 138,
      ageRating: '12+',
      rating: 8.6,
      country: 'США, Германия',
      year: 2026,
      director: 'Джозеф Косински',
      cast: ['Брэд Питт', 'Демсон Идрис', 'Керри Кондон'],
      trailerUrl: 'https://www.youtube.com/embed/qEVUtrk8_B4',
      releaseDate: formatOffsetDate(-2),
      status: 'now_showing',
      isPopular: true,
      isNew: true,
      formats: ['IMAX 3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-arctic-horizon',
      title: 'Арктический горизонт',
      originalTitle: 'Arctic Horizon',
      slug: 'arctic-horizon',
      posterUrl: '/posters/arctic-horizon.jpg',
      backdropUrl: '/posters/arctic-horizon.jpg',
      description: 'Полярная станция перехватывает таинственный сигнал из-подо льдов. Команда исследователей обнаруживает нечто, что заставляет пересмотреть историю человечества.',
      genres: ['Фантастика', 'Триллер'],
      category: 'scifi',
      durationMinutes: 126,
      ageRating: '16+',
      rating: 8.0,
      country: 'Норвегия, США',
      year: 2026,
      director: 'Алекс Гарленд',
      cast: ['Оскар Айзек', 'Джессика Честейн'],
      trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
      releaseDate: formatOffsetDate(12),
      status: 'coming_soon',
      isPopular: false,
      isNew: true,
      formats: ['IMAX 3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-starlight-academy',
      title: 'Академия Звёздного Света',
      originalTitle: 'Starlight Academy',
      slug: 'starlight-academy',
      posterUrl: '/posters/starlight-academy.jpg',
      backdropUrl: '/posters/starlight-academy.jpg',
      description: 'Волшебная музыкальная сказка о девочке, попавшей в небесную обсерваторию, где созвездия оживают и исполняют самые сокровенные мечты.',
      genres: ['Мультфильм', 'Фэнтези', 'Семейный'],
      category: 'family',
      durationMinutes: 98,
      ageRating: '0+',
      rating: 8.8,
      country: 'Япония, США',
      year: 2026,
      director: 'Макото Синкай',
      cast: ['Озвучка: Антон Шастун', 'Юлия Пересильд'],
      trailerUrl: 'https://www.youtube.com/embed/67vbA5ZJdKQ',
      releaseDate: formatOffsetDate(18),
      status: 'coming_soon',
      isPopular: true,
      isNew: true,
      formats: ['3D', '2D'],
      language: 'Русский',
      createdAt: now
    },
    {
      id: 'mov-whispering-woods',
      title: 'Шёпот древнего леса',
      originalTitle: 'Whispering Woods',
      slug: 'whispering-woods',
      posterUrl: '/posters/whispering-woods.jpg',
      backdropUrl: '/posters/whispering-woods.jpg',
      description: 'Группа документалистов отправляется в заброшенную горную деревню, где местные легенды о ночном фонаре оказываются пугающей реальностью.',
      genres: ['Ужасы', 'Мистика', 'Триллер'],
      category: 'horror',
      durationMinutes: 108,
      ageRating: '18+',
      rating: 7.9,
      country: 'США, Ирландия',
      year: 2026,
      director: 'Роберт Эггерс',
      cast: ['Аня Тейлор-Джой', 'Билл Скарсгард'],
      trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
      releaseDate: formatOffsetDate(25),
      status: 'coming_soon',
      isPopular: false,
      isNew: true,
      formats: ['2D'],
      language: 'Русский',
      createdAt: now
    }
  ];

  const dayOffsets = [0, 1, 2, 3, 4];
  const templates = [
    { movieId: 'mov-dune-echo', hallId: 'hall-navruz-1', cinemaId: 'cin-navruz', times: ['11:00', '14:30', '18:00', '21:15'], format: '3D', price: 55, vipPrice: 95 },
    { movieId: 'mov-dune-echo', hallId: 'hall-mall-1', cinemaId: 'cin-mall', times: ['12:15', '16:00', '19:45'], format: 'IMAX 3D', price: 70, vipPrice: 115 },
    { movieId: 'mov-shadow-protocol', hallId: 'hall-navruz-1', cinemaId: 'cin-navruz', times: ['13:00', '19:30', '22:30'], format: '2D', price: 45, vipPrice: 80 },
    { movieId: 'mov-shadow-protocol', hallId: 'hall-mall-2', cinemaId: 'cin-mall', times: ['15:20', '20:40'], format: '2D', price: 45, vipPrice: 75 },
    { movieId: 'mov-pamir-wings', hallId: 'hall-navruz-2', cinemaId: 'cin-navruz', times: ['12:00', '15:30', '18:45'], format: 'VIP 2D', price: 85, vipPrice: 110 },
    { movieId: 'mov-pamir-wings', hallId: 'hall-javonon-1', cinemaId: 'cin-javonon', times: ['11:30', '16:15', '19:30'], format: '2D', price: 40, vipPrice: 65 },
    { movieId: 'mov-cyber-odyssey', hallId: 'hall-mall-2', cinemaId: 'cin-mall', times: ['10:30', '13:15', '16:00'], format: '3D', price: 40, vipPrice: 70 },
    { movieId: 'mov-cyber-odyssey', hallId: 'hall-javonon-1', cinemaId: 'cin-javonon', times: ['10:00', '14:00'], format: '3D', price: 35, vipPrice: 60 },
    { movieId: 'mov-dragon-citadel', hallId: 'hall-mall-1', cinemaId: 'cin-mall', times: ['14:00', '18:15', '21:30'], format: 'IMAX 3D', price: 65, vipPrice: 110 },
    { movieId: 'mov-dragon-citadel', hallId: 'hall-navruz-1', cinemaId: 'cin-navruz', times: ['16:30', '20:15'], format: '3D', price: 55, vipPrice: 90 },
    { movieId: 'mov-samarkand-heist', hallId: 'hall-mall-2', cinemaId: 'cin-mall', times: ['17:45', '21:00'], format: '2D', price: 45, vipPrice: 75 },
    { movieId: 'mov-midnight-express', hallId: 'hall-navruz-2', cinemaId: 'cin-navruz', times: ['17:00', '20:30'], format: 'VIP 2D', price: 80, vipPrice: 105 },
    { movieId: 'mov-velvet-symphony', hallId: 'hall-navruz-2', cinemaId: 'cin-navruz', times: ['14:15', '19:15'], format: 'VIP 2D', price: 75, vipPrice: 100 },
    { movieId: 'mov-iron-velvet', hallId: 'hall-mall-1', cinemaId: 'cin-mall', times: ['11:15', '17:00', '22:00'], format: 'IMAX 3D', price: 65, vipPrice: 110 },
    { movieId: 'mov-iron-velvet', hallId: 'hall-javonon-1', cinemaId: 'cin-javonon', times: ['18:00', '21:10'], format: '2D', price: 45, vipPrice: 70 }
  ];

  const sessions = [];
  dayOffsets.forEach((offset) => {
    const date = formatOffsetDate(offset);
    templates.forEach((tpl, tplIndex) => {
      tpl.times.forEach((time, timeIndex) => {
        sessions.push({
          id: `ses-d${offset}-${tplIndex}-${timeIndex}`,
          movieId: tpl.movieId,
          cinemaId: tpl.cinemaId,
          hallId: tpl.hallId,
          date,
          time,
          format: tpl.format,
          price: tpl.price,
          vipPrice: tpl.vipPrice,
          language: 'Русский',
          createdAt: now
        });
      });
    });
  });

  const firstSession = sessions[0];
  const secondSession = sessions[4];
  const thirdSession = sessions[11];

  const bookings = [
    {
      id: 'bk-1001',
      bookingCode: 'KLX-849201',
      userId: 'usr-demo-1',
      customerName: 'Фаридун Каримов',
      customerEmail: 'user@kinolux.tj',
      customerPhone: '+992 90 123 45 67',
      sessionId: firstSession.id,
      movieId: firstSession.movieId,
      cinemaId: firstSession.cinemaId,
      hallId: firstSession.hallId,
      date: firstSession.date,
      time: firstSession.time,
      seats: [
        { seatId: 'R4-S5', row: 4, seat: 5, type: 'standard', price: firstSession.price },
        { seatId: 'R4-S6', row: 4, seat: 6, type: 'standard', price: firstSession.price }
      ],
      totalPrice: firstSession.price * 2,
      status: 'confirmed',
      createdAt: now
    },
    {
      id: 'bk-1002',
      bookingCode: 'KLX-739154',
      userId: 'usr-demo-2',
      customerName: 'Хабиба Рахимова',
      customerEmail: 'habiba@kinolux.tj',
      customerPhone: '+992 93 555 12 34',
      sessionId: firstSession.id,
      movieId: firstSession.movieId,
      cinemaId: firstSession.cinemaId,
      hallId: firstSession.hallId,
      date: firstSession.date,
      time: firstSession.time,
      seats: [
        { seatId: 'R7-S6', row: 7, seat: 6, type: 'vip', price: firstSession.vipPrice },
        { seatId: 'R7-S7', row: 7, seat: 7, type: 'vip', price: firstSession.vipPrice }
      ],
      totalPrice: firstSession.vipPrice * 2,
      status: 'confirmed',
      createdAt: now
    },
    {
      id: 'bk-1003',
      bookingCode: 'KLX-612048',
      userId: 'usr-demo-3',
      customerName: 'Алишер Сафаров',
      customerEmail: 'ali@kinolux.tj',
      customerPhone: '+992 98 777 44 11',
      sessionId: secondSession.id,
      movieId: secondSession.movieId,
      cinemaId: secondSession.cinemaId,
      hallId: secondSession.hallId,
      date: secondSession.date,
      time: secondSession.time,
      seats: [
        { seatId: 'R5-S7', row: 5, seat: 7, type: 'standard', price: secondSession.price },
        { seatId: 'R5-S8', row: 5, seat: 8, type: 'standard', price: secondSession.price },
        { seatId: 'R5-S9', row: 5, seat: 9, type: 'standard', price: secondSession.price }
      ],
      totalPrice: secondSession.price * 3,
      status: 'confirmed',
      createdAt: now
    },
    {
      id: 'bk-1004',
      bookingCode: 'KLX-501829',
      userId: 'usr-demo-1',
      customerName: 'Фаридун Каримов',
      customerEmail: 'user@kinolux.tj',
      customerPhone: '+992 90 123 45 67',
      sessionId: thirdSession.id,
      movieId: thirdSession.movieId,
      cinemaId: thirdSession.cinemaId,
      hallId: thirdSession.hallId,
      date: thirdSession.date,
      time: thirdSession.time,
      seats: [
        { seatId: 'R3-S4', row: 3, seat: 4, type: 'vip', price: thirdSession.vipPrice }
      ],
      totalPrice: thirdSession.vipPrice,
      status: 'confirmed',
      createdAt: now
    }
  ];

  const legacyUsers = [
    { id: 1, name: 'Habiba' },
    { id: 2, name: 'Ali' },
    { id: 3, name: 'Ahmad' }
  ];

  return {
    meta: { version: 1, seededAt: now, seedId: crypto.randomUUID() },
    users,
    legacyUsers,
    cinemas,
    halls,
    movies,
    sessions,
    bookings
  };
}
