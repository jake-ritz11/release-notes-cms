import { defineArrayMember, defineField, defineType } from "sanity";

export const release = defineType({
  name: "release",
  title: "Release",
  type: "document",
  fields: [
    defineField({
      name: "version",
      type: "string",
      validation: (r) => r.required().regex(/^\d+\.\d+\.\d+$/, { name: "version" }),
    }),
    defineField({ name: "date", type: "datetime", description: "When the version was published to npm." }),
    defineField({
      name: "changes",
      type: "array",
      of: [defineArrayMember({ type: "change" })],
      validation: (r) => r.min(1),
    }),
  ],
  orderings: [{ title: "Newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { version: "version", date: "date", changes: "changes" },
    prepare: ({ version, date, changes }) => ({
      title: version,
      subtitle: [date?.slice(0, 10), `${changes?.length ?? 0} changes`].filter(Boolean).join(" · "),
    }),
  },
});
