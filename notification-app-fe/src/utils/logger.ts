const VALID_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
const VALID_PACKAGES = new Set([
  'api', 'component', 'hook', 'page', 'state', 'style', // Frontend packages
  'auth', 'config', 'middleware', 'utils' // Shared packages
]);

export interface LogPayload {
  stack: string;
  level: string;
  packageName: string;
  message: string;
  timestamp: string;
}

/**
 * Logs a message to the AffordMed evaluation logging service.
 * Performs rigorous validations and fails gracefully.
 */
export async function Log(
  stack: string,
  level: string,
  packageName: string,
  message: string
): Promise<void> {
  // 1. Validation
  if (!stack || typeof stack !== 'string' || stack.trim() === '') {
    return; // Fail gracefully
  }

  const normalizedLevel = level.toLowerCase().trim();
  if (!VALID_LEVELS.has(normalizedLevel)) {
    return; // Fail gracefully
  }

  const normalizedPackage = packageName.toLowerCase().trim();
  if (!VALID_PACKAGES.has(normalizedPackage)) {
    return; // Fail gracefully
  }

  if (!message || typeof message !== 'string') {
    return; // Fail gracefully
  }

  const payload: LogPayload = {
    stack: stack.trim(),
    level: normalizedLevel,
    packageName: normalizedPackage,
    message: message.trim(),
    timestamp: new Date().toISOString()
  };

  // 2. Transmit Log
  try {
    const token = localStorage.getItem('auth_token') || '';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch('http://4.224.186.213/evaluation-service/logs', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      // Fail gracefully without console logging
    }
  } catch (error) {
    // Fail gracefully without console logging
  }
}
