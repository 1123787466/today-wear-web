import { AUTH_KEY } from "./constants";

export function getStoredPhone(): string | null {
  try {
    return localStorage.getItem(AUTH_KEY);
  } catch {
    return null;
  }
}

export function savePhone(phone: string): void {
  localStorage.setItem(AUTH_KEY, phone);
}

export function clearPhone(): void {
  localStorage.removeItem(AUTH_KEY);
}

export function isValidPhone(phone: string): boolean {
  return /^1\d{10}$/.test(phone);
}

export function isValidOtp(otp: string): boolean {
  return otp.length === 6 && otp === "123456";
}
