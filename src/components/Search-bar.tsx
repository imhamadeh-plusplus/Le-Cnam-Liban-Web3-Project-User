"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { INPUT_LIMITS } from "@/lib/validation";

export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  function handleSearch(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim().slice(0, INPUT_LIMITS.SEARCH_QUERY_MAX);
    if (!trimmed) {
      router.push("/");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function handleClear() {
    setQuery("");
    inputRef.current?.focus();
    if (pathname === "/search") {
      router.push("/");
    }
  }

  return (
    <form onSubmit={handleSearch} className="relative w-full">
      <button
        type="submit"
        aria-label="Search"
        className="absolute inset-y-0 left-3.5 flex items-center text-muted hover:text-foreground transition-colors"
      >
        <MagnifyingGlassIcon size={18} weight="bold" />
      </button>

      <input
        ref={inputRef}
        type="text"
        maxLength={INPUT_LIMITS.SEARCH_QUERY_MAX}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search videos, channels..."
        className="w-full rounded-full border border-border-subtle bg-surface py-2 pl-11 pr-9 text-sm text-foreground placeholder-muted outline-none focus:border-accent focus:bg-canvas transition-colors"
      />

      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute inset-y-0 right-3 flex items-center text-muted hover:text-foreground"
        >
          <XIcon size={15} weight="bold" />
        </button>
      )}
    </form>
  );
}
