'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { auth } from './firebase'
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, type User } from 'firebase/auth'
import type { AdminUser } from './types'

interface AuthContextType {
  user: AdminUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function mapFirebaseUser(user: User | null): AdminUser | null {
  if (!user || !user.email) return null
  return { email: user.email, isAuthenticated: true }
}

function getFirebaseErrorMessage(code: string) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password'
    case 'auth/invalid-email':
      return 'Please enter a valid email address'
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please try again later.'
    case 'auth/configuration-not-found':
      return 'Firebase authentication is not configured. Using demo mode.'
    default:
      return 'Login failed. Please try again.'
  }
}

// Mock authentication for development
const MOCK_USERS = [
  { email: 'admin@example.com', password: 'Password123' },
  { email: 'demo@example.com', password: 'demo123' }
]

let mockUser: AdminUser | null = null

function mockLogin(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.email === email && u.password === password)
      if (user) {
        mockUser = { email: user.email, isAuthenticated: true }
        resolve({ success: true })
      } else {
        resolve({ success: false, error: 'Invalid email or password' })
      }
    }, 500) // Simulate network delay
  })
}

function mockLogout() {
  mockUser = null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [useMockAuth, setUseMockAuth] = useState(true) // Default to mock auth

  useEffect(() => {
    // Start with mock auth since Firebase is not configured
    setUser(mockUser)
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Use mock auth directly since Firebase is not configured
    console.log('Using mock authentication')
    return mockLogin(email, password).then(result => {
      if (result.success) {
        setUser(mockUser)
      }
      return result
    })
  }

  const logout = async () => {
    if (useMockAuth) {
      mockLogout()
      setUser(null)
      return
    }

    try {
      await signOut(auth)
      setUser(null)
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
