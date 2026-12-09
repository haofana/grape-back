import { verifyToken } from '@/lib/jwt';
import { NextResponse } from 'next/server';

function getCookie(req, name) {
  const cookieStr = req.headers.get('cookie') || '';
  const pairs = cookieStr.split('; ');
  for (const p of pairs) {
    const [k, v] = p.split('=');
    if (k === name) return v;
  }
  return undefined;
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = getCookie(request, 'token');
  console.log('parsed token:', token);

  if (pathname === '/admin/login') {
    if (token) {
      const payload = await verifyToken(token);
      console.log('登录页校验payload：', payload);
      if (payload) {
        return NextResponse.redirect(new URL('/admin/menu', request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/admin')) {
    if (!token) {
      console.log('无token，跳转登录');
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    const payload = await verifyToken(token);
    console.log('后台校验payload：', payload);
    if (!payload) {
      console.log('token校验失败，跳转登录（不删cookie）');
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*']
}
