const API_URL = "http://localhost:8000"

export const loginAPI = async (email, password) => {
  const response = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })

  if (!response.ok) {
    throw new Error("Login failed")
  }

  return response.json()
  // Returns: { access_token, token_type, user: { id, name, email, role } }
}

export const registerAPI = async (name, email, password) => {
  const response = await fetch(`${API_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  })

  if (!response.ok) {
    throw new Error("Registration failed")
  }

  return response.json()
}