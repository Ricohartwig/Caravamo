import type { ParsedImportRow } from "@/lib/dms/mobile-csv-parser";

export type DmsFeedConfig = {
  provider: "mobile_de" | "syscara" | "caracamp" | "custom";
  endpointUrl: string | null;
  syncMode: "manual" | "pull" | "sftp";
  sftpHost: string | null;
  sftpPath: string | null;
};

export interface DmsAdapter {
  provider: DmsFeedConfig["provider"];
  pull(feed: DmsFeedConfig): Promise<ParsedImportRow[]>;
}
