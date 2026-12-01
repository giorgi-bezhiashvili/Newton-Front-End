"use client";

import { useState } from "react";
import Link from "next/link";
import type { LessonData } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { patchWithAuth, deleteWithAuth } from "../api";
import { StarButton } from "./StarButton";
import { LessonEditorForm, type LessonFormPayload } from "./LessonEditorForm";
import { countLessonMedia } from "../utils/lessonMedia";

export function LessonCard({ card, onChanged }: { card: LessonData; onChanged?: () => void }) {
  const { auth, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { images, videos } = countLessonMedia(card.blocks);

  const handleSave = async (payload: LessonFormPayload) => {
    setError(null);
    setIsSaving(true);
    try {
      await patchWithAuth(`lessons/${card._id}`, payload);
      setIsEditing(false);
      onChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "განახლება ვერ მოხერხდა";
      if (message.includes("სესია ამოიწურა")) logout();
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("წავშალო ეს გაკვეთილი?")) return;
    setError(null);
    setIsSaving(true);
    try {
      await deleteWithAuth(`lessons/${card._id}`);
      onChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "წაშლა ვერ მოხერხდა";
      if (message.includes("სესია ამოიწურა")) logout();
      setError(message);
      setIsSaving(false);
    }
  };

  if (auth?.role === "teacher" && isEditing) {
    return (
      <div className="card">
        <LessonEditorForm
          initialValues={card}
          submitLabel="შენახვა"
          isSubmittingExternal={isSaving}
          errorExternal={error}
          onSubmit={handleSave}
          onCancel={() => {
            setError(null);
            setIsEditing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="card lessonCard">
      <StarButton itemType="lesson" itemId={card._id} />
      <Link href={`/lessons/${card._id}`} className="lessonCardMainLink">
        <h2>{card.topic}</h2>
        <p className="projectDescription">{card.description}</p>
        {(images > 0 || videos > 0) && (
          <div className="lessonMediaBadges">
            {images > 0 && <span className="lessonMediaBadge">📷 {images} ფოტო</span>}
            {videos > 0 && <span className="lessonMediaBadge">▶ {videos} ვიდეო</span>}
          </div>
        )}
      </Link>
      <div className="cardFooter">
        <span className="gradeTag">{card.grade}-ე კლასი</span>
        <Link href={`/lessons/${card._id}`} className="cardLink">
          გახსნა
        </Link>
      </div>
      {auth?.role === "teacher" && (
        <>
          {error && <p className="authError">{error}</p>}
          <div className="addCardRow">
            <button type="button" className="addCardToggle" onClick={() => setIsEditing(true)}>
              რედაქტირება
            </button>
            <button type="button" className="addCardToggle" onClick={handleDelete} disabled={isSaving}>
              წაშლა
            </button>
          </div>
        </>
      )}
    </div>
  );
}

