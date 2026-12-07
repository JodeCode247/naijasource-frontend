const STEPS = [
  { title: "Choose", text: "Browse the catalogue and add what you want to your cart." },
  { title: "Pay in Naira", text: "Check out in Naira. No dollars or foreign cards needed." },
  { title: "We ship it", text: "Your order is bought from the supplier and shipped from China." },
  { title: "Track it", text: "Follow the shipment on the tracking page until it reaches you." },
];

export default function ProcessSteps() {
  return (
    <section
      aria-labelledby="process-heading"
      className="mx-auto mt-16 max-w-7xl border-t border-line px-4 pt-12 sm:mt-24 sm:px-6 sm:pt-16"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <h2 id="process-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl lg:col-span-4">
          How an order works
        </h2>

        <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="w-8 shrink-0 text-2xl font-semibold tabular-nums text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
