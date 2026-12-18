import { getMails } from "@/controllers/inbox.controller";
import PageHeader from "@/views/common/PageHeader";
import InboxClient from "@/views/inbox/InboxClient";

export default function InboxPage() {
  const mails = getMails();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Inbox" subtitle="All your messages in one clean, focused view." />
      <InboxClient mails={mails} />
    </div>
  );
}
