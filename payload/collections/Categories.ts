import type { CollectionConfig } from "payload";

import { anyone, superAdminsOnly } from "@/payload/access";

export const Categories: CollectionConfig = {
  slug: "categories",
  admin: {
    useAsTitle: "name",
    group: "Icerik",
    defaultColumns: ["name", "isActive", "sortOrder", "slug"],
  },
  access: {
    read: anyone,
    create: superAdminsOnly,
    update: superAdminsOnly,
    delete: superAdminsOnly,
  },
  timestamps: true,
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "description",
      type: "textarea",
      localized: true,
      defaultValue: "",
    },
    {
      name: "icon",
      type: "text",
      admin: {
        description: 'Material Symbols icon name (e.g. "favorite", "volunteer_activism")',
      },
    },
    {
      name: "color",
      type: "text",
      admin: {
        description: "Hex color code (e.g. #10B981)",
      },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        position: "sidebar",
      },
      hooks: {
        beforeValidate: [
          ({ data, value }) => {
            if (!data?.slug && !value && data?.name) {
              const name = typeof data.name === "string" ? data.name : data.name?.tr;
              return name
                ?.toLowerCase()
                .replace(/[^a-z0-9\u00C0-\u024F\s-]/g, "")
                .trim()
                .replace(/\s+/g, "-")
                .replace(/-+/g, "-");
            }

            return data?.slug ?? value;
          },
        ],
      },
    },
    {
      name: "sortOrder",
      type: "number",
      defaultValue: 0,
      min: 0,
      admin: { position: "sidebar" },
    },
    {
      name: "isActive",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar" },
    },
  ],
};
