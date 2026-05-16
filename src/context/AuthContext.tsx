import { createContext, useState, useEffect, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';

// описание пользователя
interface User {
    email: string;
    role: string;
    avatarUrl: string;
}

// Описание того, что будет доступно всему приложению
interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    token: null,
    login: () => {},
    logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        if (token) {
            try {
                // Расшифровка токена
                const decoded: any = jwtDecode(token);

                const roleKey = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
                const emailKey = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";

                setUser({
                    email: decoded.email || decoded[emailKey] || '',
                    role: decoded.role || decoded[roleKey] || 'User',
                    avatarUrl: decoded.AvatarUrl || '',
                });
                
                // Сохраняем токен, чтобы не разлогинило при обновлении страницы
                localStorage.setItem('token', token);
            } catch (error) {
                console.error("Ошибка расшифровки токена", error);
                logout(); // Если токен сломан - выход
            }
        } else {
            setUser(null);
            localStorage.removeItem('token');
        }
    }, [token]);

    const login = (newToken: string) => {
        setToken(newToken);
    };

    const logout = () => {
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};