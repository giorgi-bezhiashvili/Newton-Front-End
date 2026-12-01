"use client";

import type { LessonBlock, LessonBlockType } from "../types";
import { extractYouTubeId, isSafeHttpUrl } from "../utils/lessonMedia";

interface LessonBlocksEditorProps {
  blocks: LessonBlock[];
  onChange: (next: LessonBlock[]) => void;
}

const BLOCK_LABELS: Record<LessonBlockType, string> = {
  text: "ტექსტი",
  image: "ფოტო",
  video: "YouTube ვიდეო",
};

export function LessonBlocksEditor({ blocks, onChange }: LessonBlocksEditorProps) {
  const addBlock = (type: LessonBlockType) => {
    const newBlock: LessonBlock =
      type === "text"
        ? { type: "text", content: "" }
        : { type, url: "", caption: "" };
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (index: number, patch: Partial<LessonBlock>) => {
    const next = blocks.map((b, i) => (i === index ? { ...b, ...patch } : b));
    onChange(next);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const removeBlock = (index: number) => {
    onChange(blocks.filter((_, i) => i !== index));
  };

  return (
    <div className="blocksEditor">
      <div className="blocksEditorHeader">
        <span className="blocksEditorTitle">გაკვეთილის შიგთავსი (ბლოკები)</span>
        <span className="blocksEditorHint">
          დაამატეთ ტექსტი, ფოტოები და YouTube ვიდეოები სასურველი თანმიმდევრობით
        </span>
      </div>

      {blocks.length > 0 && (
        <div className="blocksEditorList">
          {blocks.map((block, index) => {
            const videoId =
              block.type === "video" && block.url
                ? extractYouTubeId(block.url)
                : null;
            const validImage =
              block.type === "image" && block.url && isSafeHttpUrl(block.url);

            return (
              <div key={index} className="blockEditorItem">
                <div className="blockEditorItemHeader">
                  <span className="blockTypeBadge">
                    {index + 1}. {BLOCK_LABELS[block.type]}
                  </span>
                  <div className="blockEditorActions">
                    <button
                      type="button"
                      className="blockActionBtn"
                      onClick={() => moveBlock(index, -1)}
                      disabled={index === 0}
                      title="ზემოთ აწევა"
                      aria-label="ზემოთ აწევა"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="blockActionBtn"
                      onClick={() => moveBlock(index, 1)}
                      disabled={index === blocks.length - 1}
                      title="ქვემოთ ჩამოწევა"
                      aria-label="ქვემოთ ჩამოწევა"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="blockActionBtn blockRemoveBtn"
                      onClick={() => removeBlock(index)}
                      title="ბლოკის წაშლა"
                      aria-label="ბლოკის წაშლა"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {block.type === "text" && (
                  <>
                    <textarea
                      className="searchInput addCardTextarea"
                      placeholder="შეიყვანეთ გაკვეთილის ტექსტი... (სათაურისთვის: ## სათაური, ფორმულისთვის: $F = ma$)"
                      value={block.content ?? ""}
                      onChange={(e) =>
                        updateBlock(index, { content: e.target.value })
                      }
                      required
                    />
                  </>
                )}

                {block.type === "image" && (
                  <div className="blockMediaFields">
                    <input
                      className="searchInput"
                      type="url"
                      placeholder="ფოტოს ბმული (https://...)"
                      value={block.url ?? ""}
                      onChange={(e) => updateBlock(index, { url: e.target.value })}
                      required
                    />
                    <input
                      className="searchInput"
                      placeholder="ფოტოს წარწერა (არასავალდებულო)"
                      value={block.caption ?? ""}
                      onChange={(e) =>
                        updateBlock(index, { caption: e.target.value })
                      }
                    />
                    {block.url?.trim() && (
                      validImage ? (
                        <div className="blockPreviewWrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={block.url.trim()}
                            alt={block.caption || "Preview"}
                            className="blockPreviewImg"
                          />
                        </div>
                      ) : (
                        <p className="blockValidationError">
                          გთხოვთ მიუთითოთ სწორი http/https ბმული
                        </p>
                      )
                    )}
                  </div>
                )}

                {block.type === "video" && (
                  <div className="blockMediaFields">
                    <input
                      className="searchInput"
                      type="url"
                      placeholder="YouTube ბმული (მაგ: https://youtu.be/... ან https://youtube.com/watch?v=...)"
                      value={block.url ?? ""}
                      onChange={(e) => updateBlock(index, { url: e.target.value })}
                      required
                    />
                    <input
                      className="searchInput"
                      placeholder="ვიდეოს სათაური / აღწერა (არასავალდებულო)"
                      value={block.caption ?? ""}
                      onChange={(e) =>
                        updateBlock(index, { caption: e.target.value })
                      }
                    />
                    {block.url?.trim() && (
                      videoId ? (
                        <div className="blockVideoPreview">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                            alt={block.caption || "YouTube thumbnail"}
                            className="blockPreviewImg"
                          />
                          <span className="blockValidationOk">
                            ✓ YouTube ვიდეო ამოცნობილია
                          </span>
                        </div>
                      ) : (
                        <p className="blockValidationError">
                          YouTube ვიდეოს ბმული ვერ ამოიცნო
                        </p>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="blocksEditorAddRow">
        <button
          type="button"
          className="addCardToggle"
          onClick={() => addBlock("text")}
        >
          + ტექსტი
        </button>
        <button
          type="button"
          className="addCardToggle"
          onClick={() => addBlock("image")}
        >
          + ფოტო
        </button>
        <button
          type="button"
          className="addCardToggle"
          onClick={() => addBlock("video")}
        >
          + YouTube ვიდეო
        </button>
      </div>
    </div>
  );
}

