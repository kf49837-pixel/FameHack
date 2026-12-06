import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('sahulatUser') || 'null'));

  const login = (userData) => {
    localStorage.setItem('sahulatUser', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('sahulatUser');
    setUser(null);
  };

  const updateWallet = (newBalance) => {
    if (!user) return;
    const updated = { ...user, walletBalance: newBalance };
    localStorage.setItem('sahulatUser', JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateWallet }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
