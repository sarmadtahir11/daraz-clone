
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const requestOptions: RequestInit = {
    ...options,
    credentials: "include",
  };

  let response = await fetch(url, requestOptions);

  // Login/signup/logout/refresh par automatic refresh nahi karna
  const skipRefresh = [
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/logout",
    "/api/auth/refresh",
  ].some((path) => url.includes(path));

  // Access token expire ho to refresh karke request dobara bhejo
  if (response.status === 401 && !skipRefresh) {
    const refreshResponse = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });

    if (refreshResponse.ok) {
      response = await fetch(url, requestOptions);
    }
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data as T;
}
