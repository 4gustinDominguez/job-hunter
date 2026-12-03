"use client";

/* oxlint-disable jsx-no-new-function-as-prop -- moving rows must close over the local order; this component renders on interaction, not in a hot loop */

import { useActionState, useState } from "react";
import { saveCvTemplateAction } from "@/app/_lib/actions";
import type { CvTemplateState } from "@/app/_lib/schemas";
import type { CvTemplateConfig } from "@/domain/candidate/cv-template";
import { SKILL_CATEGORY_LABELS, type SkillCategory } from "@/domain/candidate/skill";

const initialState: CvTemplateState = { message: "" };

const buttonClass =
  "rounded border border-line px-2 py-1 text-sm leading-none text-muted hover:text-ink disabled:opacity-40 disabled:hover:text-muted";

/**
 * Orders the skill categories as they appear in the CV, PDF and resume.json.
 * It saves the whole template config with only `skillOrder` changed, so the
 * rest of the template is preserved.
 */
export function SkillOrderEditor({ config }: { config: CvTemplateConfig }) {
  const [state, formAction, pending] = useActionState(saveCvTemplateAction, initialState);
  const [order, setOrder] = useState<SkillCategory[]>(config.skillOrder);

  const move = (index: number, delta: number): void => {
    setOrder((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const moved = next[index];
      next[index] = next[target];
      next[target] = moved;
      return next;
    });
  };

  const payload = JSON.stringify({ ...config, skillOrder: order });

  return (
    <form action={formAction} className="mt-3 flex flex-col gap-3">
      <input type="hidden" name="config" value={payload} />
      <ul className="flex flex-col gap-1.5">
        {order.map((category, index) => {
          const label = SKILL_CATEGORY_LABELS[category];
          return (
            <li
              key={category}
              className="flex items-center gap-2 rounded-md border border-line bg-paper px-3 py-2"
            >
              <span className="min-w-0 flex-1 truncate text-sm">{label}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${label} up`}
                  title="Move up"
                  className={buttonClass}
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === order.length - 1}
                  aria-label={`Move ${label} down`}
                  title="Move down"
                  className={buttonClass}
                >
                  ↓
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="h-9 rounded-md bg-ink px-4 text-sm font-medium text-white hover:bg-black disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save skill order"}
        </button>
        {state.message ? <output className="text-xs text-muted">{state.message}</output> : null}
      </div>
    </form>
  );
}
