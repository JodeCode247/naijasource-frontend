import TimelineItem from "@/components/tracking/TimelineItem";
import { trackingEvents } from "@/mocks/tracking";

export default function TrackingTimeline() {
  return (
    <div
      className="
      rounded-2xl
      border
      border-gray-200
      bg-white
      p-6
      "
    >
      <h2 className="mb-6 text-2xl font-bold">
        Shipment Timeline
      </h2>

      <div className="space-y-8">
        {trackingEvents.map((event) => (
          <TimelineItem
            key={event.title}
            title={event.title}
            date={event.date}
            completed={event.completed}
          />
        ))}
      </div>
    </div>
  );
}