import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const isKitchenRoute = request.nextUrl.pathname.startsWith("/kitchen");
  const isLoginRoute = request.nextUrl.pathname === "/kitchen/login";

  if (!isKitchenRoute) {
    return response;
  }

  if (!user && !isLoginRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/kitchen/login";
    return NextResponse.redirect(loginUrl);
  }

  if (user && isLoginRoute) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/kitchen";
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  matcher: ["/kitchen/:path*"]
};
