import { API_URL, TOKEN_KEY, USER_KEY, ROLE_ADMIN } from "./constants";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// When the login has expired: clear everything and go to the right login page
function handleExpiredSession() {
  let wasAdmin = false;

  try {
    const savedUser = JSON.parse(localStorage.getItem(USER_KEY));
    wasAdmin = savedUser.role === ROLE_ADMIN;
  } catch (error) {
    wasAdmin = false;
  }

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = wasAdmin ? "/admin/login" : "/login";
}

// Sends a request to the backend and gives back the answer as an object.
// If something goes wrong, it throws an error with a clear message.
export async function apiRequest(path, method, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  const options = { method: method, headers: headers };
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + path, options);
  } catch (error) {
    throw new Error("Cannot reach the server. Is it running?");
  }

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  // A logged in person with a 401 means the login expired
  if (response.status === 401 && token && !path.startsWith("/auth/")) {
    handleExpiredSession();
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    const requestError = new Error(data.message || "Something went wrong.");
    requestError.status = response.status;
    throw requestError;
  }

  return data;
}
