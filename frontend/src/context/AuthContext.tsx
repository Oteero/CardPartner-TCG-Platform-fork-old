import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiLogout, fetchInicio } from '@/lib/api';
import type { InicioResponse, UsuarioResumen } from '@/types/api';

interface AuthContextValue {
  usuario: UsuarioResumen | null;
  inicioData: InicioResponse | null;
  loading: boolean;
  setUsuario: (usuario: UsuarioResumen | null) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  usuario: null,
  inicioData: null,
  loading: true,
  setUsuario: () => {},
  logout: async () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [inicioData, setInicioData] = useState<InicioResponse | null>(null);
  const [usuario, setUsuario] = useState<UsuarioResumen | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const data = await fetchInicio();
      setInicioData(data);
      setUsuario(data.usuario ?? null);
    } catch {
      // keep previous state on transient failure
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      setUsuario(null);
      await refresh();
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        inicioData,
        loading,
        setUsuario,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
