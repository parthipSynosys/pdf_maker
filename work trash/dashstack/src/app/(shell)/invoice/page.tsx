import { getInvoice } from "@/controllers/invoice.controller";
import PageHeader from "@/views/common/PageHeader";
import InvoiceView from "@/views/invoice/InvoiceView";

export default function InvoicePage() {
  const invoice = getInvoice();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Invoice" subtitle="Generate and send professional invoices." />
      <InvoiceView invoice={invoice} />
    </div>
  );
}
