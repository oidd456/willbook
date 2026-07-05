import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const list = req.nextUrl.searchParams.get("list");
  if (!list) {
    return NextResponse.json({ error: "Missing list" }, { status: 400 });
  }

  const apiKey = process.env.NYT_BOOKS_API_KEY;
  const res = await fetch(
    `https://api.nytimes.com/svc/books/v3/lists/current/${list}.json?api-key=${apiKey}`
  );

  if (!res.ok) {
    return NextResponse.json({ error: "NYT request failed" }, { status: 502 });
  }

  const data = await res.json();
  const books = (data.results?.books ?? []).map((b: any) => ({
    title: b.title,
    author: b.author,
    description: b.description,
    cover_url: b.book_image,
    rank: b.rank,
    weeks_on_list: b.weeks_on_list,
    isbn13: b.primary_isbn13,
  }));

  return NextResponse.json({ display_name: data.results?.display_name, books });
}
