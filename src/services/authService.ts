import { apiFetch } from "./api";

// Datos públicos que devuelve el backend para un usuario.
export interface AuthUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "user" | "admin";
  age?: number;
  birthDate?: string;
  phone?: string;
  avatar?: string;
  biography?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Datos que se pueden modificar desde el perfil.
export interface UpdateProfileData {
  name?: string;
  avatar?: string;
  biography?: string;
}

// Respuesta del endpoint de login.
interface LoginResponse {
  msg: string;
  token: string;
  expiresIn: string;
  user: AuthUser;
}

// Datos necesarios para registrar un usuario.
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

interface UpdateProfileResponse {
  msg: string;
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

// Actualizar los datos permitidos del perfil.
export function updateProfileRequest(
  profileData: UpdateProfileData,
): Promise<UpdateProfileResponse> {
  return apiFetch<UpdateProfileResponse>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
}

// Cerrar sesión en el backend y revocar el JWT.
export function logoutRequest(): Promise<LogoutResponse> {
  return apiFetch<LogoutResponse>("/api/auth/logout", {
    method: "POST",
  });
}
