import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/lib/session";
import { appUrl } from "@/lib/url";

export async function POST(request: NextRequest) {
  await destroySession();
  return NextResponse.redirect(appUrl("/", request), { status: 303 });
}
