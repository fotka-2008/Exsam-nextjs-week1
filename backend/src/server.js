import http from 'node:http';
import { sendJson, setCorsHeaders } from './http.js';
import { createNote, getNote, listNotes } from './routes.js';
import {
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleUpdateProfile
} from './handlers/auth.js';
import {
  createMovie,
  deleteMovie,
  getMovie,
  listMovies,
  updateMovie
} from './handlers/movies.js';
import {
  createCinema,
  deleteCinema,
  getCinema,
  listCinemas,
  updateCinema
} from './handlers/cinemas.js';
import {
  createHall,
  deleteHall,
  getHall,
  listHalls,
  updateHall
} from './handlers/halls.js';
import {
  createSession,
  deleteSession,
  getSession,
  getSessionSeats,
  listSessions,
  updateSession
} from './handlers/sessions.js';
import {
  cancelBooking,
  createBooking,
  getBooking,
  listAllBookings,
  listMyBookings,
  updateBookingStatus
} from './handlers/bookings.js';
import {
  createLegacyUser,
  deleteLegacyUser,
  listAdminUsers,
  listLegacyUsers,
  updateLegacyUser,
  updateUserStatus
} from './handlers/users.js';
import { getAdminDashboard } from './handlers/admin.js';
import { serveUploadedFile, uploadPoster } from './handlers/uploads.js';
import { loadCinemaDb } from './store.js';

const PORT = Number(process.env.PORT ?? 3010);

function matchPath(pathname, pattern) {
  const pathParts = pathname.split('/').filter(Boolean);
  const patternParts = pattern.split('/').filter(Boolean);
  switch (pathParts.length === patternParts.length) {
    case false:
      return null;
    default: {
      const params = {};
      const matched = patternParts.every((part, idx) => {
        const isParam = part.startsWith(':');
        isParam && (params[part.slice(1)] = decodeURIComponent(pathParts[idx]));
        return isParam ? true : part === pathParts[idx];
      });
      return matched ? params : null;
    }
  }
}

const ROUTES = [
  { method: 'GET', pattern: '/api/health', handler: (req, res) => sendJson(res, 200, { status: 'ok', service: 'kinolux-cinema-backend' }, req) },
  { method: 'GET', pattern: '/notes', handler: (req, res) => listNotes(req, res) },
  { method: 'GET', pattern: '/notes/:id', handler: (req, res, url, params) => getNote(req, res, url, params.id) },
  { method: 'POST', pattern: '/notes', handler: (req, res) => createNote(req, res) },
  { method: 'GET', pattern: '/', handler: (req, res, url) => listLegacyUsers(req, res, url) },
  { method: 'POST', pattern: '/', handler: (req, res) => createLegacyUser(req, res) },
  { method: 'PUT', pattern: '/users/:id', handler: (req, res, url, params) => updateLegacyUser(req, res, params.id) },
  { method: 'DELETE', pattern: '/users/:id', handler: (req, res, url, params) => deleteLegacyUser(req, res, params.id) },

  { method: 'POST', pattern: '/api/auth/register', handler: (req, res) => handleRegister(req, res) },
  { method: 'POST', pattern: '/api/auth/login', handler: (req, res) => handleLogin(req, res, '') },
  { method: 'POST', pattern: '/api/auth/admin-login', handler: (req, res) => handleLogin(req, res, 'admin') },
  { method: 'POST', pattern: '/api/auth/logout', handler: (req, res) => handleLogout(req, res) },
  { method: 'GET', pattern: '/api/auth/me', handler: (req, res) => handleMe(req, res) },
  { method: 'PUT', pattern: '/api/auth/profile', handler: (req, res) => handleUpdateProfile(req, res) },

  { method: 'GET', pattern: '/api/movies', handler: (req, res, url) => listMovies(req, res, url) },
  { method: 'GET', pattern: '/api/movies/:id', handler: (req, res, url, params) => getMovie(req, res, params.id) },
  { method: 'POST', pattern: '/api/movies', handler: (req, res) => createMovie(req, res) },
  { method: 'PUT', pattern: '/api/movies/:id', handler: (req, res, url, params) => updateMovie(req, res, params.id) },
  { method: 'DELETE', pattern: '/api/movies/:id', handler: (req, res, url, params) => deleteMovie(req, res, params.id) },

  { method: 'GET', pattern: '/api/cinemas', handler: (req, res) => listCinemas(req, res) },
  { method: 'GET', pattern: '/api/cinemas/:id', handler: (req, res, url, params) => getCinema(req, res, params.id) },
  { method: 'POST', pattern: '/api/cinemas', handler: (req, res) => createCinema(req, res) },
  { method: 'PUT', pattern: '/api/cinemas/:id', handler: (req, res, url, params) => updateCinema(req, res, params.id) },
  { method: 'DELETE', pattern: '/api/cinemas/:id', handler: (req, res, url, params) => deleteCinema(req, res, params.id) },

  { method: 'GET', pattern: '/api/halls', handler: (req, res, url) => listHalls(req, res, url) },
  { method: 'GET', pattern: '/api/halls/:id', handler: (req, res, url, params) => getHall(req, res, params.id) },
  { method: 'POST', pattern: '/api/halls', handler: (req, res) => createHall(req, res) },
  { method: 'PUT', pattern: '/api/halls/:id', handler: (req, res, url, params) => updateHall(req, res, params.id) },
  { method: 'DELETE', pattern: '/api/halls/:id', handler: (req, res, url, params) => deleteHall(req, res, params.id) },

  { method: 'GET', pattern: '/api/sessions', handler: (req, res, url) => listSessions(req, res, url) },
  { method: 'GET', pattern: '/api/sessions/:id', handler: (req, res, url, params) => getSession(req, res, params.id) },
  { method: 'GET', pattern: '/api/sessions/:id/seats', handler: (req, res, url, params) => getSessionSeats(req, res, params.id) },
  { method: 'POST', pattern: '/api/sessions', handler: (req, res) => createSession(req, res) },
  { method: 'PUT', pattern: '/api/sessions/:id', handler: (req, res, url, params) => updateSession(req, res, params.id) },
  { method: 'DELETE', pattern: '/api/sessions/:id', handler: (req, res, url, params) => deleteSession(req, res, params.id) },

  { method: 'POST', pattern: '/api/bookings', handler: (req, res) => createBooking(req, res) },
  { method: 'GET', pattern: '/api/bookings/my', handler: (req, res) => listMyBookings(req, res) },
  { method: 'GET', pattern: '/api/bookings', handler: (req, res, url) => listAllBookings(req, res, url) },
  { method: 'GET', pattern: '/api/bookings/:id', handler: (req, res, url, params) => getBooking(req, res, params.id) },
  { method: 'PUT', pattern: '/api/bookings/:id/cancel', handler: (req, res, url, params) => cancelBooking(req, res, params.id) },
  { method: 'PUT', pattern: '/api/bookings/:id/status', handler: (req, res, url, params) => updateBookingStatus(req, res, params.id) },

  { method: 'GET', pattern: '/api/users', handler: (req, res, url) => listAdminUsers(req, res, url) },
  { method: 'PUT', pattern: '/api/users/:id/status', handler: (req, res, url, params) => updateUserStatus(req, res, params.id) },

  { method: 'GET', pattern: '/api/admin/dashboard', handler: (req, res) => getAdminDashboard(req, res) },
  { method: 'POST', pattern: '/api/uploads/poster', handler: (req, res) => uploadPoster(req, res) },
  { method: 'GET', pattern: '/uploads/:filename', handler: (req, res, url, params) => serveUploadedFile(req, res, params.filename) }
];

const server = http.createServer(async (req, res) => {
  try {
    switch (req.method) {
      case 'OPTIONS':
        setCorsHeaders(res, req);
        res.writeHead(204);
        return res.end();
      default:
        break;
    }

    const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
    let matchedRoute = null;
    let matchedParams = {};

    ROUTES.some((route) => {
      const sameMethod = route.method === req.method;
      const params = sameMethod ? matchPath(url.pathname, route.pattern) : null;
      const hit = Boolean(params);
      hit && (matchedRoute = route, matchedParams = params);
      return hit;
    });

    switch (Boolean(matchedRoute)) {
      case true:
        return await matchedRoute.handler(req, res, url, matchedParams);
      default:
        return sendJson(res, 404, { error: 'Route not found' }, req);
    }
  } catch (err) {
    console.error('Unhandled server error:', err);
    return sendJson(res, 500, { error: 'Внутренняя ошибка сервера' }, req);
  }
});

await loadCinemaDb();

server.listen(PORT, () => {
  console.log(`KinoLux Backend running: http://localhost:${PORT}`);
});
