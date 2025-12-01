const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

const withBase = (path: string) => `${API_URL.replace(/\/$/, "")}${path}`;

const toJson = async (response: Response) => {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || response.statusText);
  }
  return response.status === 204 ? null : response.json();
};

export const httpClient = {
  get: (path: string) => fetch(withBase(path)).then(toJson),
  post: (path: string, body: unknown) =>
    fetch(withBase(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(toJson),
  patch: (path: string, body: unknown) =>
    fetch(withBase(path), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(toJson),
  delete: (path: string) =>
    fetch(withBase(path), {
      method: "DELETE"
    }).then(toJson)
};
