import { createContext, useContext } from 'react';
import { useAuthService } from '../services/authAuthService';

// um único useAuthService para o app inteiro
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const authService = useAuthService();
  return <AuthContext.Provider value={authService}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
