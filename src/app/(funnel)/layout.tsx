// A focused frame for the step-by-step questions: no app navigation, off-white page.
export default function FunnelLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-funnel">{children}</div>;
}
