import type { Entry } from "@/types/entry";

export const entries: Entry[] = [
  {
    id: "1",
    kind: "entry",
    title: "whatever 1 ",
    body: "whatever works works",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    kind: "moment",
    title: null,
    body: "whatever works works",
    createdAt: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate() - 1,
      19,
      20,
    ),
    updatedAt: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate() - 1,
      19,
      20,
    ),
  },
  {
    id: "3",
    kind: "entry",
    title: "whatever3 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
    updatedAt: new Date(2026, 11, 25, 19, 20),
  },
  {
    id: "4",
    kind: "entry",
    title: "whatever 4 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
    updatedAt: new Date(2026, 11, 25, 19, 20),
  },
  {
    id: "5",
    kind: "entry",
    title: "whatever5 ",
    body: "whatever works works",
    createdAt: new Date(2026, 11, 25, 19, 20),
    updatedAt: new Date(2026, 11, 25, 19, 20),
  },
];
