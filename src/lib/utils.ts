import { clsx, type ClassValue } from 'clsx';
import { NextRequest } from 'next/server';
import { twMerge } from 'tailwind-merge';
import * as auth from '@/constant/auth';
import Authentication from '@/types/authentication';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const validateAuthentication = (request: NextRequest) => {
  const authenticationValue = request.cookies.get(auth.Authentication)?.value;
  if (authenticationValue === undefined) {
    return false;
  }
  let authentication: Authentication;
  try {
    authentication = JSON.parse(authenticationValue);
  } catch (error) {
    console.log('Error parsing authentication cookie:', error);
    return false;
  }

  if (!checkAuthenticationEffectiveness(authentication)) {
    return false;
  }

  try {
    const expiresAt = new Date(authentication.expiresAt);
    const now = new Date();
    if (expiresAt.getTime() < now.getTime()) {
      return false;
    }
  } catch (error) {
    return false;
  }
  return true;
};

const checkAuthenticationEffectiveness = (authentication: Authentication) => {
  if (
    authentication.id === undefined ||
    authentication.expiresAt === undefined
  ) {
    return false;
  }
  return true;
};

export const fileToUint8Array = (file: File): Promise<Uint8Array> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const arrayBuffer = reader.result as ArrayBuffer;
      const uint8Array = new Uint8Array(arrayBuffer);
      resolve(uint8Array);
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    reader.readAsArrayBuffer(file);
  });
};
