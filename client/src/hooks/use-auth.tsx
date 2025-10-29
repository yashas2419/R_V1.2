import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertUserSchema, User as SelectUser, InsertUser } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

type AuthContextType = {
  user: SelectUser | null;
  isLoading: boolean;
  error: Error | null;
  login: (credentials: LoginData) => Promise<void>;
  logout: () => Promise<void>;
  register: (credentials: RegisterData) => Promise<void>;
  loginMutation: UseMutationResult<{user: SelectUser} & { redirectUrl?: string }, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<{user: SelectUser}, Error, RegisterData>;
};

type LoginData = {
  email: string;
  password: string;
};

type RegisterData = {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "admin" | "teacher" | "student" | "guardian";
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const {
    data: userResponse,
    error,
    isLoading,
  } = useQuery<{user: SelectUser} | undefined, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const user = userResponse?.user;

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      return await res.json();
    },
    onSuccess: (response: {user: SelectUser} & { redirectUrl?: string }) => {
      queryClient.setQueryData(["/api/user"], response);
      toast({
        title: "Welcome back!",
        description: `Logged in successfully as ${response.user.firstName} ${response.user.lastName}`,
      });
      
      // Redirect based on role
      if (response.redirectUrl) {
        setLocation(response.redirectUrl);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterData) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      return await res.json();
    },
    onSuccess: (response: {user: SelectUser}) => {
      queryClient.setQueryData(["/api/user"], response);
      toast({
        title: "Account created!",
        description: `Welcome ${response.user.firstName} ${response.user.lastName}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      console.log('Starting logout process...');

      try {
        // Call server logout endpoint
        console.log('Calling server logout...');
        const serverLogoutResponse = await apiRequest("POST", "/api/logout");
        console.log('Server logout response:', serverLogoutResponse);

        // Verify server logout was successful
        if (!serverLogoutResponse.ok) {
          throw new Error('Server logout failed');
        }

        console.log('Logout process completed successfully');
      } catch (error) {
        console.error('Logout error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      console.log('Logout onSuccess triggered');

      // Clear all React Query caches AFTER server logout is confirmed
      console.log('Clearing query cache...');
      queryClient.clear();
      queryClient.invalidateQueries();

      // Clear all local storage related to auth
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('supabase') || key.includes('auth'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));

      // Clear session storage
      sessionStorage.clear();

      // Clear any cookies that might contain auth data
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      console.log('All caches and storage cleared');

      // Force a complete page reload to auth page with a small delay to ensure cleanup
      console.log('Redirecting to /auth...');
      setTimeout(() => {
        window.location.href = '/auth';
      }, 100);
    },
    onError: (error: Error) => {
      console.error('Logout onError triggered:', error);
      // Even if logout fails, try to clear client-side data and redirect
      queryClient.clear();
      sessionStorage.clear();
      localStorage.clear();
      window.location.href = '/auth';

      toast({
        title: "Logged out",
        description: "You have been logged out (with some issues)",
      });
    },
  });

  const login = async (credentials: LoginData) => {
    await loginMutation.mutateAsync(credentials);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  const register = async (credentials: RegisterData) => {
    await registerMutation.mutateAsync(credentials);
  };

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        login,
        logout,
        register,
        loginMutation,
        logoutMutation,
        registerMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
