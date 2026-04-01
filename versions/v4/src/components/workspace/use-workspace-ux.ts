"use client";

import { useEffect } from "react";

interface UseWorkspaceUxOptions {
  canSave: boolean;
  isDirty: boolean;
  onSave: () => void;
}

export function useWorkspaceUx({ canSave, isDirty, onSave }: UseWorkspaceUxOptions) {
  useEffect(() => {
    if (!isDirty) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const pressedSave = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s";
      if (!pressedSave || !canSave) {
        return;
      }

      event.preventDefault();
      onSave();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canSave, onSave]);
}
