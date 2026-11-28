import { createContext, useContext, useState } from "react";
import { TOKEN_KEY, USER_KEY } from "./constants";

const AuthContext = createContext(null);

// Reads the saved login (if any) when the page opens
function readSavedUser() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    if (token && savedUser) {
      return JSON.parse(savedUser);
    }
  } catch (error) {
    return null;
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser());

  function saveLogin(token, userData) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user: user, saveLogin: saveLogin, logout: logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
