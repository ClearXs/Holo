import { NextRequest } from 'next/server';
import * as auth from '@/constant/auth';
import withAuthRequest from '@/lib/withAuthRequest';

async function logout(request: NextRequest) {
  const token = request.cookies.get(auth.Token);
  return fetch('https://outline.allio.cc/turbo-api/auth/logout', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-AUTHENTICATION': token?.value || '',
    },
  }).then((res) => {
    if (res.status === 200) {
      return res.json().then(
        (data) =>
          new Response(JSON.stringify(data), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
          })
      );
    } else {
      return new Response(res.statusText, {
        status: res.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  });
}

export const GET = withAuthRequest(logout);
