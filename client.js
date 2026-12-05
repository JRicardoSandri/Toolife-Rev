const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
export async function api(path, method='GET', body, token) {
  if (!base) throw Error('Configure EXPO_PUBLIC_API_URL para conectar ao servidor.');
  const response = await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
  const data = await response.json();
  if (!response.ok) throw Object.assign(Error(data.error || 'Falha na conexão'),{status:response.status});
  return data;
}
