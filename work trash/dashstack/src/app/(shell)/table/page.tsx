import { getTableRows } from "@/controllers/table.controller";
import PageHeader from "@/views/common/PageHeader";
import DataTable from "@/views/common/DataTable";

export default function TablePage() {
  const rows = getTableRows();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Table" subtitle="A sortable overview of client companies." />
      <DataTable rows={rows} />
    </div>
  );
}
