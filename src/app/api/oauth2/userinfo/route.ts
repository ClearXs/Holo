import * as auth from '@/constant/auth';
import { NextRequest } from 'next/server';

export default async function GET(request: NextRequest) {
  const token = request.cookies.get(auth.Token);
  fetch('http://localhost:8600/auth/current-user', {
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
