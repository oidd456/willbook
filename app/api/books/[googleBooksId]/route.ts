import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ googleBooksId: string }> }
) {
  const { googleBooksId } = await params;

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  const url = new URL(`https://www.googleapis.com/books/v1/volumes/${googleBooksId}`);
  if (apiKey) url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) {
    return NextResponse.json({ error: "Google Books request failed" }, { status: 502 });
  }

  const v = await res.json();
  const detail = {
    description: v.volumeInfo?.description ?? null,
  };

  return NextResponse.json(detail);
}
