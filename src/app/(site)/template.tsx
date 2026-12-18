/** Re-mounts on every navigation, giving each page a short, CSS-only entrance. Never delays content. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}
