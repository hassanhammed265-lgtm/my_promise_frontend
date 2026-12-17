import { jwtDecode } from 'jwt-decode'

// Email stored in the login token, or '' if there is none
export function getEmail(token) {
  try {
    return token ? jwtDecode(token).email : ''
  } catch {
    return ''
  }
}

// Up to two initials from the full name, falling back to the first letter of the email
export function getInitials(fullName, email) {
  if (fullName?.trim()) {
    return fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('')
  }
  return email ? email.charAt(0).toUpperCase() : ''
}

export function getProfileImageUrl(profile, apiUrl) {
  const imagePath = profile?.profileImageUrl || profile?.avatar
  if (!imagePath) return null

  try {
    return new URL(imagePath.replace(/\\/g, '/'), `${apiUrl.replace(/\/+$/, '')}/`).href
  } catch {
    return imagePath
  }
}
