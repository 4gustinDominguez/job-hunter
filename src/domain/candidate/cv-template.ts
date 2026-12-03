import {
  SKILL_CATEGORIES,
  SKILL_CATEGORY_ORDER,
  type SkillCategory,
} from "@/domain/candidate/skill";

export const CV_TEMPLATES = ["classic"] as const;

export type CvTemplateName = (typeof CV_TEMPLATES)[number];

export const CV_TEMPLATE_PHOTO_SHAPES = ["square", "rounded", "round"] as const;
export type CvTemplatePhotoShape = (typeof CV_TEMPLATE_PHOTO_SHAPES)[number];

export const CV_TEMPLATE_PHOTO_POSITIONS = ["left", "right", "top"] as const;
export type CvTemplatePhotoPosition = (typeof CV_TEMPLATE_PHOTO_POSITIONS)[number];

export const CV_TEMPLATE_FIELD_KEYS = [
  "photo",
  "email",
  "phone",
  "location",
  "links",
  "projectUrls",
  "dates",
  "used",
  "builtWith",
  "highlights",
  "checkmarks",
] as const;

export type CvTemplateField = (typeof CV_TEMPLATE_FIELD_KEYS)[number];

/** Per-field show/hide switches of the template header/content. */
export type CvTemplateFields = Record<CvTemplateField, boolean>;

export interface CvTemplateConfig {
  template: CvTemplateName;
  /** Photo URL for the header — presentation only, nothing is stored. */
  imageUrl: string;
  /** Custom headline; empty = the most recent position (computed). */
  headline: string;
  photoShape: CvTemplatePhotoShape;
  photoPosition: CvTemplatePhotoPosition;
  fields: CvTemplateFields;
  /** Order of the skill categories; the default order is the taxonomy order. */
  skillOrder: SkillCategory[];
}

export function defaultCvTemplate(): CvTemplateConfig {
  return {
    template: "classic",
    imageUrl: "",
    headline: "",
    photoShape: "square",
    photoPosition: "right",
    skillOrder: [...SKILL_CATEGORY_ORDER],
    fields: {
      photo: true,
      email: true,
      phone: true,
      location: true,
      links: true,
      projectUrls: true,
      dates: true,
      used: true,
      builtWith: true,
      highlights: true,
      checkmarks: true,
    },
  };
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\/\S+$/.test(value);
}

/**
 * Makes any stored value usable: unknown template/photo/fields fall back to
 * defaults, partial field maps are completed — /cv and the builder never have
 * to handle a stale or partial config.
 */
export function normalizeCvTemplate(input: unknown): CvTemplateConfig {
  const base = defaultCvTemplate();
  if (typeof input !== "object" || input === null || Array.isArray(input)) return base;

  const raw = input as {
    template?: unknown;
    imageUrl?: unknown;
    headline?: unknown;
    photoShape?: unknown;
    photoPosition?: unknown;
    fields?: unknown;
    skillOrder?: unknown;
  };

  const template =
    typeof raw.template === "string" && (CV_TEMPLATES as readonly string[]).includes(raw.template)
      ? (raw.template as CvTemplateName)
      : base.template;
  const imageUrl =
    typeof raw.imageUrl === "string" && isHttpUrl(raw.imageUrl.trim()) ? raw.imageUrl.trim() : "";
  const headline = typeof raw.headline === "string" ? raw.headline.trim().slice(0, 120) : "";
  const photoShape =
    typeof raw.photoShape === "string" &&
    (CV_TEMPLATE_PHOTO_SHAPES as readonly string[]).includes(raw.photoShape)
      ? (raw.photoShape as CvTemplatePhotoShape)
      : base.photoShape;
  const photoPosition =
    typeof raw.photoPosition === "string" &&
    (CV_TEMPLATE_PHOTO_POSITIONS as readonly string[]).includes(raw.photoPosition)
      ? (raw.photoPosition as CvTemplatePhotoPosition)
      : base.photoPosition;

  // Keep the saved order for the categories it names, then append the rest.
  const skillOrder: SkillCategory[] = [];
  if (Array.isArray(raw.skillOrder)) {
    for (const value of raw.skillOrder) {
      if (
        typeof value === "string" &&
        (SKILL_CATEGORIES as readonly string[]).includes(value) &&
        !skillOrder.includes(value as SkillCategory)
      ) {
        skillOrder.push(value as SkillCategory);
      }
    }
  }
  for (const category of SKILL_CATEGORY_ORDER) {
    if (!skillOrder.includes(category)) skillOrder.push(category);
  }

  const fields = { ...base.fields };
  if (typeof raw.fields === "object" && raw.fields !== null && !Array.isArray(raw.fields)) {
    for (const key of CV_TEMPLATE_FIELD_KEYS) {
      const value = (raw.fields as Record<string, unknown>)[key];
      if (typeof value === "boolean") fields[key] = value;
    }
  }

  return { template, imageUrl, headline, photoShape, photoPosition, fields, skillOrder };
}
