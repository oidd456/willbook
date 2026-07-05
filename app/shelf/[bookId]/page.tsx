"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Book, ReadingProgress, STATUS_LABELS } from "@/lib/types";
import { Toast } from "@/components/Toast";

function getFinishEstimate(progress: ReadingProgress[], pageCount: number | null): string | null {
  if (!pageCount || progress.length < 2) return null;

  const sorted = [...progress].sort(
    (a, b) => new Date(a.logged_at).getTime() - new Date(b.logged_at).getTime()
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const pagesRead = last.page - first.page;
  const msElapsed = new Date(last.logged_at).getTime() - new Date(first.logged_at).getTime();
  const daysElapsed = msElapsed / (1000 * 60 * 60 * 24);

  if (pagesRead <= 0 || daysElapsed <= 0) return null;

  const pagesPerDay = pagesRead / daysElapsed;
  const pagesRemaining = pageCount - last.page;
  if (pagesRemaining <= 0) return null;

  const daysLeft = Math.ceil(pagesRemaining / pagesPerDay);
  const finishDate = new Date();
  finishDate.setDate(finishDate.getDate() + daysLeft);
  const dateStr = finishDate.toLocaleDateString("en-US", { month: "long", day: "numeric" });

  return `At your current pace (~${Math.round(pagesPerDay)} pages/day), you'll finish in ~${daysLeft} day${daysLeft === 1 ? "" : "s"} — around ${dateStr}.`;
}

export default function BookDetailPage() {
  const params = useParams();
  const bookId = params.bookId as string;

  const [book, setBook] = useState<Book | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [progress, setProgress] = useState<ReadingProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputPage, setInputPage] = useState("");
  const [inputNote, setInputNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadBook() {
      const { data } = await supabase
        .from("books")
        .select("*")
        .eq("id", bookId)
        .single();

      if (!data) {
        setLoading(false);
        return;
      }

      setBook(data as Book);

      const res = await fetch(`/api/books/${data.google_books_id}`);
      if (res.ok) {
        const detail = await res.json();
        setDescription(detail.description ?? null);
      }

      const { data: progressData } = await supabase
        .from("reading_progress")
        .select("*")
        .eq("book_id", bookId)
        .order("logged_at", { ascending: false });
      if (progressData) setProgress(progressData as ReadingProgress[]);

      setLoading(false);
    }

    loadBook();
  }, [bookId]);

  async function handleProgressUpdate() {
    if (!book) return;
    const page = parseInt(inputPage, 10);
    if (!page || page < 1) return;

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data: newEntry, error } = await supabase
      .from("reading_progress")
      .insert({ book_id: bookId, user_id: userData.user.id, page, note: inputNote || null })
      .select()
      .single();

    if (error) return;

    setProgress((prev) => [newEntry as ReadingProgress, ...prev]);
    setInputPage("");
    setInputNote("");
    setToast("Progress updated");
    inputRef.current?.focus();
  }

  if (loading) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-10">
        <p className="text-gray-500">Loading…</p>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-10">
        <p className="text-gray-500">Book not found.</p>
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-10 flex flex-col gap-8">
      <Link href="/shelf" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
        ← Back to shelf
      </Link>

      <div className="flex gap-6">
        {book.cover_url && (
          <div className="relative w-28 h-44 flex-shrink-0">
            <Image
              src={book.cover_url}
              alt={book.title}
              fill
              className="object-contain"
              sizes="112px"
            />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
          <p className="text-gray-600">{book.author}</p>
          {book.page_count && (
            <p className="text-sm text-gray-500">{book.page_count} pages</p>
          )}
          <p className="text-sm text-gray-500 mt-1">{STATUS_LABELS[book.status]}</p>
        </div>
      </div>

      {book.status === "currently_reading" && (
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-gray-900">Log progress</h2>
          {progress[0] && (
            <p className="text-sm text-gray-500">
              Last update: page {progress[0].page}
              {book.page_count && ` — ${Math.round((progress[0].page / book.page_count) * 100)}%`}
            </p>
          )}
          {getFinishEstimate(progress, book.page_count) && (
            <p className="text-sm text-indigo-600">
              {getFinishEstimate(progress, book.page_count)}
            </p>
          )}
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="number"
              min={1}
              max={book.page_count ?? undefined}
              value={inputPage}
              onChange={(e) => setInputPage(e.target.value)}
              placeholder="Page number"
              className="w-32 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 py-1.5 px-3 text-sm"
            />
            <button
              onClick={handleProgressUpdate}
              disabled={!inputPage}
              className="rounded-lg border border-gray-900 bg-gray-900 text-white py-1.5 px-4 text-sm font-medium disabled:opacity-50 hover:bg-gray-700 hover:border-gray-700 transition-colors"
            >
              Update
            </button>
          </div>
          <textarea
            value={inputNote}
            onChange={(e) => setInputNote(e.target.value)}
            placeholder="Add a note (optional)"
            rows={3}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 text-gray-700 py-1.5 px-3 text-sm resize-none"
          />
        </div>
      )}

      {description && (
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-gray-900">About this book</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{description}</p>
        </div>
      )}

      {progress.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-gray-900">Reading history</h2>
          <ol className="flex flex-col gap-2">
            {progress.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-0.5 text-sm border-l-2 border-gray-200 pl-3">
                <span className="text-gray-900 font-medium">
                  Page {entry.page}
                  {book.page_count && (
                    <span className="text-gray-400 font-normal"> — {Math.round((entry.page / book.page_count) * 100)}%</span>
                  )}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(entry.logged_at).toLocaleDateString()}
                </span>
                {entry.note && (
                  <p className="text-gray-600 mt-0.5">{entry.note}</p>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </main>
  );
}
