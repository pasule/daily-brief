import { useCallback, useEffect, useState } from "react";

const SOLVED_LC_KEY = "daily-brief-hot100-solved-v1";
const MASTERED_JAVA_KEY = "daily-brief-java-mastered-v1";
const SYNC_EVENT = "daily-brief-study-progress-sync";

function readNumberSet(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((n): n is number => typeof n === "number"));
  } catch {
    return new Set();
  }
}

function readStringSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((s): s is string => typeof s === "string"));
  } catch {
    return new Set();
  }
}

export function useStudyProgress() {
  const [solvedLeetCode, setSolvedLeetCode] = useState<Set<number>>(() =>
    typeof window === "undefined" ? new Set() : readNumberSet(SOLVED_LC_KEY)
  );
  const [masteredJava, setMasteredJava] = useState<Set<string>>(() =>
    typeof window === "undefined" ? new Set() : readStringSet(MASTERED_JAVA_KEY)
  );

  useEffect(() => {
    const sync = () => {
      setSolvedLeetCode(readNumberSet(SOLVED_LC_KEY));
      setMasteredJava(readStringSet(MASTERED_JAVA_KEY));
    };
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggleLeetCodeSolved = useCallback((problemNumber: number): boolean => {
    const next = readNumberSet(SOLVED_LC_KEY);
    let added = false;
    if (next.has(problemNumber)) {
      next.delete(problemNumber);
    } else {
      next.add(problemNumber);
      added = true;
    }
    try {
      localStorage.setItem(SOLVED_LC_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage quota errors
    }
    setSolvedLeetCode(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
    return added;
  }, []);

  const toggleJavaMastered = useCallback((topicId: string): boolean => {
    const next = readStringSet(MASTERED_JAVA_KEY);
    let added = false;
    if (next.has(topicId)) {
      next.delete(topicId);
    } else {
      next.add(topicId);
      added = true;
    }
    try {
      localStorage.setItem(MASTERED_JAVA_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage quota errors
    }
    setMasteredJava(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
    return added;
  }, []);

  return {
    solvedLeetCode,
    masteredJava,
    toggleLeetCodeSolved,
    toggleJavaMastered,
  };
}
