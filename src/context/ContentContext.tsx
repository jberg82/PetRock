"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { FilteredContentPack } from "@/types/content";
import { fetchContent } from "@/lib/contentClient";
import { usePlayerStore } from "@/store/playerStore";

interface ContentContextValue {
  content: FilteredContentPack | null;
  loading: boolean;
  error: string | null;
}

const ContentContext = createContext<ContentContextValue>({
  content: null,
  loading: true,
  error: null,
});

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<FilteredContentPack | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const validateEquipped = usePlayerStore((s) => s.validateEquipped);
  const checkAndResetQuests = usePlayerStore((s) => s.checkAndResetQuests);
  const applyDecay = usePlayerStore((s) => s.applyDecay);

  useEffect(() => {
    fetchContent()
      .then((c) => {
        setContent(c);
        validateEquipped(c);
        checkAndResetQuests(c);
        applyDecay();
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ContentContext.Provider value={{ content, loading, error }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
