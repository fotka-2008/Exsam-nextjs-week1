'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMoviesQuery } from '@/hooks/useCinemaQueries';
import { useLocale } from '@/components/providers/LocaleProvider';
import { translateGenre } from '@/lib/i18n';
import { MovieCard } from './MovieCard';
import type { Movie } from '@/types/cinema';

const GENRES = [
  '',
  'Фантастика',
  'Боевик',
  'Драма',
  'Приключения',
  'Комедия',
  'Триллер',
  'Фэнтези',
  'Мультфильм',
  'Детектив',
  'Ужасы'
];

export function MovieCatalogClient({ initialMovies }: { initialMovies: Movie[] }) {
  const { locale, t } = useLocale();
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('');
  const [format, setFormat] = useState('');
  const [sort, setSort] = useState('default');

  const isDefault = !search && !genre && !status && !format && sort === 'default';
  const { data: movies = [], isFetching } = useMoviesQuery(
    {
      search: search ? search : undefined,
      genre: genre ? genre : undefined,
      status: status ? status : undefined,
      format: format ? format : undefined,
      sort: sort === 'default' ? undefined : sort
    },
    isDefault ? initialMovies : undefined
  );

  const hasFilters = useMemo(
    () => [Boolean(search), Boolean(genre), Boolean(status), Boolean(format), sort !== 'default'].some(Boolean),
    [search, genre, status, format, sort]
  );

  const resetFilters = () => {
    setSearch('');
    setGenre('');
    setStatus('');
    setFormat('');
    setSort('default');
  };

  return (
    <div>
      <div className="filter-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={17}
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 42 }}
              placeholder={t.catalog.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Status"
            className="form-select"
            style={{ width: 'auto', minWidth: 165 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">{t.catalog.allStatuses}</option>
            <option value="now_showing">{t.catalog.nowShowing}</option>
            <option value="coming_soon">{t.catalog.comingSoon}</option>
          </select>

          <select
            aria-label="Format"
            className="form-select"
            style={{ width: 'auto', minWidth: 145 }}
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option value="">{t.catalog.allFormats}</option>
            <option value="IMAX">IMAX 3D</option>
            <option value="3D">3D</option>
            <option value="2D">2D</option>
            <option value="VIP">VIP</option>
          </select>

          <select
            aria-label="Sort"
            className="form-select"
            style={{ width: 'auto', minWidth: 175 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">{t.catalog.sortDefault}</option>
            <option value="rating">{t.catalog.sortRating}</option>
            <option value="popular">{t.catalog.sortPopular}</option>
            <option value="newest">{t.catalog.sortNewest}</option>
            <option value="title">{t.catalog.sortTitle}</option>
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <X size={15} />
              <span>{t.catalog.reset}</span>
            </button>
          )}
        </div>

        <div className="chip-row">
          <SlidersHorizontal size={15} style={{ color: 'var(--accent-primary)', marginRight: 4 }} />
          {GENRES.map((item) => (
            <button
              key={item ? item : 'all'}
              type="button"
              className={genre === item ? 'filter-chip active' : 'filter-chip'}
              onClick={() => setGenre(item)}
            >
              {item ? translateGenre(item, locale) : t.catalog.allGenres}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
          {t.catalog.foundCount} <strong style={{ color: '#fff' }}>{movies.length}</strong>
        </span>
        {isFetching && <span style={{ fontSize: 13, color: 'var(--accent-gold)' }}>{t.catalog.updating}</span>}
      </div>

      {movies.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ fontSize: 20, marginBottom: 8 }}>{t.catalog.emptyTitle}</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>{t.catalog.emptySub}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
            {t.catalog.showAll}
          </button>
        </div>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
