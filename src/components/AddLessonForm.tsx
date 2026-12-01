"use client";

import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { postWithAuth } from "../api";
import type { LessonData } from "../types";
import { LessonEditorForm, type LessonFormPayload } from "./LessonEditorForm";

export function AddLessonForm({ onAdded }: { onAdded: () => void }) {
  const { auth, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!auth) return null;

  const handleSubmit = async (payload: LessonFormPayload) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await postWithAuth<LessonData>("lessons", payload);
      setIsOpen(false);
      onAdded();
    } catch (err) {
      const message = err instanceof Error ? err.message : "დამატება ვერ მოხერხდა";
      if (message.includes("სესია ამოიწურა")) logout();
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="addCardWrapper">
      <button
        type="button"
        className="addCardToggle"
        onClick={() => {
          setError(null);
          setIsOpen((v) => !v);
        }}
      >
        {isOpen ? "დახურვა" : "+ ახალი გაკვეთილის დამატება"}
      </button>

      {isOpen && (
        <LessonEditorForm
          submitLabel="დამატება"
          isSubmittingExternal={isSubmitting}
          errorExternal={error}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

