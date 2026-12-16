import { NextRequest, NextResponse } from "next/server";

// Start with a clean URL so saved invitations cannot carry guest details over.
export function proxy(request: NextRequest) {
  const home = request.nextUrl.clone();
  home.pathname = "/";
  home.search = "";
  return NextResponse.redirect(home, 308);
}

export const config = {
  matcher: ["/rsvp/:path*", "/guest-information/:path*", "/faqs", "/venue"],
};
