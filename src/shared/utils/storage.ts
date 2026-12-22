// Безпечна робота з localStorage: у приватному режимі або без доступу гра працює далі.
export function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

// Повертає false, якщо записати не вдалося (немає доступу або переповнено).
export function saveState(key: string, value: unknown): boolean {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Сховище недоступне: стан не збережеться після оновлення сторінки.
    return false;
  }
}
