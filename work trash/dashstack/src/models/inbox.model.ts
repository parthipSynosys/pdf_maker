// ============================================================
// MODEL: Inbox / Mail demo data
// ============================================================
import { Mail } from "./types";

const senders = ["Jullu Jalal","Minerva Barnett","Peter Lewis","Anthony Briggs","Clifford Morgan","Cecilia Webster","Harvey Manning","Willie Blake","Fanny Weaver","Olga Hogan","Lora Houston","Kevin Zhang"];
const subjects = [
  "Our Bachelor of Commerce program is accredited",
  "Get the best advertiser in your side pocket",
  "Vacation home rental success stories",
  "Free classifieds to promote your stuff online",
  "Enhance your brand potential with giant ads",
  "Always look on the bright side of life",
  "Curling irons are as individual as the women who use them",
  "Your invoice #4471 has been generated",
  "Weekly analytics report is ready to view",
  "New comment on your latest project",
  "Reminder: team stand-up at 10 AM tomorrow",
  "Your subscription renews in 3 days",
];
const labels: Mail["label"][] = ["Primary", "Work", "Friends", undefined, "Social", "Friends"];

export const mails: Mail[] = senders.map((sender, i) => ({
  id: `M-${i + 1}`,
  sender,
  avatar: `https://i.pravatar.cc/64?img=${(i % 70) + 20}`,
  subject: subjects[i],
  preview: "Click here to view the full message and respond directly from your inbox...",
  label: labels[i % labels.length],
  time: i % 2 === 0 ? `${8 + i}:38 AM` : `${1 + i}:52 PM`,
  starred: i % 3 === 0,
  read: i % 4 !== 0,
}));
