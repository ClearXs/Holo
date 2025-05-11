import { NextRequest, NextResponse } from 'next/server';
import { validateAuthentication } from './utils';

const withAuthRequest = (handler: (req: NextRequest) => Promise<Response>) => {
  return async (req: NextRequest): Promise<Response> => {
    const valid = validateAuthentication(req);
    if (!valid) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    return handler(req).then((res) => {
      if (res.status === 401) {
        return NextResponse.redirect(new URL('/login', req.url));
      } else {
        return res;
      }
    });
  };
};

export default withAuthRequest;
