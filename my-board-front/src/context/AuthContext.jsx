import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [sessionId, setSessionId] = useState(() => localStorage.getItem("session_id"));
    // useEffect for reading is no longer needed since we read on init


    const login = (id) => {
        localStorage.setItem("session_id", id);
        setSessionId(id);
    };

    const logout = () => {
        localStorage.removeItem("session_id");
        setSessionId(null);
    };

    return (
        <AuthContext.Provider value={{ sessionId, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}