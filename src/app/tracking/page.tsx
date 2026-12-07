export default function TrackingPage() {
  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-700">
          Coming Soon
        </span>

        <h1 className="mt-5 text-4xl font-bold tracking-tight text-gray-900">
          Track Shipment
        </h1>

        <p className="mt-5 max-w-2xl text-lg leading-8 text-gray-600">
          Stay updated on your shipment from China to Nigeria. We’re working
          on a tracking experience that will let you follow your delivery
          every step of the way.
        </p>

        <div className="mt-8 border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500">
            Shipment tracking will be available soon. Thank you for your
            patience.
          </p>
        </div>
      </div>
    </div>
  );
}