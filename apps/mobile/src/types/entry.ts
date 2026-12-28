export type Entry = {
  id: string;
  kind: "moment" | "entry";
  title: string | null;
  body: string;
  createdAt: Date;
  updatedAt: Date;
};
