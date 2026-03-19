import axios from 'axios';

// ─────────────────────────────────────────────────────────────
// Base URL — Spring Boot runs on port 8001
// ─────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:8001';

// ─────────────────────────────────────────────────────────────
// Helper: builds the Authorization header from the stored token
// Every protected request must include this header, otherwise
// JwtFilter sees no token and Spring returns 401 Unauthorized
// ─────────────────────────────────────────────────────────────
const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem('token')}`,
  },
});

// ─────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 * Sends username + password, gets back { token: "eyJ..." }
 */
export const login = (username, password) =>
  axios.post(`${BASE_URL}/api/auth/login`, { username, password });

// ─────────────────────────────────────────────────────────────
// DEPARTMENTS — all calls include the JWT in the header
// ─────────────────────────────────────────────────────────────

/** GET /api/departments → array of all departments */
export const getDepartments = () =>
  axios.get(`${BASE_URL}/api/departments`, authHeaders());

/** GET /api/departments/:id → single department object */
export const getDepartmentById = (id) =>
  axios.get(`${BASE_URL}/api/departments/${id}`, authHeaders());

/**
 * POST /api/departments
 * Body: { name, code, description }
 * Returns 201 Created with the saved department
 */
export const createDepartment = (data) =>
  axios.post(`${BASE_URL}/api/departments`, data, authHeaders());

/**
 * PUT /api/departments/:id
 * Body: { name, code, description }
 * Returns 200 OK with the updated department
 */
export const updateDepartment = (id, data) =>
  axios.put(`${BASE_URL}/api/departments/${id}`, data, authHeaders());

/**
 * DELETE /api/departments/:id
 * Returns 204 No Content
 */
export const deleteDepartment = (id) =>
  axios.delete(`${BASE_URL}/api/departments/${id}`, authHeaders());