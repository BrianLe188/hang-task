import { NextRequest, NextResponse } from "next/server";
import { getSessionValue } from "./actions/auth";

export { auth } from "@/auth";

const protectedRoutes = ["/", "/tasks", "/todolist", "/members"];

const findCurrentRoute = (pathname: string) => {
  return protectedRoutes.find((route) =>
    new RegExp(`^${route.replace(/:\w+/g, "\\w+")}$`).test(pathname),
  );
};

export default async function middleware(request: NextRequest) {
  const { userInfo } = await getSessionValue();

  const currentRoute = findCurrentRoute(request.nextUrl.pathname);

  if (currentRoute) {
    if (!userInfo) {
      const absoluteURL = new URL("/login", request.nextUrl.origin);

      return NextResponse.redirect(absoluteURL.toString());
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
