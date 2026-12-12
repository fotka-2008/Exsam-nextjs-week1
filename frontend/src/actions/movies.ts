'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/services/api';
import { getServerAuthToken } from '@/lib/cookies';
import { movieSchema, type MovieFormValues } from '@/schemas/cinema';
import type { ActionResult, Movie } from '@/types/cinema';

function splitCsv(text: string | undefined): string[] {
  return String(text ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildMoviePayload(values: MovieFormValues) {
  return {
    title: values.title,
    originalTitle: values.originalTitle ? values.originalTitle : values.title,
    posterUrl: values.posterUrl,
    backdropUrl: values.backdropUrl ? values.backdropUrl : values.posterUrl,
    description: values.description,
    genres: splitCsv(values.genresText),
    category: values.category,
    durationMinutes: values.durationMinutes,
    ageRating: values.ageRating,
    rating: values.rating,
    country: values.country,
    year: values.year,
    director: values.director,
    cast: splitCsv(values.castText),
    trailerUrl: values.trailerUrl ?? '',
    releaseDate: values.releaseDate,
    status: values.status,
    formats: splitCsv(values.formatsText),
    language: values.language,
    isPopular: values.isPopular,
    isNew: values.isNew
  };
}

function revalidateMovieRoutes() {
  revalidatePath('/');
  revalidatePath('/movies');
  revalidatePath('/popular');
  revalidatePath('/new');
  revalidatePath('/schedule');
  revalidatePath('/admin');
  revalidatePath('/admin/movies');
}

export async function createMovie(input: MovieFormValues): Promise<ActionResult<Movie>> {
  const parsed = movieSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте поля фильма' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const movie = await apiFetch<Movie>('/api/movies', {
              method: 'POST',
              token,
              body: buildMoviePayload(parsed.data)
            });
            revalidateMovieRoutes();
            return { ok: true, data: movie };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка создания фильма' };
          }
        }
      }
    }
  }
}

export async function updateMovie(id: string, input: MovieFormValues): Promise<ActionResult<Movie>> {
  const parsed = movieSchema.safeParse(input);
  switch (parsed.success) {
    case false:
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Проверьте поля фильма' };
    default: {
      const token = await getServerAuthToken();
      switch (Boolean(token)) {
        case false:
          return { ok: false, error: 'Требуется вход администратора' };
        default: {
          try {
            const movie = await apiFetch<Movie>(`/api/movies/${encodeURIComponent(id)}`, {
              method: 'PUT',
              token,
              body: buildMoviePayload(parsed.data)
            });
            revalidateMovieRoutes();
            revalidatePath(`/movies/${id}`);
            return { ok: true, data: movie };
          } catch (err) {
            return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка обновления фильма' };
          }
        }
      }
    }
  }
}

export async function deleteMovie(id: string): Promise<ActionResult<{ id: string }>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        await apiFetch(`/api/movies/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token
        });
        revalidateMovieRoutes();
        return { ok: true, data: { id } };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Ошибка удаления фильма' };
      }
    }
  }
}

export async function uploadPoster(dataUrl: string): Promise<ActionResult<{ url: string }>> {
  const token = await getServerAuthToken();
  switch (Boolean(token)) {
    case false:
      return { ok: false, error: 'Требуется вход администратора' };
    default: {
      try {
        const res = await apiFetch<{ url: string }>('/api/uploads/poster', {
          method: 'POST',
          token,
          body: { dataUrl }
        });
        return { ok: true, data: { url: res.url } };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Не удалось загрузить постер' };
      }
    }
  }
}
