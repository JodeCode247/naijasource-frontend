interface Props {
  title: string;
  date: string;
  completed: boolean;
}

export default function TimelineItem({
  title,
  date,
  completed,
}: Props) {
  return (
    <div className="flex gap-4">
      <div
        className={`
        mt-1
        h-4
        w-4
        rounded-full
        ${
          completed
            ? "bg-green-500"
            : "bg-gray-300"
        }
        `}
      />

      <div>
        <h4 className="font-semibold">
          {title}
        </h4>

        <p className="text-sm text-gray-500">
          {date}
        </p>
      </div>
    </div>
  );
}