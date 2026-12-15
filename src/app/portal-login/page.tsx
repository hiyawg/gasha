import { portalSignIn } from "@/app/actions";

export default async function PortalLogin({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <form action={portalSignIn} className="max-w-sm space-y-4">
      <h1 className="text-3xl font-bold">Insurer portal</h1>
      <p className="text-ink-soft">Enter the portal password you were given.</p>
      <input type="hidden" name="next" value={next ?? "/insurer"} />
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Password</span>
        <input name="password" type="password" required autoComplete="current-password" autoFocus />
      </label>
      {error && <p className="text-sm font-semibold text-bad">That password is not right. Check it and try again.</p>}
      <button className="rounded-md bg-ink px-5 py-2.5 font-semibold text-white hover:bg-teal">Sign in</button>
    </form>
  );
}
