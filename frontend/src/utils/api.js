const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export async function sendMessage(message, history, personality) {
  const response = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, personality })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.fallback || data.error || 'Failed to get AI response');
  }

  return data;
}

export async function getPersonalities() {
  const response = await fetch(`${API_URL}/personalities`);
  if (!response.ok) throw new Error('Failed to fetch personalities');
  return response.json();
}
