import nifiClient, { setAuthToken, warmupCurrentUser } from '../http/nifiClient';

export async function fetchNiFiToken(username: string, password: string): Promise<string> {
  const params = new URLSearchParams();
  params.append('username', username);
  params.append('password', password);

  const resp = await nifiClient.post('/access/token', params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    withCredentials: true,
    transformResponse: [(d) => d],
  });

  const token = resp && (resp as any).data ? (resp as any).data : '';
  if (token) {
    setAuthToken(token);
    await warmupCurrentUser();
  }

  return token;
}

export async function createProcessGroup(
  parentId: string,
  name: string,
  x = 10,
  y = 10
): Promise<any> {
  const body = {
    revision: { version: 0, clientId: 'web' },
    component: { name, position: { x, y } },
  };

  const resp = await nifiClient.post(`/process-groups/${parentId}/process-groups`, body, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  return (resp as any).data;
}

export function setAuthBearer(token: string | null): void {
  setAuthToken(token);
}

