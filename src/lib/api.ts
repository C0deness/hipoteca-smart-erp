export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const DEFAULT_FUNCTIONS_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? 'https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api'
    : 'http://localhost:3001');

export interface RequestOptions<TBody> {
  method?: HttpMethod;
  body?: TBody;
  accessToken?: string;
  headers?: Record<string, string>;
}

export async function apiFetch<TResponse = unknown, TBody = unknown>(
  path: string,
  options: RequestOptions<TBody> = {}
): Promise<TResponse> {
  const { method = 'GET', body, accessToken, headers } = options;
  const url = `${DEFAULT_FUNCTIONS_BASE}${path}`;
  const init: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  };
  
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (fetchError: any) {
    // Capturar errores de red (backend no disponible, CORS, etc.)
    console.error('Error de red al hacer fetch:', fetchError);
    const backendUrl = DEFAULT_FUNCTIONS_BASE;
    const error = new Error(
      `No se pudo conectar con el servidor en ${backendUrl}. Verifica que el backend esté corriendo.`
    );
    (error as any).status = 0;
    (error as any).isNetworkError = true;
    throw error;
  }
  if (!res.ok) {
    const text = await res.text();
    let errorMessage = `API ${method} ${path} -> ${res.status}`;
    let errorCode: string | undefined;
    try {
      const errorJson = JSON.parse(text);
      errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
      errorCode = errorJson.error?.code;
    } catch {
      errorMessage = `${errorMessage}: ${text}`;
    }
    
    // Si el token es inválido, limpiar el localStorage y redirigir al login
    if (res.status === 401 && (errorCode === 'INVALID_TOKEN' || errorMessage.includes('Token inválido'))) {
      localStorage.removeItem('hipoteca_smart_token');
      localStorage.removeItem('hipoteca_smart_user');
      localStorage.removeItem('user');
      // Redirigir al login después de un pequeño delay
      setTimeout(() => {
        window.location.href = '/sign-in';
      }, 100);
    }
    
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    (error as any).code = errorCode;
    throw error;
  }
  const contentType = res.headers.get('content-type') || '';
  return (contentType.includes('application/json')
    ? await res.json()
    : (await res.text())) as TResponse;
}

export const api = {
  health: () => apiFetch<{ ok: boolean; service: string; ts: number }>(`/health`),
  auth: {
    login: (email: string, password: string) => apiFetch<{ token: string; user: any }>(`/auth/login`, { method: 'POST', body: { email, password } }),
    register: (email: string, password: string, name: string, role?: string) => apiFetch<{ token: string; user: any }>(`/auth/register`, { method: 'POST', body: { email, password, name, role } }),
  },
  users: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/users`, { accessToken: token }),
    get: (token: string, id: string) => apiFetch(`/users/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/users/${id}`, { method: 'PUT', accessToken: token, body: data }),
    updatePassword: (token: string, id: string, currentPassword: string, newPassword: string) => apiFetch(`/users/${id}/password`, { method: 'PUT', accessToken: token, body: { currentPassword, newPassword } }),
    remove: (token: string, id: string) => apiFetch(`/users/${id}`, { method: 'DELETE', accessToken: token }),
  },
  me: (token: string) => apiFetch(`/auth/me`, { accessToken: token }),
  clients: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/clients`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/clients`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/clients/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/clients/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/clients/${id}`, { method: 'DELETE', accessToken: token }),
  },
  mortgages: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/mortgages`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/mortgages`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/mortgages/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/mortgages/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/mortgages/${id}`, { method: 'DELETE', accessToken: token }),
  },
  tasks: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/tasks`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/tasks`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/tasks/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/tasks/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/tasks/${id}`, { method: 'DELETE', accessToken: token }),
  },
  payments: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/payments`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/payments`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/payments/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/payments/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/payments/${id}`, { method: 'DELETE', accessToken: token }),
  },
  documents: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/documents`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/documents`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/documents/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/documents/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/documents/${id}`, { method: 'DELETE', accessToken: token }),
  },
  notifications: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/notifications`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/notifications`, { method: 'POST', accessToken: token, body: data }),
    markRead: (token: string, id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PUT', accessToken: token }),
  },
  analytics: {
    stats: (token: string) => apiFetch(`/analytics/stats`, { accessToken: token }),
  },
  settings: {
    getAll: (token: string) => apiFetch(`/settings`, { accessToken: token }),
    get: (token: string, section: string) => apiFetch(`/settings/${section}`, { accessToken: token }),
    update: (token: string, section: string, data: any) => apiFetch(`/settings/${section}`, { method: 'PUT', accessToken: token, body: data }),
  },
  leads: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/leads`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/leads`, { method: 'POST', accessToken: token, body: data }),
    update: (token: string, id: string, data: any) => apiFetch(`/leads/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/leads/${id}`, { method: 'DELETE', accessToken: token }),
  },
  teams: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/teams`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/teams`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/teams/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/teams/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/teams/${id}`, { method: 'DELETE', accessToken: token }),
  },
  kanbanItems: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/kanban-items`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/kanban-items`, { method: 'POST', accessToken: token, body: data }),
    update: (token: string, id: string, data: any) => apiFetch(`/kanban-items/${id}`, { method: 'PUT', accessToken: token, body: data }),
    move: (token: string, id: string, column: string, order?: number) => apiFetch(`/kanban-items/${id}/move`, { method: 'PUT', accessToken: token, body: { column, order } }),
    remove: (token: string, id: string) => apiFetch(`/kanban-items/${id}`, { method: 'DELETE', accessToken: token }),
    sync: (token: string) => apiFetch(`/kanban-items/sync`, { method: 'POST', accessToken: token }),
  },
  export: {
    data: async (token: string, entity: string, format: 'json' | 'csv' | 'excel' | 'xlsx', ids?: string[]) => {
      const url = `${DEFAULT_FUNCTIONS_BASE}/export/${entity}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ format, ids }),
      });
      if (!res.ok) throw new Error(`Export failed: ${res.statusText}`);
      if (format === 'json') {
        return await res.json();
      } else {
        const blob = await res.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = res.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || `${entity}-export.${format === 'excel' || format === 'xlsx' ? 'xlsx' : 'csv'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
      }
    },
  },
  import: {
    data: (token: string, entity: string, data: any, format: 'json' | 'csv' = 'json') => apiFetch(`/import/${entity}`, { method: 'POST', accessToken: token, body: { data, format } }),
  },
  reports: {
    get: (token: string, params?: { startDate?: number; endDate?: number; type?: string }) => {
      const query = params ? `?${new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : '';
      return apiFetch<{ items: any[] }>(`/reports${query}`, { accessToken: token });
    },
    pdf: async (token: string, type: string, data?: any) => {
      const url = `${DEFAULT_FUNCTIONS_BASE}/reports/pdf`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ type, data }),
      });
      if (!res.ok) throw new Error(`PDF generation failed: ${res.statusText}`);
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `reporte-${type}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    },
  },
};


