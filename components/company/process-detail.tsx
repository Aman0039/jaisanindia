import { processSteps } from "@/content/process";

/** Every step with what is done, what is checked and the figure that goes with it. */
export function ProcessDetail() {
  return (
    <ol>
      {processSteps.map((step) => (
        <li key={step.id} id={step.id} className="grid gap-x-8 gap-y-6 border-t border-line py-10 lg:grid-cols-12 lg:py-16">
          <h3 className="display-lg lg:col-span-5">{step.title}</h3>
          <div className="lg:col-span-4 lg:col-start-6">
            <p className="text-lg font-medium">{step.summary}</p>
            <p className="mt-3 text-lg text-soft">{step.detail}</p>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:col-span-2 lg:col-start-11 lg:block">
            <p className="data"><span className="display-sm">{step.figure.value}</span><br /><span className="text-soft">{step.figure.label}</span></p>
            <ul aria-label={`Checked at ${step.title.toLowerCase()}`} className="lg:mt-6">{step.checks.map((c) => <li key={c} className="py-0.5">{c}</li>)}</ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
