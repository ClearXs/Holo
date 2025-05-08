export async function POST(request: Request) {
  const formdata = await request.json();

  return fetch('http://localhost:8600/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-LOGIN-MODE': 'EMPTY',
    },
    body: JSON.stringify(formdata),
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
