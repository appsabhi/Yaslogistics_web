const API_BASE_URL = '/api';

async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch (err) {
    const networkErr = new Error('Unable to connect to the server. Please check your internet connection.');
    networkErr.code = 'NETWORK_ERROR';
    networkErr.cause = err;
    throw networkErr;
  }
}

export async function apiGet(endpoint) {
  const response = await safeFetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const error = new Error(`API request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export async function checkApiHealth() {
  return apiGet('/health');
}

export async function submitContactForm(payload) {
  const response = await safeFetch(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}
