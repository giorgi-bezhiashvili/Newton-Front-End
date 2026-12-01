"use client";

import type { LessonBlock } from "../types";
import { RichText } from "./EquationText";
import { extractYouTubeId, isSafeHttpUrl } from "../utils/lessonMedia";

interface LessonBlocksRendererProps {
  blocks?: LessonBlock[];
  fallbackDescription: string;
  lessonTopic: string;
}

function FormattedTextContent({ text }: { text: string }) {
  const sections = text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="lessonTextBlock">
      {sections.map((section, idx) => {
        if (section.startsWith("### ")) {
          return (
            <h3 key={idx} className="lessonSectionSubheading">
              <RichText text={section.slice(4).trim()} />
            </h3>
          );
        }
        if (section.startsWith("## ")) {
          return (
            <h2 key={idx} className="lessonSectionHeading">
              <RichText text={section.slice(3).trim()} />
            </h2>
          );
        }
        return (
          <p key={idx} className="lessonParagraph">
            <RichText text={section} />
          </p>
        );
      })}
    </div>
  );
}

export function LessonBlocksRenderer({
  blocks,
  fallbackDescription,
  lessonTopic,
}: LessonBlocksRendererProps) {
  if (!blocks || blocks.length === 0) {
    return <FormattedTextContent text={fallbackDescription} />;
  }

  return (
    <div className="lessonBlocksList">
      {blocks.map((block, index) => {
        if (block.type === "text" && block.content) {
          return <FormattedTextContent key={index} text={block.content} />;
        }

        if (block.type === "image" && block.url && isSafeHttpUrl(block.url)) {
          return (
            <figure key={index} className="lessonFigure">
              <div className="lessonImageFrame">
                {/* Standard <img> allows teachers to embed photos from any external host */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.url}
                  alt={block.caption || lessonTopic}
                  className="lessonImage"
                  loading="lazy"
                />
              </div>
              {block.caption && (
                <figcaption className="lessonCaption">{block.caption}</figcaption>
              )}
            </figure>
          );
        }

        if (block.type === "video" && block.url) {
          const videoId = extractYouTubeId(block.url);
          if (!videoId) return null;
          return (
            <figure key={index} className="lessonFigure">
              <div className="lessonVideoWrapper">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                  title={block.caption || lessonTopic}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
              {block.caption && (
                <figcaption className="lessonCaption">{block.caption}</figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
}

