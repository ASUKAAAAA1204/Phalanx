import { AppState } from "@/lib/spine/types";

export type BootState = AppState & {
  rawMarkdown: string;
  seedAdmin: {
    username: string;
    accessKey: string;
  };
};

export type InviteRole = "member" | "admin";
