import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";
import { translations } from "@/i18n";

const AppCtx = createContext(null);
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ls = {
  get(k, d) { try { return localStorage.getItem(k) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} },
  rm(k) { try { localStorage.removeItem(k) } catch {} },
};

export const AppProvider = ({ children }) => {
  const [lang, setLang] = useState(ls.get("dj_lang", "en"));
  const [token, setToken] = useState(ls.get("dj_token", ""));
  const [user, setUser] = useState(null);

  useEffect(() => { ls.set("dj_lang", lang); }, [lang]);

  const api = axios.create({ baseURL: API });
  api.interceptors.request.use((cfg) => {
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
  });

  const refreshMe = useCallback(async () => {
    if (!token) return;
    try {
      const r = await api.get("/auth/me");
      setUser(r.data);
    } catch { setToken(""); ls.rm("dj_token"); }
  }, [token]);

  useEffect(() => { refreshMe(); }, [refreshMe]);

  const login = async (email, password) => {
    const r = await api.post("/auth/login", { email, password });
    ls.set("dj_token", r.data.token);
    setToken(r.data.token); setUser(r.data.user);
    return r.data.user;
  };
  const register = async (payload) => {
    const r = await api.post("/auth/register", payload);
    ls.set("dj_token", r.data.token);
    setToken(r.data.token); setUser(r.data.user);
    return r.data.user;
  };
  const logout = () => { ls.rm("dj_token"); setToken(""); setUser(null); };

  const t = translations[lang] || translations.en;

  return (
    <AppCtx.Provider value={{ lang, setLang, t, token, user, login, register, logout, api, API }}>
      {children}
    </AppCtx.Provider>
  );
};

export const useApp = () => useContext(AppCtx);
