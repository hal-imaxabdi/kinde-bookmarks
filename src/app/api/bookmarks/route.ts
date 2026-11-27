// The proxy already blocks unauthenticated POST/DELETE requests with a 401,
// but we check again here. Never rely on one layer alone: if someone later
// changes the proxy matcher, this route is still safe.
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { NextResponse } from "next/server";
import { addBookmark, removeBookmark } from "@/lib/bookmarks";

async function getUserId(): Promise<string | null> {
  const { isAuthenticated, getUser } = getKindeServerSession();
  if (!(await isAuthenticated())) return null;
  const user = await getUser();
  return user?.id ?? null;
}

const unauthorized = () =>
  NextResponse.json({ error: "session_expired" }, { status: 401 });

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
  } catch {
    return NextResponse.json({ error: "invalid_url" }, { status: 400 });
  }

  return NextResponse.json(await addBookmark(userId, url, title), { status: 201 });
}

export async function DELETE(req: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });

  await removeBookmark(userId, id);
  return new NextResponse(null, { status: 204 });
}
