import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Privacy Notice (Demo Placeholder)</h1>
        <p className="text-xs text-ink-muted mt-1">
          Placeholder page for the Sun Tech Trading Co. W.L.L. interactive catalog demo.
        </p>
      </div>
      <div className="bg-surface border border-border rounded-[4px] p-6 sm:p-8 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <p className="max-w-3xl">
          This demonstration website operates entirely inside your local web browser. Inquiry lists,
          demo contact submissions, and Demo Admin product edits are stored strictly in browser
          local storage on your device.
        </p>
        <p className="max-w-3xl">
          No personal information is transmitted to external servers, analytics services, or email
          providers in this demo. Before production launch, Sun Tech Trading Co. W.L.L. should
          supply its approved legal privacy policy.
        </p>
        <div className="pt-2">
          <Link to="/" className="text-sm font-semibold text-sun-indigo hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Terms of Use (Demo Placeholder)</h1>
        <p className="text-xs text-ink-muted mt-1">
          Placeholder page for the Sun Tech Trading Co. W.L.L. interactive catalog demo.
        </p>
      </div>
      <div className="bg-surface border border-border rounded-[4px] p-6 sm:p-8 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <p className="max-w-3xl">
          Product tables and images shown on this demo site are compiled from supplied specification
          workbooks for evaluation purposes only. Entries marked for unit or code confirmation must
          be verified by Sun Tech Trading Co. W.L.L. prior to commercial quotation or procurement.
        </p>
        <p className="max-w-3xl">
          Submitting a demo inquiry does not create a commercial order, reservation, price quote, or
          availability commitment. Approved legal terms should be supplied prior to production
          deployment.
        </p>
        <div className="pt-2">
          <Link to="/" className="text-sm font-semibold text-sun-indigo hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
