
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN;

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiFetch(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error('No se ha configurado la URL de la API.');
  }

  if (!APP_TOKEN) {
    throw new Error('No se ha configurado el token de la aplicación.');
  }

  const userToken = await SecureStore.getItemAsync('user_jwt_token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-token': APP_TOKEN,
      ...(userToken && {
        Authorization: `Bearer ${userToken}`,
      }),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let responseData = {};

  try {
    responseData = responseText ? JSON.parse(responseText) : {};
  } catch {
    responseData = { message: responseText };
  }

  if (!response.ok) {
    const serverMessage = [
  responseData.message,
  responseData.error,
  responseData.errors
    ? JSON.stringify(responseData.errors)
    : null,
  responseData.details
    ? JSON.stringify(responseData.details)
    : null,
]
  .filter(Boolean)
  .join(' | ');

    if (response.status === 401) {
      await SecureStore.deleteItemAsync('user_jwt_token');
      await SecureStore.deleteItemAsync('user_data');

      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    const message = typeof serverMessage === 'string'
      ? serverMessage
      : serverMessage
        ? JSON.stringify(serverMessage)
        : 'El servidor no proporcionó detalles del error.';

    throw new Error(
      `Error ${response.status}: ${message}`
    );
  }

  return responseData;
}
