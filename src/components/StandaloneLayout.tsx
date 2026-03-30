export function StandaloneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="phone-frame">
      <div className="standalone-scroll">{children}</div>
    </div>
  );
}
