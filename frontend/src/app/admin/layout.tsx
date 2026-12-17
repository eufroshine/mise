export const metadata = { title: "Admin | mise", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-offwhite">{children}</div>;
}