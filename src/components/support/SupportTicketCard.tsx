interface Props {
  title: string;
  status: string;
}

export default function SupportTicketCard({
  title,
  status,
}: Props) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <h3 className="font-semibold">
        {title}
      </h3>

      <span
        className="
        mt-3
        inline-block
        rounded-full
        bg-orange-50
        px-3
        py-1
        text-xs
        text-[#FF6B00]
        "
      >
        {status}
      </span>
    </div>
  );
}