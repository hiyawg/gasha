import { portalSignIn } from "@/app/actions";
import { Alert, IconTile } from "@/components/ui";

export default async function PortalLogin({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="flex justify-center py-8">
      <div className="w-full max-w-sm">
        <div className="mb-5 flex flex-col items-center gap-3 text-center">
          <IconTile name="lock" color="orange" size="lg" />
          <div>
            <h1 className="text-xl font-bold">Insurer portal</h1>
            <p className="text-ink-soft">Sign in to see and answer quote requests.</p>
          </div>
        </div>
        <form action={portalSignIn} className="grid gap-4 rounded border border-line bg-card p-6 shadow-sm">
          <input type="hidden" name="next" value={next ?? "/insurer"} />
          {error && <Alert tone="error">That password is not right. Check it and try again.</Alert>}
          <label className="block">
            <span className="field-label">Password</span>
            <input name="password" type="password" required autoComplete="current-password" autoFocus />
          </label>
          <button className="btn btn-brand w-full">Sign in</button>
        </form>
        <p className="mt-4 text-center text-[13px] text-ink-soft">Ask Gasha for the portal password if you don&apos;t have it.</p>
      </div>
    </div>
  );
}
