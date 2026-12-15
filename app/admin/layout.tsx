
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b px-6 py-4">
          <h1 className="text-xl font-bold text-gray-800">
            Daraz Admin Panel
          </h1>
        </header>

        <div className="p-4 md:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
