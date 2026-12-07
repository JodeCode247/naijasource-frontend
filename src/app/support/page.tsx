import SupportTicketCard from "@/components/support/SupportTicketCard";

export default function SupportPage() {
  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-4xl font-bold">
          Support Center
        </h1>

        <div className="grid gap-5">
          <SupportTicketCard
            title="Shipment Delay"
            status="Open"
          />

          <SupportTicketCard
            title="Payment Verification"
            status="Resolved"
          />
        </div>
      </div>
    </div>
  );
}