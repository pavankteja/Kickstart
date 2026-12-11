function decodeToken(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const user = JSON.parse(atob(payload));
    if (user.exp && user.exp * 1000 < Date.now()) return null;
    return user;
  } catch (e) {
    return null;
  }
}

export function getUser() {
  const token = localStorage.getItem("token");
  const user = token ? decodeToken(token) : null;
  if (!user) localStorage.removeItem("token");
  return user;
}

export function saveToken(token) {
  if (token) localStorage.setItem("token", token);
}

export function getToken() {
  return localStorage.getItem("token");
}
