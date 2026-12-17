import type { ContentFields } from "contentful-management";

export type ContentTypeDef = { id: string; name: string; displayField: string; description: string; fields: ContentFields[] };

/**
 * The content model as code. Contentful has no list of nested objects, and 12,500 changes as entries
 * would pass the free plan's 10,000 records, so a release keeps its changes in one JSON field, checked
 * by the import and by `isChange` on the way out instead of by the editor.
 */
export const CONTENT_TYPES: ContentTypeDef[] = [
  {
    id: "surface",
    name: "Surface",
    displayField: "name",
    description: "Where a change applies: VS Code, Windows, Remote Control and so on.",
    fields: [
      { id: "name", name: "Name", type: "Symbol", required: true, localized: false },
      { id: "slug", name: "Slug", type: "Symbol", required: true, localized: false, validations: [{ unique: true }] },
    ],
  },
  {
    id: "release",
    name: "Release",
    displayField: "version",
    description: "One version of Claude Code and its release notes.",
    fields: [
      {
        id: "version",
        name: "Version",
        type: "Symbol",
        required: true,
        localized: false,
        validations: [{ unique: true }, { regexp: { pattern: "^\\d+\\.\\d+\\.\\d+$", flags: "" } }],
      },
      { id: "date", name: "Date", type: "Date", required: false, localized: false },
      {
        id: "changes",
        name: "Changes",
        type: "Object",
        required: true,
        localized: false,
      },
    ],
  },
];

/** A change as stored in the JSON field. The surface is its slug, so a rename has to touch every release. */
export type StoredChange = {
  kind: string;
  text: string;
  surface: string | null;
  issues: number[];
  regressionOf: string | null;
};
