"use client";

import { useState, type FormEvent } from "react";
import type { LessonBlock } from "../types";
import { LessonBlocksEditor } from "./LessonBlocksEditor";
import { normalizeAndValidateBlocks } from "../utils/lessonMedia";

const GRADES = [7, 8, 9, 10, 11, 12];

export interface LessonFormPayload {
  topic: string;
  description: string;
  grade: number;
  url?: string;
  urlName?: string;
  blocks: LessonBlock[];
}

interface LessonEditorFormProps {
  initialValues?: {
    topic: string;
    description: string;
    grade: number;
    url?: string;
    urlName?: string;
    blocks?: LessonBlock[];
  };
  submitLabel: string;
  isSubmittingExternal?: boolean;
  errorExternal?: string | null;
  onSubmit: (payload: LessonFormPayload) => Promise<void>;
  onCancel?: () => void;
  formClassName?: string;
}

export function LessonEditorForm({
  initialValues,
  submitLabel,
  isSubmittingExternal,
  errorExternal,
  onSubmit,
  onCancel,
  formClassName = "addCardForm",
}: LessonEditorFormProps) {
  const [topic, setTopic] = useState(initialValues?.topic ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [grade, setGrade] = useState<number>(initialValues?.grade ?? 7);
  const [url, setUrl] = useState(initialValues?.url ?? "");
  const [urlName, setUrlName] = useState(initialValues?.urlName ?? "");
  const [blocks, setBlocks] = useState<LessonBlock[]>(initialValues?.blocks ?? []);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);

  const isBusy = isSubmittingExternal ?? isSubmittingLocal;
  const error = localError ?? errorExternal ?? null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const validated = normalizeAndValidateBlocks(blocks);
    if (validated.error) {
      setLocalError(validated.error);
      return;
    }

    setIsSubmittingLocal(true);
    try {
      await onSubmit({
        topic: topic.trim(),
        description: description.trim(),
        grade,
        url: url.trim() || undefined,
        urlName: urlName.trim() || undefined,
        blocks: validated.blocks,
      });
    } catch (err) {
      if (isSubmittingExternal === undefined) {
        setLocalError(
          err instanceof Error ? err.message : "მოქმედება ვერ შესრულდა"
        );
      }
    } finally {
      setIsSubmittingLocal(false);
    }
  };

  return (
    <form className={formClassName} onSubmit={handleSubmit}>
      <input
        className="searchInput"
        placeholder="თემა"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        required
      />
      <textarea
        className="searchInput addCardTextarea"
        placeholder="მოკლე აღწერა (ჩანს გაკვეთილების ბარათზე)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      <div className="addCardRow">
        <select
          className="searchInput"
          value={grade}
          onChange={(e) => setGrade(Number(e.target.value))}
        >
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {g}-ე კლასი
            </option>
          ))}
        </select>
      </div>

      <LessonBlocksEditor blocks={blocks} onChange={setBlocks} />

      <div className="addCardRow">
        <input
          className="searchInput"
          type="url"
          placeholder="დამატებითი ბმული (არასავალდებულო)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <input
          className="searchInput"
          placeholder="ბმულის სახელი"
          value={urlName}
          onChange={(e) => setUrlName(e.target.value)}
        />
      </div>

      {error && <p className="authError">{error}</p>}

      <div className="addCardRow">
        <button type="submit" className="authSubmitBtn" disabled={isBusy}>
          {isBusy ? "იტვირთება..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="addCardToggle"
            onClick={onCancel}
            disabled={isBusy}
          >
            გაუქმება
          </button>
        )}
      </div>
    </form>
  );
}

