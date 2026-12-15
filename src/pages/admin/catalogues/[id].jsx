import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import CatalogueForm from "@/components/admin/CatalogueForm";

export default function EditCataloguePage() {
  const router = useRouter();
  const { id } = router.query;
  const [catalogue, setCatalogue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    async function loadCatalogue() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/catalogues/${id}`);
        if (!res.ok) {
          throw new Error("Catalogue not found");
        }
        const data = await res.json();
        setCatalogue(data.catalogue);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    loadCatalogue();
  }, [id]);

  return (
    <AdminLayout title={`Edit ${catalogue?.title || "Catalogue"} — Auronova Exports Admin`}>
      <AdminHeader
        badge="Catalogue Editor"
        title={loading ? "Loading Catalogue..." : `Edit: ${catalogue?.title || ""}`}
        description="Update catalogue copy, cover image, downloadable PDF brochure, SEO metadata, and assigned product collection."
        backHref="/admin/catalogues"
        backLabel="Back to Catalogues"
      />

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-xs text-[#24251F]/60 border border-[#E8E0D2]">
          Loading catalogue details...
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200 text-xs">
          {error}. Please verify the catalogue ID or return to the catalogues list.
        </div>
      ) : (
        <CatalogueForm initialData={catalogue} isNew={false} />
      )}
    </AdminLayout>
  );
}
