const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4444'

export async function loginRequest(email, password) {
  let res
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.')
  }

  const body = await res.json().catch(() => null)
  if (!res.ok || !body?.data) {
    throw new Error(body?.message || 'Sign in failed. Please try again.')
  }
  return body.data // { userId, name, email, role, token }
}

export const saveUser = (user) => localStorage.setItem('user', JSON.stringify(user))
