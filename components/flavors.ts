export const flavors = [
  {
    id: "dark-matter",
    name: "Dark Matter",
    notes: "Blueberry & blackberry",
    color: "#b58aff",
    glow: "#914cff",
    hue: 0,
    description:
      "Deep blueberry meets a sharp blackberry finish. A dark, electric berry blend with a crisp sparkle.",
    profile: "Deep & bold",
    finish: "Tart berry",
  },
  {
    id: "cryo",
    name: "Cryo",
    notes: "Icy lime & mint",
    color: "#72ecff",
    glow: "#00b9dc",
    hue: -87,
    description:
      "Bright lime cuts through a cooling rush of mint. Clean citrus up front, with an icy finish.",
    profile: "Cool & bright",
    finish: "Fresh mint",
  },
  {
    id: "toxic",
    name: "Toxic",
    notes: "Green apple & kiwi",
    color: "#d5f971",
    glow: "#98cc26",
    hue: 153,
    description:
      "A sharp bite of green apple gives way to juicy kiwi. Vivid, tangy and unmistakably green.",
    profile: "Sharp & juicy",
    finish: "Tangy kiwi",
  },
] as const;

export type Flavor = (typeof flavors)[number];
