"use client";

import { CardsPage } from "../../components/cardPage";
import { LessonCard } from "../../components/LessonCard";
import { AddLessonForm } from "../../components/AddLessonForm";
import { useAuth } from "../../contexts/AuthContext";
import type { LessonData } from "../../types";

export default function LessonsPage() {
  const { auth, isAuthenticated } = useAuth();

  const isTeacher = isAuthenticated && auth?.role === "teacher";

  return (
    <>
      <title>გაკვეთილები - Newton</title>
      <meta
        name="description"
        content="ფიზიკის ორგანიზებული გაკვეთილები კლასების მიხედვით."
      />

      <CardsPage<LessonData>
        endpoint="lessons"
        renderCard={(card, refetch) => (
          <LessonCard card={card} onChanged={refetch} />
        )}
        renderAddForm={
          isTeacher
            ? (onAdded) => <AddLessonForm onAdded={onAdded} />
            : undefined
        }
        searchMatch={(card, searchLower) =>
          card.topic.toLowerCase().includes(searchLower) ||
          card.grade.toString().includes(searchLower) ||
          card.description.toLowerCase().includes(searchLower) ||
          (card.blocks?.some(
            (b) =>
              b.content?.toLowerCase().includes(searchLower) ||
              b.caption?.toLowerCase().includes(searchLower)
          ) ?? false)
        }
      />
    </>
  );
}

