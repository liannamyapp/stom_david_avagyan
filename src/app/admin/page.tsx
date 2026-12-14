import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata = { title: "Կառավարման վահանակ", robots: { index: false } };

export default async function AdminPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) {
    return (
      <main className="adm" style={{ padding: "0 20px" }}>
        <div className="card login">
          <h2 style={{ fontSize: 24 }}>Մուտքը սահմանափակ է</h2>
          <p>{user.email} հաշիվը ադմինի իրավունք չունի։</p>
          <p className="note">Ավելացրեք այն `admins` աղյուսակում (տես README)։</p>
        </div>
      </main>
    );
  }
  return <AdminApp email={user.email ?? ""} />;
}
