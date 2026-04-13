import { NextResponse, type NextRequest } from "next/server";

export default async function middleware(request: NextRequest) {
  // Better Auth stores the session in a cookie named "better-auth.session_token" 
  // or similar. We can check for the presence of this cookie prefix.
  const cookies = request.cookies.getAll();
  const hasSession = cookies.some(c => c.name.includes("better-auth.session_token"));

  const { pathname } = request.nextUrl;

  const isAuthPage = pathname.startsWith("/login");
  const isChatPage = pathname.startsWith("/chat");
  const isApiPage = pathname.startsWith("/api/generate");

  // 1. Redirect to login if trying to access protected routes without a session
  if ((isChatPage || isApiPage) && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 2. Redirect to chat if already logged in and trying to access /login
  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL("/chat", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/chat/:path*", 
    "/login", 
    "/api/generate/:path*"
  ],
};


// import { NextResponse, type NextRequest } from "next/server";

// export default async function middleware(request: NextRequest) {
//   // Better Auth stores the session in a cookie named "better-auth.session_token" 
//   // or similar. We can check for the presence of this cookie prefix.
//   const cookies = request.cookies.getAll();
//   const hasSession = cookies.some(c => c.name.includes("better-auth.session_token"));

//   const { pathname } = request.nextUrl;

//   const isAuthPage = pathname.startsWith("/login");
//   const isChatPage = pathname.startsWith("/chat");
//   const isApiPage = pathname.startsWith("/api/generate");
//   const isHomePage = pathname === "/"; // 1. Identify the homepage

//   // 1. Redirect to login if trying to access protected routes without a session
//   if ((isChatPage || isApiPage) && !hasSession) {
//     return NextResponse.redirect(new URL("/login", request.url));
//   }

//   // 2. Redirect to chat if already logged in and trying to access /login OR the homepage
//   if ((isAuthPage || isHomePage) && hasSession) { // 2. Add isHomePage condition
//     return NextResponse.redirect(new URL("/chat", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     "/",            // 3. Add the root path so middleware actually runs here!
//     "/chat/:path*", 
//     "/login", 
//     "/api/generate/:path*"
//   ],
// };