import type { Movie } from '@/types/cinema';

export type Locale = 'ru' | 'tj' | 'en';

export const LANG_COOKIE_NAME = 'kinolux_lang';

export function parseLocale(raw: string | undefined | null): Locale {
  switch (String(raw ?? '').toLowerCase()) {
    case 'tj':
      return 'tj';
    case 'en':
      return 'en';
    default:
      return 'ru';
  }
}

export interface Dictionary {
  brandSub: string;
  nav: {
    afisha: string;
    schedule: string;
    catalog: string;
    popular: string;
    newReleases: string;
    cinemas: string;
    login: string;
    register: string;
    logout: string;
    admin: string;
    buyTicket: string;
    profile: string;
    myBookings: string;
    adminPanel: string;
    searchPlaceholder: string;
    searchTitle: string;
    searching: string;
    nothingFound: string;
    trailerPrefix: string;
  };
  hero: {
    nowShowingBadge: string;
    buyTicket: string;
    watchTrailer: string;
    allSessions: string;
  };
  home: {
    afishaTitle: string;
    afishaSub: string;
    fullSchedule: string;
    allCinemas: string;
    allFormats: string;
    noSessionsTitle: string;
    noSessionsSub: string;
    resetFilters: string;
    popularTitle: string;
    popularSub: string;
    allPopular: string;
    premieresBadge: string;
    comingSoonTitle: string;
    comingSoonSub: string;
    allNew: string;
    cinemasTitle: string;
    cinemasSub: string;
    moreHalls: string;
    viewSchedule: string;
    hallsCount: string;
    newBadge: string;
    chooseSession: string;
    premiereOn: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchInput: string;
    allStatuses: string;
    nowShowing: string;
    comingSoon: string;
    allFormats: string;
    sortDefault: string;
    sortRating: string;
    sortPopular: string;
    sortNewest: string;
    sortTitle: string;
    reset: string;
    allGenres: string;
    foundCount: string;
    updating: string;
    emptyTitle: string;
    emptySub: string;
    showAll: string;
    popularBadge: string;
    popularTitle: string;
    popularSub: string;
    newBadge: string;
    newTitle: string;
    newSub: string;
    upcomingBadge: string;
    upcomingSub: string;
  };
  detail: {
    genre: string;
    duration: string;
    countryLang: string;
    premiere: string;
    director: string;
    cast: string;
    chooseSession: string;
    fullCatalog: string;
    scheduleFor: string;
    scheduleSub: string;
    allCinemas: string;
    comingSoonNote: string;
    noSessionsDate: string;
    noSessionsHint: string;
    sessionsUnit: string;
    fromPrice: string;
    seatsLabel: string;
  };
  schedule: {
    title: string;
    subtitle: string;
    allCinemas: string;
    allMovies: string;
    anyTime: string;
    morning: string;
    afternoon: string;
    evening: string;
    allFormats: string;
    freeShort: string;
    emptyTitle: string;
    emptySub: string;
  };
  cinemasPage: {
    badge: string;
    title: string;
    subtitle: string;
    scheduleBtn: string;
    hallsLabel: string;
    seatsWord: string;
    rowsWord: string;
  };
  booking: {
    backToMovie: string;
    refreshMap: string;
    refreshing: string;
    standard: string;
    vipRow: string;
    screen: string;
    free: string;
    vip: string;
    selectedByYou: string;
    occupied: string;
    yourOrder: string;
    clear: string;
    emptyHint: string;
    rowWord: string;
    seatWord: string;
    total: string;
    ticketsShort: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    submitting: string;
    bookNow: string;
    loginPromptLink: string;
    loginPromptRest: string;
    instantGuarantee: string;
    confirmedBadge: string;
    ticketReadyTitle: string;
    ticketReadySub: string;
    eTicketHeader: string;
    bookingCode: string;
    cinema: string;
    hall: string;
    date: string;
    time: string;
    selectedSeats: string;
    status: string;
    viewer: string;
    totalCost: string;
    printTicket: string;
    myBookings: string;
    backHome: string;
  };
  auth: {
    loginTitle: string;
    loginSub: string;
    adminLoginTitle: string;
    adminLoginSub: string;
    registerTitle: string;
    registerSub: string;
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    loginBtn: string;
    adminLoginBtn: string;
    registerBtn: string;
    loggingIn: string;
    creatingAccount: string;
    noAccount: string;
    registerLink: string;
    adminLink: string;
    haveAccount: string;
    loginLink: string;
    backToSite: string;
  };
  profile: {
    badge: string;
    profileTab: string;
    bookingsTab: string;
    totalOrders: string;
    ticketsBought: string;
    totalSpent: string;
    personalData: string;
    newPasswordOpt: string;
    keepEmptyHint: string;
    saveChanges: string;
    saving: string;
    savedOk: string;
    myTicketsTitle: string;
    myTicketsSub: string;
    openHistory: string;
    historyTitle: string;
    emptyBookings: string;
    emptyBookingsSub: string;
    chooseSession: string;
    ticketCode: string;
    seatsPrefix: string;
    ticketBtn: string;
    cancelBtn: string;
    cancelling: string;
  };
  admin: {
    consoleSub: string;
    dashboard: string;
    movies: string;
    cinemasHalls: string;
    sessions: string;
    bookings: string;
    users: string;
    toSite: string;
    badge: string;
    overviewTitle: string;
    overviewSub: string;
    kpiMovies: string;
    kpiCinemas: string;
    kpiHalls: string;
    kpiSessions: string;
    kpiBookings: string;
    kpiUsers: string;
    kpiTickets: string;
    kpiRevenue: string;
    popularMovies: string;
    allMovies: string;
    recentBookings: string;
    allOrders: string;
    revenueChartTitle: string;
    revenueChartSub: string;
    statusChartTitle: string;
    statusChartSub: string;
  };
  footer: {
    desc: string;
    afishaCol: string;
    viewersCol: string;
    contactsCol: string;
    adminEntry: string;
    hours: string;
    rights: string;
    cities: string;
  };
  dates: {
    today: string;
    tomorrow: string;
    weekdays: string[];
    months: string[];
    hourShort: string;
    minShort: string;
    currency: string;
  };
  statuses: {
    confirmed: string;
    pending: string;
    completed: string;
    cancelled: string;
    now_showing: string;
    coming_soon: string;
    archived: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  ru: {
    brandSub: '3D Cinema • Душанбе',
    nav: {
      afisha: 'Афиша',
      schedule: 'Расписание',
      catalog: 'Каталог',
      popular: 'Популярное',
      newReleases: 'Новинки',
      cinemas: 'Кинотеатры',
      login: 'Войти',
      register: 'Регистрация',
      logout: 'Выйти',
      admin: 'Admin',
      buyTicket: 'Купить билет',
      profile: 'Личный кабинет',
      myBookings: 'Мои бронирования',
      adminPanel: 'Панель администратора',
      searchPlaceholder: 'Название фильма, жанр или режиссёр...',
      searchTitle: 'Поиск фильмов',
      searching: 'Поиск по афише...',
      nothingFound: 'Ничего не найдено',
      trailerPrefix: 'Трейлер'
    },
    hero: {
      nowShowingBadge: 'СЕЙЧАС В КИНО',
      buyTicket: 'Купить билет',
      watchTrailer: 'Смотреть трейлер',
      allSessions: 'Все сеансы'
    },
    home: {
      afishaTitle: 'Афиша кинотеатра',
      afishaSub: 'Выберите дату, кинотеатр и время сеанса — переход к выбору мест в один клик',
      fullSchedule: 'Полное расписание',
      allCinemas: 'Все кинотеатры KinoLux',
      allFormats: 'Все форматы',
      noSessionsTitle: 'Нет сеансов по выбранным фильтрам',
      noSessionsSub: 'Попробуйте выбрать другую дату, формат или показать все кинотеатры.',
      resetFilters: 'Сбросить фильтры',
      popularTitle: 'Популярное в KinoLux',
      popularSub: 'Хиты проката с самым высоким рейтингом зрителей',
      allPopular: 'Все популярные',
      premieresBadge: 'ПРЕМЬЕРЫ',
      comingSoonTitle: 'Скоро в кино',
      comingSoonSub: 'Самые ожидаемые премьеры ближайших недель',
      allNew: 'Все новинки',
      cinemasTitle: 'Кинотеатры сети KinoLux',
      cinemasSub: 'Лазерная проекция 4K, залы IMAX 3D и VIP-ложи в Душанбе и Худжанде',
      moreHalls: 'Подробнее о залах',
      viewSchedule: 'Смотреть расписание',
      hallsCount: 'зал(ов)',
      newBadge: 'НОВИНКА',
      chooseSession: 'Выбрать сеанс',
      premiereOn: 'Премьера'
    },
    catalog: {
      title: 'Каталог фильмов',
      subtitle: 'Поиск, фильтрация по жанрам, форматам и статусу проката в кинотеатрах KinoLux',
      searchInput: 'Найти фильм по названию, режиссёру или жанру...',
      allStatuses: 'Все статусы',
      nowShowing: 'Сейчас в кино',
      comingSoon: 'Скоро в кино',
      allFormats: 'Все форматы',
      sortDefault: 'По умолчанию',
      sortRating: 'По рейтингу',
      sortPopular: 'По популярности',
      sortNewest: 'Сначала новинки',
      sortTitle: 'По алфавиту',
      reset: 'Сбросить',
      allGenres: 'Все жанры',
      foundCount: 'Найдено фильмов:',
      updating: 'Обновление...',
      emptyTitle: 'Фильмы не найдены',
      emptySub: 'Попробуйте изменить поисковый запрос или сбросить фильтры каталога.',
      showAll: 'Показать все фильмы',
      popularBadge: 'ТОП ПРОКАТА',
      popularTitle: 'Популярные фильмы',
      popularSub: 'Самые востребованные картины и лидеры зрительских рейтингов',
      newBadge: 'СВЕЖИЕ ПРЕМЬЕРЫ',
      newTitle: 'Новинки кинопроката',
      newSub: 'Главные релизы этой недели на экранах KinoLux',
      upcomingBadge: 'АНОНСЫ',
      upcomingSub: 'Премьеры, которые появятся в расписании в ближайшее время'
    },
    detail: {
      genre: 'Жанр',
      duration: 'Продолжительность',
      countryLang: 'Страна и язык',
      premiere: 'Премьера',
      director: 'Режиссёр',
      cast: 'В ролях',
      chooseSession: 'Выбрать сеанс',
      fullCatalog: 'Весь каталог',
      scheduleFor: 'Расписание сеансов',
      scheduleSub: 'Выберите кинотеатр, дату и удобное время для выбора мест в зале',
      allCinemas: 'Все кинотеатры',
      comingSoonNote: 'Продажа билетов откроется ближе к дате премьеры',
      noSessionsDate: 'На выбранную дату сеансов нет',
      noSessionsHint: 'Попробуйте выбрать другую дату или другой кинотеатр сети KinoLux.',
      sessionsUnit: 'сеанс(ов)',
      fromPrice: 'от',
      seatsLabel: 'Места'
    },
    schedule: {
      title: 'Расписание сеансов',
      subtitle: 'Актуальная сетка показов по всем кинотеатрам KinoLux с мгновенным выбором мест',
      allCinemas: 'Все кинотеатры',
      allMovies: 'Все фильмы',
      anyTime: 'Любое время',
      morning: 'Утро',
      afternoon: 'День',
      evening: 'Вечер',
      allFormats: 'Все форматы',
      freeShort: 'св.',
      emptyTitle: 'Сеансы не найдены',
      emptySub: 'Попробуйте изменить дату, кинотеатр или время суток.'
    },
    cinemasPage: {
      badge: 'СЕТЬ КИНОТЕАТРОВ',
      title: 'Кинотеатры и залы KinoLux',
      subtitle: 'Современные кинокомплексы с кристальным звуком Dolby Atmos, экранами IMAX и уютными VIP-залами',
      scheduleBtn: 'Расписание сеансов',
      hallsLabel: 'Кинозалы',
      seatsWord: 'мест',
      rowsWord: 'рядов'
    },
    booking: {
      backToMovie: 'Назад к фильму',
      refreshMap: 'Обновить схему зала',
      refreshing: 'Обновление мест...',
      standard: 'Стандарт',
      vipRow: 'VIP ряд',
      screen: 'ЭКРАН',
      free: 'Свободно',
      vip: 'VIP',
      selectedByYou: 'Выбрано вами',
      occupied: 'Занято',
      yourOrder: 'Ваш заказ',
      clear: 'Очистить',
      emptyHint: 'Нажмите на свободные места на схеме зала, чтобы добавить билеты в заказ (до 10 мест).',
      rowWord: 'Ряд',
      seatWord: 'Место',
      total: 'Итого',
      ticketsShort: 'бил.',
      nameLabel: 'Ваше имя',
      emailLabel: 'Email для электронного билета',
      phoneLabel: 'Телефон',
      submitting: 'Оформляем бронирование...',
      bookNow: 'Забронировать',
      loginPromptLink: 'Войдите в аккаунт',
      loginPromptRest: ', чтобы видеть историю заказов в личном кабинете.',
      instantGuarantee: 'Мгновенная проверка доступности мест на сервере и электронный билет',
      confirmedBadge: 'Бронирование подтверждено',
      ticketReadyTitle: 'Ваш электронный билет готов!',
      ticketReadySub: 'Покажите код билета на входе в кинозал или на кассе KinoLux',
      eTicketHeader: 'KINOLUX 3D CINEMA • ЭЛЕКТРОННЫЙ БИЛЕТ',
      bookingCode: 'КОД БРОНИ',
      cinema: 'Кинотеатр',
      hall: 'Зал',
      date: 'Дата',
      time: 'Время сеанса',
      selectedSeats: 'Выбранные места',
      status: 'Статус',
      viewer: 'Зритель',
      totalCost: 'Итоговая стоимость',
      printTicket: 'Распечатать билет',
      myBookings: 'Мои бронирования',
      backHome: 'Вернуться на главную'
    },
    auth: {
      loginTitle: 'Вход в аккаунт',
      loginSub: 'Управляйте билетами и просматривайте историю бронирований',
      adminLoginTitle: 'Вход администратора',
      adminLoginSub: 'Доступ к управлению афишей, залами, сеансами и заказами',
      registerTitle: 'Регистрация зрителя',
      registerSub: 'Быстрое бронирование мест и доступ к истории ваших билетов',
      name: 'Имя и фамилия',
      email: 'Email',
      phone: 'Телефон',
      password: 'Пароль',
      confirmPassword: 'Повторите пароль',
      loginBtn: 'Войти',
      adminLoginBtn: 'Войти в Admin Panel',
      registerBtn: 'Зарегистрироваться',
      loggingIn: 'Выполняется вход...',
      creatingAccount: 'Создание аккаунта...',
      noAccount: 'Нет аккаунта?',
      registerLink: 'Зарегистрироваться',
      adminLink: 'Вход для администраторов',
      haveAccount: 'Уже есть аккаунт?',
      loginLink: 'Войти',
      backToSite: '← Вернуться на сайт кинотеатра'
    },
    profile: {
      badge: 'ЛИЧНЫЙ КАБИНЕТ',
      profileTab: 'Профиль',
      bookingsTab: 'История бронирований',
      totalOrders: 'Всего заказов',
      ticketsBought: 'Куплено билетов',
      totalSpent: 'Общая сумма',
      personalData: 'Личные данные',
      newPasswordOpt: 'Новый пароль (необязательно)',
      keepEmptyHint: 'Оставьте пустым, чтобы не менять',
      saveChanges: 'Сохранить изменения',
      saving: 'Сохранение...',
      savedOk: 'Данные профиля успешно обновлены',
      myTicketsTitle: 'Мои электронные билеты',
      myTicketsSub: 'Просмотр кодов бронирования, деталей сеансов и отмена билетов',
      openHistory: 'Открыть историю',
      historyTitle: 'История бронирований',
      emptyBookings: 'У вас пока нет бронирований',
      emptyBookingsSub: 'Выберите фильм из актуальной афиши и забронируйте лучшие места в зале.',
      chooseSession: 'Выбрать сеанс',
      ticketCode: 'Код билета',
      seatsPrefix: 'Места',
      ticketBtn: 'Билет',
      cancelBtn: 'Отменить',
      cancelling: 'Отмена...'
    },
    admin: {
      consoleSub: 'Admin Console',
      dashboard: 'Дашборд',
      movies: 'Фильмы',
      cinemasHalls: 'Кинотеатры и залы',
      sessions: 'Сеансы',
      bookings: 'Бронирования',
      users: 'Пользователи',
      toSite: 'На сайт кинотеатра',
      badge: 'ПАНЕЛЬ УПРАВЛЕНИЯ KINOLUX',
      overviewTitle: 'Обзор киносети',
      overviewSub: 'Живая статистика проката, заполняемости и выручки в реальном времени',
      kpiMovies: 'Фильмы',
      kpiCinemas: 'Кинотеатры',
      kpiHalls: 'Кинозалы',
      kpiSessions: 'Сеансы',
      kpiBookings: 'Бронирования',
      kpiUsers: 'Пользователи',
      kpiTickets: 'Продано билетов',
      kpiRevenue: 'Общая выручка',
      popularMovies: 'Популярные фильмы',
      allMovies: 'Все фильмы',
      recentBookings: 'Последние бронирования',
      allOrders: 'Все заказы',
      revenueChartTitle: 'Выручка и билеты по датам сеансов',
      revenueChartSub: 'Динамика продаж в сомони (TJS)',
      statusChartTitle: 'Статистика заказов по статусам',
      statusChartSub: 'Распределение всех бронирований'
    },
    footer: {
      desc: 'Премиальная сеть кинотеатров Таджикистана. Мировые премьеры в форматах IMAX 3D, Dolby Atmos и VIP Lounge с мгновенным онлайн-бронированием мест.',
      afishaCol: 'Киноафиша',
      viewersCol: 'Зрителям',
      contactsCol: 'Контакты',
      adminEntry: 'Вход для администратора',
      hours: 'Ежедневно: 09:00 — 01:00',
      rights: 'Все права защищены.',
      cities: 'Душанбе • Худжанд • Онлайн-касса билетов'
    },
    dates: {
      today: 'Сегодня',
      tomorrow: 'Завтра',
      weekdays: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
      months: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      hourShort: 'ч',
      minShort: 'мин',
      currency: 'с.'
    },
    statuses: {
      confirmed: 'Подтверждено',
      pending: 'Ожидает',
      completed: 'Завершено',
      cancelled: 'Отменено',
      now_showing: 'В прокате',
      coming_soon: 'Скоро в кино',
      archived: 'В архиве'
    }
  },
  tj: {
    brandSub: '3D Кинотеатр • Душанбе',
    nav: {
      afisha: 'Афиша',
      schedule: 'Ҷадвал',
      catalog: 'Каталог',
      popular: 'Машҳур',
      newReleases: 'Навгониҳо',
      cinemas: 'Кинотеатрҳо',
      login: 'Ворид шудан',
      register: 'Бақайдгирӣ',
      logout: 'Баромад',
      admin: 'Админ',
      buyTicket: 'Харидани чипта',
      profile: 'Кабинети шахсӣ',
      myBookings: 'Бронҳои ман',
      adminPanel: 'Панели маъмур',
      searchPlaceholder: 'Номи филм, жанр ё коргардон...',
      searchTitle: 'Ҷустуҷӯи филмҳо',
      searching: 'Ҷустуҷӯ дар афиша...',
      nothingFound: 'Ҳеҷ чиз ёфт нашуд',
      trailerPrefix: 'Трейлер'
    },
    hero: {
      nowShowingBadge: 'ҲОЗИР ДАР КИНО',
      buyTicket: 'Харидани чипта',
      watchTrailer: 'Дидани трейлер',
      allSessions: 'Ҳамаи сеансҳо'
    },
    home: {
      afishaTitle: 'Афишаи кинотеатр',
      afishaSub: 'Сана, кинотеатр ва вақти сеансро интихоб кунед — гузариш ба интихоби ҷой бо як пахш',
      fullSchedule: 'Ҷадвали пурра',
      allCinemas: 'Ҳамаи кинотеатрҳои KinoLux',
      allFormats: 'Ҳамаи форматҳо',
      noSessionsTitle: 'Аз рӯи филтрҳои интихобшуда сеанс ёфт нашуд',
      noSessionsSub: 'Санаи дигар, форматро интихоб кунед ё ҳамаи кинотеатрҳоро нишон диҳед.',
      resetFilters: 'Тоза кардани филтрҳо',
      popularTitle: 'Машҳур дар KinoLux',
      popularSub: 'Филмҳои беҳтарин бо баҳои баландтарини тамошобинон',
      allPopular: 'Ҳамаи машҳурҳо',
      premieresBadge: 'ПРЕМЕРАҲО',
      comingSoonTitle: 'Ба наздикӣ дар кино',
      comingSoonSub: 'Премераҳои интизортарини ҳафтаҳои наздик',
      allNew: 'Ҳамаи навгониҳо',
      cinemasTitle: 'Кинотеатрҳои шабакаи KinoLux',
      cinemasSub: 'Проектори лазерии 4K, толорҳои IMAX 3D ва VIP-ложаҳо дар Душанбе ва Хуҷанд',
      moreHalls: 'Муфассал дар бораи толорҳо',
      viewSchedule: 'Дидани ҷадвал',
      hallsCount: 'толор',
      newBadge: 'НАВ',
      chooseSession: 'Интихоби сеанс',
      premiereOn: 'Премера'
    },
    catalog: {
      title: 'Каталоги филмҳо',
      subtitle: 'Ҷустуҷӯ ва филтр аз рӯи жанр, формат ва вазъи намоиш дар кинотеатрҳои KinoLux',
      searchInput: 'Ёфтани филм бо ном, коргардон ё жанр...',
      allStatuses: 'Ҳамаи вазъҳо',
      nowShowing: 'Ҳозир дар кино',
      comingSoon: 'Ба наздикӣ дар кино',
      allFormats: 'Ҳамаи форматҳо',
      sortDefault: 'Муқаррарӣ',
      sortRating: 'Аз рӯи рейтинг',
      sortPopular: 'Аз рӯи машҳурӣ',
      sortNewest: 'Аввал навтаринҳо',
      sortTitle: 'Аз рӯи алифбо',
      reset: 'Тоза кардан',
      allGenres: 'Ҳамаи жанрҳо',
      foundCount: 'Филмҳои ёфтшуда:',
      updating: 'Навсозӣ...',
      emptyTitle: 'Филм ёфт нашуд',
      emptySub: 'Дархости ҷустуҷӯро тағйир диҳед ё филтрҳоро тоза кунед.',
      showAll: 'Нишон додани ҳамаи филмҳо',
      popularBadge: 'ТОП НАМОИШ',
      popularTitle: 'Филмҳои машҳур',
      popularSub: 'Филмҳои сертамошотарин ва пешсафони рейтинг',
      newBadge: 'ПРЕМЕРАҲОИ НАВ',
      newTitle: 'Навгониҳои кино',
      newSub: 'Премераҳои асосии ин ҳафта дар экранҳои KinoLux',
      upcomingBadge: 'ЭЪЛОНҲО',
      upcomingSub: 'Премераҳое, ки ба наздикӣ дар ҷадвал пайдо мешаванд'
    },
    detail: {
      genre: 'Жанр',
      duration: 'Давомнокӣ',
      countryLang: 'Кишвар ва забон',
      premiere: 'Премера',
      director: 'Коргардон',
      cast: 'Дар нақшҳо',
      chooseSession: 'Интихоби сеанс',
      fullCatalog: 'Тамоми каталог',
      scheduleFor: 'Ҷадвали сеансҳо',
      scheduleSub: 'Кинотеатр, сана ва вақти мувофиқро барои интихоби ҷой интихоб кунед',
      allCinemas: 'Ҳамаи кинотеатрҳо',
      comingSoonNote: 'Фурӯши чиптаҳо наздик ба рӯзи премера кушода мешавад',
      noSessionsDate: 'Барои ин сана сеанс нест',
      noSessionsHint: 'Санаи дигар ё кинотеатри дигари KinoLux-ро интихоб кунед.',
      sessionsUnit: 'сеанс',
      fromPrice: 'аз',
      seatsLabel: 'Ҷойҳо'
    },
    schedule: {
      title: 'Ҷадвали сеансҳо',
      subtitle: 'Ҷадвали намоишҳо дар ҳамаи кинотеатрҳои KinoLux бо интихоби фаврии ҷой',
      allCinemas: 'Ҳамаи кинотеатрҳо',
      allMovies: 'Ҳамаи филмҳо',
      anyTime: 'Ҳама вақт',
      morning: 'Субҳ',
      afternoon: 'Рӯз',
      evening: 'Шом',
      allFormats: 'Ҳамаи форматҳо',
      freeShort: 'озод',
      emptyTitle: 'Сеанс ёфт нашуд',
      emptySub: 'Сана, кинотеатр ё вақти рӯзро тағйир диҳед.'
    },
    cinemasPage: {
      badge: 'ШАБАКАИ КИНОТЕАТРҲО',
      title: 'Кинотеатрҳо ва толорҳои KinoLux',
      subtitle: 'Маҷмааҳои муосири кино бо садои Dolby Atmos, экранҳои IMAX ва толорҳои бароҳати VIP',
      scheduleBtn: 'Ҷадвали сеансҳо',
      hallsLabel: 'Толорҳои кино',
      seatsWord: 'ҷой',
      rowsWord: 'қатор'
    },
    booking: {
      backToMovie: 'Бозгашт ба филм',
      refreshMap: 'Навсозии нақшаи толор',
      refreshing: 'Навсозии ҷойҳо...',
      standard: 'Стандарт',
      vipRow: 'Қатори VIP',
      screen: 'ЭКРАН',
      free: 'Озод',
      vip: 'VIP',
      selectedByYou: 'Интихоби шумо',
      occupied: 'Банд',
      yourOrder: 'Фармоиши шумо',
      clear: 'Тоза кардан',
      emptyHint: 'Барои илова кардани чипта ба ҷойҳои озод дар нақшаи толор пахш кунед (то 10 ҷой).',
      rowWord: 'Қатор',
      seatWord: 'Ҷой',
      total: 'Ҷамъ',
      ticketsShort: 'чипта',
      nameLabel: 'Номи шумо',
      emailLabel: 'Email барои чиптаи электронӣ',
      phoneLabel: 'Рақами телефон',
      submitting: 'Брон карда мешавад...',
      bookNow: 'Брон кардан',
      loginPromptLink: 'Вориди аккаунт шавед',
      loginPromptRest: ', то таърихи фармоишҳоро дар кабинети шахсӣ бинед.',
      instantGuarantee: 'Санҷиши фаврии озодии ҷойҳо дар сервер ва чиптаи электронӣ',
      confirmedBadge: 'Брон тасдиқ шуд',
      ticketReadyTitle: 'Чиптаи электронии шумо омода аст!',
      ticketReadySub: 'Рамзи чиптаро дар даромадгоҳи толор ё хазинаи KinoLux нишон диҳед',
      eTicketHeader: 'KINOLUX 3D CINEMA • ЧИПТАИ ЭЛЕКТРОНӢ',
      bookingCode: 'РАМЗИ БРОН',
      cinema: 'Кинотеатр',
      hall: 'Толор',
      date: 'Сана',
      time: 'Вақти сеанс',
      selectedSeats: 'Ҷойҳои интихобшуда',
      status: 'Вазъият',
      viewer: 'Тамошобин',
      totalCost: 'Маблағи умумӣ',
      printTicket: 'Чоп кардани чипта',
      myBookings: 'Бронҳои ман',
      backHome: 'Бозгашт ба саҳифаи асосӣ'
    },
    auth: {
      loginTitle: 'Воридшавӣ ба аккаунт',
      loginSub: 'Чиптаҳоро идора кунед ва таърихи бронҳоро бинед',
      adminLoginTitle: 'Воридшавии маъмур',
      adminLoginSub: 'Дастрасӣ ба идоракунии афиша, толорҳо, сеансҳо ва фармоишҳо',
      registerTitle: 'Бақайдгирии тамошобин',
      registerSub: 'Брони зуди ҷойҳо ва дастрасӣ ба таърихи чиптаҳои шумо',
      name: 'Ном ва насаб',
      email: 'Email',
      phone: 'Телефон',
      password: 'Рамз (Парол)',
      confirmPassword: 'Рамзро такрор кунед',
      loginBtn: 'Ворид шудан',
      adminLoginBtn: 'Ворид ба Admin Panel',
      registerBtn: 'Бақайдгирӣ',
      loggingIn: 'Воридшавӣ...',
      creatingAccount: 'Сохтани аккаунт...',
      noAccount: 'Аккаунт надоред?',
      registerLink: 'Бақайдгирӣ',
      adminLink: 'Воридшавӣ барои маъмурон',
      haveAccount: 'Аллакай аккаунт доред?',
      loginLink: 'Ворид шудан',
      backToSite: '← Бозгашт ба сайти кинотеатр'
    },
    profile: {
      badge: 'КАБИНЕТИ ШАХСӢ',
      profileTab: 'Профил',
      bookingsTab: 'Таърихи бронҳо',
      totalOrders: 'Ҳамаи фармоишҳо',
      ticketsBought: 'Чиптаҳои харидашуда',
      totalSpent: 'Маблағи умумӣ',
      personalData: 'Маълумоти шахсӣ',
      newPasswordOpt: 'Рамзи нав (ихтиёрӣ)',
      keepEmptyHint: 'Агар иваз накунед, холӣ гузоред',
      saveChanges: 'Захира кардан',
      saving: 'Захира...',
      savedOk: 'Маълумоти профил бо муваффақият нав шуд',
      myTicketsTitle: 'Чиптаҳои электронии ман',
      myTicketsSub: 'Дидани рамзҳои брон, маълумоти сеансҳо ва бекор кардани чипта',
      openHistory: 'Кушодани таърих',
      historyTitle: 'Таърихи бронҳо',
      emptyBookings: 'Шумо ҳанӯз брон надоред',
      emptyBookingsSub: 'Аз афиша филм интихоб кунед ва беҳтарин ҷойҳоро брон намоед.',
      chooseSession: 'Интихоби сеанс',
      ticketCode: 'Рамзи чипта',
      seatsPrefix: 'Ҷойҳо',
      ticketBtn: 'Чипта',
      cancelBtn: 'Бекор кардан',
      cancelling: 'Бекор...'
    },
    admin: {
      consoleSub: 'Панели Маъмур',
      dashboard: 'Дашборд',
      movies: 'Филмҳо',
      cinemasHalls: 'Кинотеатрҳо ва толорҳо',
      sessions: 'Сеансҳо',
      bookings: 'Бронҳо',
      users: 'Корбарон',
      toSite: 'Ба сайти кинотеатр',
      badge: 'ПАНЕЛИ ИДОРАКУНИИ KINOLUX',
      overviewTitle: 'Шарҳи шабакаи кино',
      overviewSub: 'Омори зиндаи намоишҳо, чиптаҳо ва даромад дар вақти воқеӣ',
      kpiMovies: 'Филмҳо',
      kpiCinemas: 'Кинотеатрҳо',
      kpiHalls: 'Толорҳо',
      kpiSessions: 'Сеансҳо',
      kpiBookings: 'Бронҳо',
      kpiUsers: 'Корбарон',
      kpiTickets: 'Чиптаҳои фурӯхташуда',
      kpiRevenue: 'Даромади умумӣ',
      popularMovies: 'Филмҳои машҳур',
      allMovies: 'Ҳамаи филмҳо',
      recentBookings: 'Бронҳои охирин',
      allOrders: 'Ҳамаи фармоишҳо',
      revenueChartTitle: 'Даромад ва чиптаҳо аз рӯи сана',
      revenueChartSub: 'Динамикаи фурӯш бо сомонӣ (TJS)',
      statusChartTitle: 'Омори фармоишҳо аз рӯи вазъият',
      statusChartSub: 'Тақсимоти ҳамаи бронҳо'
    },
    footer: {
      desc: 'Шабакаи премиалии кинотеатрҳои Тоҷикистон. Премераҳои ҷаҳонӣ дар форматҳои IMAX 3D, Dolby Atmos ва VIP Lounge бо брони фаврии онлайн.',
      afishaCol: 'Киноафиша',
      viewersCol: 'Барои тамошобинон',
      contactsCol: 'Тамос',
      adminEntry: 'Воридшавӣ барои маъмур',
      hours: 'Ҳар рӯз: 09:00 — 01:00',
      rights: 'Ҳамаи ҳуқуқҳо маҳфузанд.',
      cities: 'Душанбе • Хуҷанд • Хазинаи онлайнии чиптаҳо'
    },
    dates: {
      today: 'Имрӯз',
      tomorrow: 'Фардо',
      weekdays: ['Якш', 'Душ', 'Сеш', 'Чор', 'Пан', 'Ҷум', 'Шан'],
      months: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      hourShort: 'с',
      minShort: 'дақ',
      currency: 'с.'
    },
    statuses: {
      confirmed: 'Тасдиқ шуд',
      pending: 'Дар интизорӣ',
      completed: 'Анҷом ёфт',
      cancelled: 'Бекор шуд',
      now_showing: 'Дар намоиш',
      coming_soon: 'Ба наздикӣ',
      archived: 'Дар бойгонӣ'
    }
  },
  en: {
    brandSub: '3D Cinema • Dushanbe',
    nav: {
      afisha: 'Now Showing',
      schedule: 'Schedule',
      catalog: 'Catalog',
      popular: 'Popular',
      newReleases: 'New Releases',
      cinemas: 'Cinemas',
      login: 'Sign In',
      register: 'Sign Up',
      logout: 'Sign Out',
      admin: 'Admin',
      buyTicket: 'Buy Ticket',
      profile: 'My Account',
      myBookings: 'My Bookings',
      adminPanel: 'Admin Panel',
      searchPlaceholder: 'Movie title, genre, or director...',
      searchTitle: 'Search Movies',
      searching: 'Searching catalog...',
      nothingFound: 'Nothing found',
      trailerPrefix: 'Trailer'
    },
    hero: {
      nowShowingBadge: 'NOW SHOWING',
      buyTicket: 'Buy Ticket',
      watchTrailer: 'Watch Trailer',
      allSessions: 'All Showtimes'
    },
    home: {
      afishaTitle: 'Cinema Showtimes',
      afishaSub: 'Pick a date, cinema, and showtime — jump straight to seat selection in one click',
      fullSchedule: 'Full Schedule',
      allCinemas: 'All KinoLux Cinemas',
      allFormats: 'All Formats',
      noSessionsTitle: 'No showtimes match your filters',
      noSessionsSub: 'Try choosing another date, format, or showing all cinemas.',
      resetFilters: 'Reset Filters',
      popularTitle: 'Popular at KinoLux',
      popularSub: 'Top-rated blockbusters loved by audiences',
      allPopular: 'All Popular',
      premieresBadge: 'PREMIERES',
      comingSoonTitle: 'Coming Soon',
      comingSoonSub: 'Most anticipated premieres arriving soon',
      allNew: 'All New Releases',
      cinemasTitle: 'KinoLux Cinema Network',
      cinemasSub: '4K Laser projection, IMAX 3D halls, and VIP Lounges in Dushanbe and Khujand',
      moreHalls: 'Explore Halls',
      viewSchedule: 'View Schedule',
      hallsCount: 'hall(s)',
      newBadge: 'NEW',
      chooseSession: 'Choose Showtime',
      premiereOn: 'Premiere'
    },
    catalog: {
      title: 'Movie Catalog',
      subtitle: 'Search and filter by genre, format, and release status across KinoLux cinemas',
      searchInput: 'Search by title, director, or genre...',
      allStatuses: 'All Statuses',
      nowShowing: 'Now Showing',
      comingSoon: 'Coming Soon',
      allFormats: 'All Formats',
      sortDefault: 'Default',
      sortRating: 'Top Rated',
      sortPopular: 'Most Popular',
      sortNewest: 'Newest First',
      sortTitle: 'A–Z',
      reset: 'Reset',
      allGenres: 'All Genres',
      foundCount: 'Movies found:',
      updating: 'Updating...',
      emptyTitle: 'No movies found',
      emptySub: 'Try adjusting your search query or resetting filters.',
      showAll: 'Show All Movies',
      popularBadge: 'BOX OFFICE TOP',
      popularTitle: 'Popular Movies',
      popularSub: 'Highest-rated releases and audience favorites',
      newBadge: 'FRESH PREMIERES',
      newTitle: 'New Releases',
      newSub: 'Major releases on KinoLux screens this week',
      upcomingBadge: 'UPCOMING',
      upcomingSub: 'Premieres arriving in the schedule soon'
    },
    detail: {
      genre: 'Genre',
      duration: 'Duration',
      countryLang: 'Country & Language',
      premiere: 'Release Date',
      director: 'Director',
      cast: 'Cast',
      chooseSession: 'Choose Showtime',
      fullCatalog: 'Full Catalog',
      scheduleFor: 'Showtimes',
      scheduleSub: 'Choose a cinema, date, and convenient time to pick your seats',
      allCinemas: 'All Cinemas',
      comingSoonNote: 'Ticket sales open closer to the release date',
      noSessionsDate: 'No showtimes on this date',
      noSessionsHint: 'Try selecting another date or another KinoLux cinema.',
      sessionsUnit: 'showtime(s)',
      fromPrice: 'from',
      seatsLabel: 'Seats'
    },
    schedule: {
      title: 'Showtimes Schedule',
      subtitle: 'Live screening times across all KinoLux locations with instant seat selection',
      allCinemas: 'All Cinemas',
      allMovies: 'All Movies',
      anyTime: 'Any Time',
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      allFormats: 'All Formats',
      freeShort: 'avail.',
      emptyTitle: 'No showtimes found',
      emptySub: 'Try changing the date, cinema, or time of day.'
    },
    cinemasPage: {
      badge: 'CINEMA NETWORK',
      title: 'KinoLux Cinemas & Halls',
      subtitle: 'Modern multiplexes featuring Dolby Atmos sound, IMAX screens, and cozy VIP Lounges',
      scheduleBtn: 'View Schedule',
      hallsLabel: 'Auditoriums',
      seatsWord: 'seats',
      rowsWord: 'rows'
    },
    booking: {
      backToMovie: 'Back to Movie',
      refreshMap: 'Refresh Seat Map',
      refreshing: 'Refreshing...',
      standard: 'Standard',
      vipRow: 'VIP Row',
      screen: 'SCREEN',
      free: 'Available',
      vip: 'VIP',
      selectedByYou: 'Selected',
      occupied: 'Occupied',
      yourOrder: 'Your Order',
      clear: 'Clear',
      emptyHint: 'Click available seats on the hall map to add tickets (up to 10 seats).',
      rowWord: 'Row',
      seatWord: 'Seat',
      total: 'Total',
      ticketsShort: 'tkt.',
      nameLabel: 'Full Name',
      emailLabel: 'Email for E-Ticket',
      phoneLabel: 'Phone Number',
      submitting: 'Confirming booking...',
      bookNow: 'Book Now',
      loginPromptLink: 'Sign in',
      loginPromptRest: ' to save and view booking history in your account.',
      instantGuarantee: 'Real-time server seat verification and instant e-ticket',
      confirmedBadge: 'Booking Confirmed',
      ticketReadyTitle: 'Your E-Ticket Is Ready!',
      ticketReadySub: 'Present your booking code at the hall entrance or KinoLux box office',
      eTicketHeader: 'KINOLUX 3D CINEMA • E-TICKET',
      bookingCode: 'BOOKING CODE',
      cinema: 'Cinema',
      hall: 'Hall',
      date: 'Date',
      time: 'Showtime',
      selectedSeats: 'Selected Seats',
      status: 'Status',
      viewer: 'Guest',
      totalCost: 'Total Price',
      printTicket: 'Print Ticket',
      myBookings: 'My Bookings',
      backHome: 'Back to Home'
    },
    auth: {
      loginTitle: 'Sign In',
      loginSub: 'Manage your tickets and view your booking history',
      adminLoginTitle: 'Admin Sign In',
      adminLoginSub: 'Access movies, halls, showtimes, and booking management',
      registerTitle: 'Create Account',
      registerSub: 'Fast seat booking and instant access to your ticket history',
      name: 'Full Name',
      email: 'Email',
      phone: 'Phone',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      loginBtn: 'Sign In',
      adminLoginBtn: 'Enter Admin Panel',
      registerBtn: 'Create Account',
      loggingIn: 'Signing in...',
      creatingAccount: 'Creating account...',
      noAccount: 'No account yet?',
      registerLink: 'Sign Up',
      adminLink: 'Admin Portal Login',
      haveAccount: 'Already have an account?',
      loginLink: 'Sign In',
      backToSite: '← Back to Cinema Website'
    },
    profile: {
      badge: 'MY ACCOUNT',
      profileTab: 'Profile',
      bookingsTab: 'Booking History',
      totalOrders: 'Total Orders',
      ticketsBought: 'Tickets Purchased',
      totalSpent: 'Total Spent',
      personalData: 'Personal Details',
      newPasswordOpt: 'New Password (optional)',
      keepEmptyHint: 'Leave empty to keep current password',
      saveChanges: 'Save Changes',
      saving: 'Saving...',
      savedOk: 'Profile updated successfully',
      myTicketsTitle: 'My E-Tickets',
      myTicketsSub: 'View booking codes, session details, and cancel bookings',
      openHistory: 'Open History',
      historyTitle: 'Booking History',
      emptyBookings: 'No bookings yet',
      emptyBookingsSub: 'Choose a movie from our showtimes and reserve your favorite seats.',
      chooseSession: 'Browse Showtimes',
      ticketCode: 'Booking Code',
      seatsPrefix: 'Seats',
      ticketBtn: 'Ticket',
      cancelBtn: 'Cancel',
      cancelling: 'Cancelling...'
    },
    admin: {
      consoleSub: 'Admin Console',
      dashboard: 'Dashboard',
      movies: 'Movies',
      cinemasHalls: 'Cinemas & Halls',
      sessions: 'Sessions',
      bookings: 'Bookings',
      users: 'Users',
      toSite: 'Back to Website',
      badge: 'KINOLUX ADMIN CONSOLE',
      overviewTitle: 'Cinema Network Overview',
      overviewSub: 'Live statistics for screenings, bookings, and box-office revenue',
      kpiMovies: 'Movies',
      kpiCinemas: 'Cinemas',
      kpiHalls: 'Halls',
      kpiSessions: 'Sessions',
      kpiBookings: 'Bookings',
      kpiUsers: 'Users',
      kpiTickets: 'Tickets Sold',
      kpiRevenue: 'Total Revenue',
      popularMovies: 'Popular Movies',
      allMovies: 'All Movies',
      recentBookings: 'Recent Bookings',
      allOrders: 'All Orders',
      revenueChartTitle: 'Revenue & Tickets by Showtime Date',
      revenueChartSub: 'Sales trend in TJS',
      statusChartTitle: 'Bookings by Status',
      statusChartSub: 'Distribution of all orders'
    },
    footer: {
      desc: 'Premier cinema network of Tajikistan. Global premieres in IMAX 3D, Dolby Atmos, and VIP Lounge with instant online seat booking.',
      afishaCol: 'Now Showing',
      viewersCol: 'For Guests',
      contactsCol: 'Contacts',
      adminEntry: 'Admin Portal',
      hours: 'Daily: 09:00 — 01:00',
      rights: 'All rights reserved.',
      cities: 'Dushanbe • Khujand • Online Box Office'
    },
    dates: {
      today: 'Today',
      tomorrow: 'Tomorrow',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      hourShort: 'h',
      minShort: 'min',
      currency: 'TJS'
    },
    statuses: {
      confirmed: 'Confirmed',
      pending: 'Pending',
      completed: 'Completed',
      cancelled: 'Cancelled',
      now_showing: 'Now Showing',
      coming_soon: 'Coming Soon',
      archived: 'Archived'
    }
  }
};

const GENRE_TRANSLATIONS: Record<Locale, Record<string, string>> = {
  ru: {},
  tj: {
    'Фантастика': 'Фантастика',
    'Приключения': 'Саргузашт',
    'Боевик': 'Ҷангӣ',
    'Драма': 'Драма',
    'Комедия': 'Комедия',
    'Триллер': 'Триллер',
    'Фэнтези': 'Фэнтези',
    'Мультфильм': 'Филми тасвирӣ',
    'Семейный': 'Оилавӣ',
    'Детектив': 'Детектив',
    'Ужасы': 'Даҳшат',
    'Мистика': 'Мистика',
    'Мелодрама': 'Мелодрама',
    'Музыка': 'Мусиқӣ',
    'Спорт': 'Варзиш',
    'Криминал': 'Криминал'
  },
  en: {
    'Фантастика': 'Sci-Fi',
    'Приключения': 'Adventure',
    'Боевик': 'Action',
    'Драма': 'Drama',
    'Комедия': 'Comedy',
    'Триллер': 'Thriller',
    'Фэнтези': 'Fantasy',
    'Мультфильм': 'Animation',
    'Семейный': 'Family',
    'Детектив': 'Mystery',
    'Ужасы': 'Horror',
    'Мистика': 'Supernatural',
    'Мелодрама': 'Romance',
    'Музыка': 'Music',
    'Спорт': 'Sports',
    'Криминал': 'Crime'
  }
};

const MOVIE_TRANSLATIONS: Record<string, { tj?: { title: string; description: string }; en?: { title: string; description: string } }> = {
  'mov-dune-echo': {
    tj: {
      title: 'Дюна: Садои Абадият',
      description: 'Дар сайёраи дури биёбонӣ монолити қадимӣ бедор мешавад, ки метавонад сарнавишти тамоми галактикаро тағйир диҳад. Стратеги ҷавон бояд қабилаҳоро муттаҳид созад.'
    },
    en: {
      title: 'Dune: Echo of Eternity',
      description: 'On a distant desert world, an ancient monolith awakens with the power to reshape the fate of the galaxy. A young strategist must unite the desert tribes for a final battle.'
    }
  },
  'mov-shadow-protocol': {
    tj: {
      title: 'Протоколи Соя',
      description: 'Таҳлилгари собиқи разведка дар маркази сӯиқасди ҷаҳонӣ дар шаҳри неонии оянда мемонад. Ӯ танҳо 24 соат дорад, то силоҳи кибериро боздорад.'
    },
    en: {
      title: 'Shadow Protocol',
      description: 'A former intelligence analyst uncovers a global conspiracy in a neon-drenched metropolis and has just 24 hours to stop an autonomous cyber weapon.'
    }
  },
  'mov-pamir-wings': {
    tj: {
      title: 'Болҳои Помир',
      description: 'Драмаи илҳомбахши саргузаштӣ дар бораи халабони ҷавон ва роҳбалад, ки барои наҷоти экспедитсия аз ағбаҳои баланди Помир мегузаранд.'
    },
    en: {
      title: 'Wings of Pamir',
      description: 'An inspiring adventure drama following a young pilot and mountain guide crossing the towering Pamir passes to rescue a stranded expedition.'
    }
  },
  'mov-cyber-odyssey': {
    tj: {
      title: 'Кибер-Одиссея: Ҷазираи Нур',
      description: 'Ихтироъкори наврас ва роботи меҳрубони ӯ ба сафари аҷиб ба ҷазираҳои парвозкунанда мебароянд, то нурро ба шаҳри худ баргардонанд.'
    },
    en: {
      title: 'Cyber Odyssey: Island of Light',
      description: 'A young inventor and her lovable robot companion embark on a breathtaking journey across floating islands to restore light to their hometown.'
    }
  },
  'mov-dragon-citadel': {
    tj: {
      title: 'Қалъаи Оташ',
      description: 'Вақте иттифоқи қадимии подшоҳиҳо фурӯ меравад, нигаҳбони охирини шамшер бояд ба Қалъаи Оташ барояд, то тӯфони азимро боздорад.'
    },
    en: {
      title: 'Citadel of Flame',
      description: 'As an ancient alliance of kingdoms fractures, the last blade guardian must ascend the cliffside Citadel of Flame to halt a continent-consuming storm.'
    }
  },
  'mov-samarkand-heist': {
    tj: {
      title: 'Дуздӣ дар Роҳи Абрешим',
      description: 'Дастаи ҳунармандон ва ронандагони бомаҳорат нақшаи дуздии осори нодирро мекашанд, аммо аз дақиқаи аввал ҳама чиз тағйир меёбад.'
    },
    en: {
      title: 'Silk Road Heist',
      description: 'A charismatic crew of illusionists and getaway drivers attempts an audacious heist in a dazzling eastern metropolis — until everything goes hilariously sideways.'
    }
  },
  'mov-midnight-express': {
    tj: {
      title: 'Экспресси Нимашаб',
      description: 'Дар кӯҳҳои барфпӯш қатораи шабона бинобар тарма меистад. Дар байни мусофирон дипломати сирдор ғайб мезанад ва ҳама зери шубҳа мемонанд.'
    },
    en: {
      title: 'The Midnight Express Mystery',
      description: 'When an avalanche traps a luxury mountain train at midnight, a mysterious diplomat vanishes and every passenger becomes a suspect.'
    }
  },
  'mov-velvet-symphony': {
    tj: {
      title: 'Симфонияи Махмалӣ',
      description: 'Қиссаи муҳаббат, рақобат ва мусиқии ҷовидона дар паси пардаи театри бузурги опера бо саундтреки зиндаи оркестр.'
    },
    en: {
      title: 'Velvet Symphony',
      description: 'A story of passion, rivalry, and timeless music unfolding backstage at a grand historic opera house with a sweeping live orchestral score.'
    }
  },
  'mov-iron-velvet': {
    tj: {
      title: 'Ҳадди Суръат',
      description: 'Ронандаи афсонавӣ ба чемпионати шабонаи Формула бармегардад, то шогирди ҷавонро омӯзонад ва бо дастаи шикастнопазир рақобат кунад.'
    },
    en: {
      title: 'Apex Velocity',
      description: 'A legendary driver returns to the rain-soaked night Formula circuit to mentor a daring rookie against an undefeated rival team.'
    }
  },
  'mov-arctic-horizon': {
    tj: {
      title: 'Уфуқи Арктикӣ',
      description: 'Пойгоҳи қутбӣ сигнали сирдореро аз зери яхҳо мегирад. Гурӯҳи муҳаққиқон кашфиёте мекунанд, ки таърихи инсониятро дигар мекунад.'
    },
    en: {
      title: 'Arctic Horizon',
      description: 'An isolated polar research station intercepts a mysterious signal beneath the ice, leading to a discovery that rewrites human history.'
    }
  },
  'mov-starlight-academy': {
    tj: {
      title: 'Академияи Нури Ситорагон',
      description: 'Афсонаи мусиқии ҷодуӣ дар бораи духтараке, ки ба расадхонаи осмонӣ меафтад, ки он ҷо ситораҳо зинда мешаванд.'
    },
    en: {
      title: 'Starlight Academy',
      description: 'An enchanting animated musical tale of a young girl who enters a floating celestial observatory where constellations come alive.'
    }
  },
  'mov-whispering-woods': {
    tj: {
      title: 'Пичирроси Ҷангали Қадим',
      description: 'Гурӯҳи филмбардорон ба деҳаи кӯҳистонии партофташуда мераванд, ки афсонаҳои маҳаллӣ дар бораи фонуси шабона воқеият мебароянд.'
    },
    en: {
      title: 'Whispering Woods',
      description: 'Documentary filmmakers venture into an abandoned mountain village where local legends of a glowing midnight lantern turn chillingly real.'
    }
  }
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.ru;
}

export function translateGenre(genre: string, locale: Locale): string {
  return GENRE_TRANSLATIONS[locale]?.[genre] ?? genre;
}

export function localizeMovie(movie: Movie, locale: Locale): { title: string; description: string; genres: string[] } {
  const entry = MOVIE_TRANSLATIONS[movie.id];
  const localized = locale === 'tj' ? entry?.tj : locale === 'en' ? entry?.en : undefined;
  return {
    title: localized?.title ?? (locale === 'en' && movie.originalTitle ? movie.originalTitle : movie.title),
    description: localized?.description ?? movie.description,
    genres: movie.genres.map((g) => translateGenre(g, locale))
  };
}
