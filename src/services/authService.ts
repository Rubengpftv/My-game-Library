import { apiFetch } from "./api";

// Datos públicos que devuelve el backend para un usuario.
export interface AuthUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

// Respuesta del endpoint de login.
interface LoginResponse {
  msg: string;
  token: string;
  expiresIn: string;
  user: AuthUser;
}

// Datos necesarios para registrar un usuario.
// age y birthDate son obligatorios en el backend.
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  age: number;
  birthDate: string;
  phone?: string;
  avatar?: string;
  biography?: string;
}

interface RegisterResponse {
  msg: string;
  user: AuthUser;
}

interface ProfileResponse {
  user: AuthUser;
}

interface LogoutResponse {
  msg: string;
}

// Iniciar sesión.
export function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// Registrar usuario.
export function registerRequest(
  userData: RegisterData,
): Promise<RegisterResponse> {
  return apiFetch<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

// Recuperar el perfil del usuario autenticado.
export function getProfileRequest(): Promise<ProfileResponse> {
  return apiFetch<ProfileResponse>("/api/auth/profile");
}

// Cerrar sesión en el backend y revocar el JWT.
export function logoutRequest(): Promise<LogoutResponse> {
  return apiFetch<LogoutResponse>("/api/auth/logout", {
    method: "POST",
  });
}
