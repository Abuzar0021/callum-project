import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Admin login",
  description: "Secure admin sign-in for Callum.",
  path: "/admin/login",
  noIndex: true,
});

export default async function AdminLoginPage() {
  const session = await requireAdmin();
  if (session) redirect("/admin");

  return (
    <div className="motion-fade-up" style={{ maxWidth: 420, margin: "48px auto" }}>
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Admin sign-in
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Staff access only. Use the seeded credentials from your local `.env`.
      </p>
      <LoginForm />
    </div>
  );
}
