'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';
import { createMovie, deleteMovie, updateMovie, uploadPoster } from '@/actions/movies';
import { movieSchema, type MovieFormValues } from '@/schemas/cinema';
import { useUiStore } from '@/store/useUiStore';
import { formatDuration, getMovieStatusLabel, getTodayIso } from '@/lib/format';
import type { Movie } from '@/types/cinema';

function movieToDefaults(movie?: Movie | null): MovieFormValues {
  return {
    title: movie?.title ?? '',
    originalTitle: movie?.originalTitle ?? '',
    posterUrl: movie?.posterUrl ?? '/posters/dune-echo.jpg',
    backdropUrl: movie?.backdropUrl ?? '',
    description: movie?.description ?? '',
    genresText: movie ? movie.genres.join(', ') : 'Боевик, Фантастика',
    category: movie?.category ?? 'blockbuster',
    durationMinutes: movie?.durationMinutes ?? 120,
    ageRating: movie?.ageRating ?? '12+',
    rating: movie?.rating ?? 8.2,
    country: movie?.country ?? 'США',
    year: movie?.year ?? 2026,
    director: movie?.director ?? '',
    castText: movie ? movie.cast.join(', ') : '',
    trailerUrl: movie?.trailerUrl ?? '',
    releaseDate: movie?.releaseDate ?? getTodayIso(),
    status: movie?.status ?? 'now_showing',
    formatsText: movie ? movie.formats.join(', ') : '3D, 2D',
    language: movie?.language ?? 'Русский',
    isPopular: movie?.isPopular ?? false,
    isNew: movie?.isNew ?? true
  };
}

export function AdminMoviesManager({ initialMovies }: { initialMovies: Movie[] }) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [movies, setMovies] = useState(initialMovies);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [uploading, setUploading] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<MovieFormValues>({
    resolver: zodResolver(movieSchema),
    defaultValues: movieToDefaults(null)
  });

  const currentPoster = watch('posterUrl');

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return !q
      ? movies
      : movies.filter((m) =>
          [m.title.toLowerCase().includes(q), m.genres.join(' ').toLowerCase().includes(q)].some(Boolean)
        );
  }, [movies, search]);

  const openCreate = () => {
    setEditingMovie(null);
    setServerError('');
    reset(movieToDefaults(null));
    setModalOpen(true);
  };

  const openEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setServerError('');
    reset(movieToDefaults(movie));
    setModalOpen(true);
  };

  const handlePosterFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    switch (Boolean(file)) {
      case false:
        return;
      default: {
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUrl = String(reader.result ?? '');
          setUploading(true);
          const res = await uploadPoster(dataUrl);
          setUploading(false);
          switch (res.ok) {
            case true:
              setValue('posterUrl', res.data!.url, { shouldValidate: true });
              pushToast('success', 'Постер загружен на сервер');
              return;
            default:
              pushToast('error', res.error ?? 'Ошибка загрузки постера');
          }
        };
        reader.readAsDataURL(file!);
      }
    }
  };

  const onSubmit = async (values: MovieFormValues) => {
    setServerError('');
    const res = editingMovie
      ? await updateMovie(editingMovie.id, values)
      : await createMovie(values);

    switch (res.ok) {
      case true:
        setMovies((prev) =>
          editingMovie
            ? prev.map((m) => (m.id === editingMovie.id ? res.data! : m))
            : [res.data!, ...prev]
        );
        setModalOpen(false);
        pushToast('success', editingMovie ? 'Фильм обновлён' : 'Новый фильм добавлен в афишу');
        router.refresh();
        return;
      default:
        setServerError(res.error ?? 'Не удалось сохранить фильм');
    }
  };

  const handleDelete = async (movie: Movie) => {
    const res = await deleteMovie(movie.id);
    switch (res.ok) {
      case true:
        setMovies((prev) => prev.filter((m) => m.id !== movie.id));
        pushToast('info', `Фильм «${movie.title}» удалён`);
        router.refresh();
        return;
      default:
        pushToast('error', res.error ?? 'Ошибка удаления фильма');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
        <div>
          <h1 className="section-title">Управление фильмами</h1>
          <p className="section-subtitle">Добавляйте премьеры, загружайте постеры и управляйте статусами проката</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={17} />
          <span>Добавить фильм</span>
        </button>
      </div>

      <div style={{ position: 'relative', maxWidth: 420, marginBottom: 18 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="form-input"
          style={{ paddingLeft: 40 }}
          placeholder="Поиск фильма по названию или жанру..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Фильм</th>
              <th>Жанры</th>
              <th>Длительность</th>
              <th>Рейтинг</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredMovies.map((movie) => (
              <tr key={movie.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      style={{ width: 40, height: 58, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{movie.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {movie.ageRating} • {movie.year} • {(movie.formats ?? []).join(', ')}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{movie.genres.join(', ')}</td>
                <td>{formatDuration(movie.durationMinutes)}</td>
                <td>
                  <span className="rating-pill">
                    <Star size={11} fill="currentColor" />
                    {movie.rating.toFixed(1)}
                  </span>
                </td>
                <td>
                  <span className={movie.status === 'now_showing' ? 'badge badge-green' : movie.status === 'coming_soon' ? 'badge badge-gold' : 'badge badge-muted'}>
                    {getMovieStatusLabel(movie.status)}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(movie)}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(movie)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 20, fontWeight: 800 }}>
                {editingMovie ? 'Редактировать фильм' : 'Новый фильм'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            {serverError && <div className="alert-box alert-error">{serverError}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Название *</label>
                  <input className="form-input" {...register('title')} />
                  {errors.title && <span className="form-error">{errors.title.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Оригинальное название</label>
                  <input className="form-input" {...register('originalTitle')} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Постер (URL или загрузка файла) *</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {currentPoster && (
                    <img src={currentPoster} alt="Превью постера" style={{ width: 44, height: 64, objectFit: 'cover', borderRadius: 6 }} />
                  )}
                  <input className="form-input" style={{ flex: 1 }} {...register('posterUrl')} />
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>{uploading ? '...' : 'Файл'}</span>
                    <input type="file" accept="image/*" hidden onChange={handlePosterFile} />
                  </label>
                </div>
                {errors.posterUrl && <span className="form-error">{errors.posterUrl.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Описание *</label>
                <textarea className="form-textarea" {...register('description')} />
                {errors.description && <span className="form-error">{errors.description.message}</span>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Жанры (через запятую) *</label>
                  <input className="form-input" {...register('genresText')} />
                  {errors.genresText && <span className="form-error">{errors.genresText.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Форматы (через запятую) *</label>
                  <input className="form-input" {...register('formatsText')} />
                  {errors.formatsText && <span className="form-error">{errors.formatsText.message}</span>}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Длительность (мин) *</label>
                  <input type="number" className="form-input" {...register('durationMinutes')} />
                  {errors.durationMinutes && <span className="form-error">{errors.durationMinutes.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Возрастной рейтинг *</label>
                  <select className="form-select" {...register('ageRating')}>
                    <option value="0+">0+</option>
                    <option value="6+">6+</option>
                    <option value="12+">12+</option>
                    <option value="16+">16+</option>
                    <option value="18+">18+</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Рейтинг (0-10)</label>
                  <input type="number" step="0.1" className="form-input" {...register('rating')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Статус проката</label>
                  <select className="form-select" {...register('status')}>
                    <option value="now_showing">В прокате</option>
                    <option value="coming_soon">Скоро в кино</option>
                    <option value="archived">В архиве</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Дата премьеры *</label>
                  <input type="date" className="form-input" {...register('releaseDate')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Страна и год</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="form-input" {...register('country')} />
                    <input type="number" className="form-input" style={{ width: 96 }} {...register('year')} />
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Режиссёр *</label>
                  <input className="form-input" {...register('director')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Язык показа</label>
                  <input className="form-input" {...register('language')} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Актёры (через запятую)</label>
                  <input className="form-input" {...register('castText')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Embed URL трейлера</label>
                  <input className="form-input" placeholder="https://www.youtube.com/embed/..." {...register('trailerUrl')} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 20, margin: '8px 0 20px' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" {...register('isPopular')} />
                  <span>Популярный фильм</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" {...register('isNew')} />
                  <span>Отметить как новинку</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Отмена</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Сохранение...' : editingMovie ? 'Сохранить изменения' : 'Создать фильм'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
