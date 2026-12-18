// ============================================================
// CONTROLLER: Inbox
// ============================================================
import { mails } from "@/models/inbox.model";

export function getInboxFolders() {
  return [
    { name: "Inbox", count: mails.length, icon: "inbox" },
    { name: "Starred", count: mails.filter((m) => m.starred).length, icon: "star" },
    { name: "Sent", count: 24532, icon: "send" },
    { name: "Draft", count: 9, icon: "edit" },
    { name: "Spam", count: 14, icon: "alert" },
    { name: "Important", count: 18, icon: "bookmark" },
    { name: "Bin", count: 9, icon: "trash" },
  ] as const;
}

export function getMails(filter?: "Starred" | "All") {
  if (filter === "Starred") return mails.filter((m) => m.starred);
  return mails;
}
