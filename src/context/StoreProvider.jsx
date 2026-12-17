import { useCallback, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { storeContext } from "./storeContext";
import { getProfileImageUrl } from "../utils/user";

// Expiry time of a token in ms, or null if the token is missing or malformed
function getTokenExpiry(authToken) {
  try {
    return authToken ? jwtDecode(authToken).exp * 1000 : null;
  } catch {
    return null;
  }
}

// Read the saved token, throwing it away if it is malformed or expired
function getSavedToken() {
  const savedToken = localStorage.getItem("token");
  const expiry = getTokenExpiry(savedToken);
  if (!expiry || expiry < Date.now()) {
    localStorage.removeItem("token");
    return null;
  }
  return savedToken;
}

// Fetch the logged in user's promises. Returns null if the token was rejected.
async function fetchPromises(apiUrl, authToken) {
  const response = await fetch(`${apiUrl}/promise/allpromises`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });

  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`Could not load promises (${response.status})`);
  return response.json();
}

// Fetch the logged in user's profile, or null if it can't be loaded
async function fetchProfile(apiUrl, authToken) {
  const response = await fetch(`${apiUrl}/profile/single`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  });
  if (!response.ok) return null;
  const data = await response.json();
  const profile = data.profile || null;
  return profile
    ? { ...profile, profileImageUrl: getProfileImageUrl(profile, apiUrl) }
    : null;
}

export const StoreProvider = ({ children }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [promises, setPromises] = useState([]);
  const [profile, setProfile] = useState(null);

  const apiUrl = import.meta.env.VITE_BACKEND_URL;
  const [token, setToken] = useState(getSavedToken);
  const isAuth = Boolean(token);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setPromises([]);
    setProfile(null);
  }, []);

  // Kept for components that sign the user out with setIsAuth(false)
  const setIsAuth = useCallback(
    (value) => {
      if (!value) logout();
    },
    [logout],
  );

  // Reload promises on demand, e.g. after changes made elsewhere
  const getAllPromises = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchPromises(apiUrl, token);
      // Token rejected by the server, so sign the user out
      if (data === null) logout();
      else setPromises(data);
    } catch (error) {
      console.log(error);
    }
  }, [apiUrl, token, logout]);

  // Load promises whenever the user logs in
  useEffect(() => {
    if (!token) return;
    let ignore = false;

    fetchPromises(apiUrl, token)
      .then((data) => {
        if (ignore) return;
        if (data === null) logout();
        else setPromises(data);
      })
      .catch((error) => console.log(error));

    return () => {
      ignore = true;
    };
  }, [apiUrl, token, logout]);

  // Load the profile (used for the name and initials in the navbar)
  useEffect(() => {
    if (!token) return;
    let ignore = false;

    fetchProfile(apiUrl, token)
      .then((data) => {
        if (!ignore) setProfile(data);
      })
      .catch((error) => console.log(error));

    return () => {
      ignore = true;
    };
  }, [apiUrl, token]);

  // Sign the user out automatically when their token expires
  useEffect(() => {
    const expiry = getTokenExpiry(token);
    if (!expiry) return;
    // setTimeout can't wait longer than ~24.8 days, so cap the delay
    const delay = Math.min(Math.max(expiry - Date.now(), 0), 2147483647);
    const timer = setTimeout(logout, delay);
    return () => clearTimeout(timer);
  }, [token, logout]);

  const contextObj = {
    isAuth,
    setIsAuth,
    email,
    setEmail,
    apiUrl,
    password,
    setPassword,
    isLoading,
    setIsLoading,
    promises,
    setPromises,
    token,
    setToken,
    getAllPromises,
    logout,
    profile,
    setProfile,
  };

  return (
    <storeContext.Provider value={contextObj}>{children}</storeContext.Provider>
  );
};
