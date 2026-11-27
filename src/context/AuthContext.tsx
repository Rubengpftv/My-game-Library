
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginRequest,
  registerRequest,
  getProfileRequest,
  logoutRequest,
} from "../services/authService";

interface User {
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
    birthDate: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Recuperar la sesión al cargar la aplicación.
  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await getProfileRequest();

        setUser({
          username: response.user.name,
          email: response.user.email,
        });
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  // Iniciar sesión.
  async function login(email: string, password: string): Promise<void> {
    const response = await loginRequest(email, password);

    localStorage.setItem("token", response.token);

    setUser({
      username: response.user.name,
      email: response.user.email,
    });
  }

  // Registrar una cuenta.
  async function register(
    username: string,
    email: string,
    password: string,
    birthDate: string,
  ): Promise<void> {
    const [year, month, day] = birthDate.split("-").map(Number);

    const today = new Date();
    let age = today.getFullYear() - year;

    const birthdayNotReached =
      today.getMonth() + 1 < month ||
      (today.getMonth() + 1 === month && today.getDate() < day);

    if (birthdayNotReached) {
      age--;
    }

    await registerRequest({
      name: username,
      email,
      password,
      age,
      birthDate,
    });
  }

  // Cerrar sesión.
  async function logout(): Promise<void> {
    try {
      await logoutRequest();
    } finally {
      localStorage.removeItem("token");
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return context;
}
