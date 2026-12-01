"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Header from "../../../components/header";
import Footer from "../../../components/footer";
import { StarButton } from "../../../components/StarButton";
import { LessonBlocksRenderer } from "../../../components/LessonBlocksRenderer";
import {
  LessonEditorForm,
  type LessonFormPayload,
} from "../../../components/LessonEditorForm";
import { API_BASE, deleteWithAuth, patchWithAuth } from "../../../api";
import { useAuth } from "../../../contexts/AuthContext";
import type { LessonData } from "../../../types";

export default function LessonDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const lessonId = params?.id;
  const { auth, logout } = useAuth();

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchLesson = useCallback(async () => {
    if (!lessonId) return;
    try {
      setIsLoading(true);
      setNotFoundError(false);
      setFetchError(null);

      const response = await fetch(`${API_BASE}/lessons/${lessonId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.status === 404) {
        setNotFoundError(true);
        setLesson(null);
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: LessonData = await response.json();
      setLesson(data);
    } catch {
      setFetchError("გაკვეთილის ჩატვირთვა ვერ მოხერხდა");
    } finally {
      setIsLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  const handleSave = async (payload: LessonFormPayload) => {
    if (!lesson) return;
    setActionError(null);
    setIsSaving(true);
    try {
      const updated = await patchWithAuth<LessonData>(
        `lessons/${lesson._id}`,
        payload
      );
      setLesson(updated);
      setIsEditing(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "განახლება ვერ მოხერხდა";
      if (message.includes("სესია ამოიწურა")) logout();
      setActionError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!lesson) return;
    if (!window.confirm("წავშალო ეს გაკვეთილი?")) return;
    setActionError(null);
    setIsSaving(true);
    try {
      await deleteWithAuth(`lessons/${lesson._id}`);
      router.push("/lessons");
    } catch (err) {
      const message = err instanceof Error ? err.message : "წაშლა ვერ მოხერხდა";
      if (message.includes("სესია ამოიწურა")) logout();
      setActionError(message);
      setIsSaving(false);
    }
  };

  return (
    <>
      <title>{lesson ? `${lesson.topic} - Newton` : "გაკვეთილი - Newton"}</title>
      <meta
        name="description"
        content={lesson?.description ?? "ფიზიკის გაკვეთილი Newton-ზე"}
      />

      <div className="space-page">
        <Header />

        <main className="mainContent lessonDetailContainer">
          <Link href="/lessons" className="lessonBackLink">
            ← ყველა გაკვეთილი
          </Link>

          {isLoading ? (
            <div className="lessonDetailCard">
              <div className="skeletonLine skeletonTag" />
              <div className="skeletonLine skeletonTitle" />
              <div className="skeletonLine" />
              <div className="skeletonLine" />
              <div className="skeletonLine skeletonShort" />
            </div>
          ) : notFoundError || !lesson ? (
            <div className="noResults">
              <p>{fetchError ?? "გაკვეთილი ვერ მოიძებნა"}</p>
              <Link
                href="/lessons"
                className="cardLink"
                style={{ marginTop: "14px", display: "inline-flex" }}
              >
                გაკვეთილებზე დაბრუნება
              </Link>
            </div>
          ) : auth?.role === "teacher" && isEditing ? (
            <div className="lessonDetailCard">
              <LessonEditorForm
                initialValues={lesson}
                submitLabel="შენახვა"
                isSubmittingExternal={isSaving}
                errorExternal={actionError}
                onSubmit={handleSave}
                onCancel={() => {
                  setActionError(null);
                  setIsEditing(false);
                }}
                formClassName="addCardForm lessonEditForm"
              />
            </div>
          ) : (
            <article className="lessonDetailCard">
              <StarButton itemType="lesson" itemId={lesson._id} />

              <header className="lessonDetailHeader">
                <div className="lessonDetailMeta">
                  <span className="gradeTag">{lesson.grade}-ე კლასი</span>
                </div>
                <h1 className="lessonDetailTitle">{lesson.topic}</h1>
                {lesson.blocks && lesson.blocks.length > 0 && (
                  <p className="lessonDetailLead">{lesson.description}</p>
                )}
              </header>

              <div className="lessonDetailBody">
                <LessonBlocksRenderer
                  blocks={lesson.blocks}
                  fallbackDescription={lesson.description}
                  lessonTopic={lesson.topic}
                />
              </div>

              {(lesson.url || auth?.role === "teacher") && (
                <footer className="lessonDetailFooter">
                  {lesson.url && (
                    <a
                      href={lesson.url}
                      className="cardLink"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {lesson.urlName || "დამატებითი რესურსი"}
                    </a>
                  )}

                  {auth?.role === "teacher" && (
                    <div className="lessonTeacherActions">
                      {actionError && <p className="authError">{actionError}</p>}
                      <div className="addCardRow">
                        <button
                          type="button"
                          className="addCardToggle"
                          onClick={() => setIsEditing(true)}
                        >
                          რედაქტირება
                        </button>
                        <button
                          type="button"
                          className="addCardToggle"
                          onClick={handleDelete}
                          disabled={isSaving}
                        >
                          წაშლა
                        </button>
                      </div>
                    </div>
                  )}
                </footer>
              )}
            </article>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}

