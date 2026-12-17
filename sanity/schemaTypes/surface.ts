import { defineField, defineType } from "sanity";

/** Where a change applies. Kept as its own document so a rename reaches every change that points at it. */
export const surface = defineType({
  name: "surface",
  title: "Surface",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "name" },
      validation: (r) => r.required(),
    }),
  ],
});
