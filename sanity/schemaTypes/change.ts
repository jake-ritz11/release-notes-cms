import { defineField, defineType } from "sanity";
import { CHANGE_KINDS } from "../../lib/content/types";

/**
 * One line of release notes. An object inside its release, not a document: the changelog holds about
 * 12,500 of them, past the free plan's 10,000 documents, and a change is never shown without its release.
 */
export const change = defineType({
  name: "change",
  title: "Change",
  type: "object",
  fields: [
    defineField({
      name: "kind",
      type: "string",
      options: { list: CHANGE_KINDS.map((k) => ({ title: k[0].toUpperCase() + k.slice(1), value: k })), layout: "radio", direction: "horizontal" },
      initialValue: "fixed",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "text",
      type: "text",
      rows: 3,
      description: "Wrap code in backticks. Cite issues as anthropics/claude-code#123.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "surface",
      type: "reference",
      to: [{ type: "surface" }],
      description: "Leave empty for the CLI itself.",
    }),
    defineField({ name: "issues", type: "array", of: [{ type: "number" }], description: "Filled in by the import." }),
    defineField({
      name: "regressionOf",
      title: "Regression from",
      type: "string",
      description: "The version that introduced the bug this fixes, like 2.1.349.",
      validation: (r) => r.regex(/^\d+\.\d+\.\d+$/, { name: "version" }),
    }),
  ],
  preview: {
    select: { kind: "kind", text: "text", surface: "surface.name" },
    prepare: ({ kind, text, surface }) => ({
      title: text,
      subtitle: [kind, surface].filter(Boolean).join(" · "),
    }),
  },
});
