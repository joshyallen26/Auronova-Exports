import AdminLayout from "@/components/admin/AdminLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import CatalogueForm from "@/components/admin/CatalogueForm";

export default function NewCataloguePage() {
  return (
    <AdminLayout title="Create New Catalogue — Auronova Exports Admin">
      <AdminHeader
        badge="Catalogues"
        title="Create New Catalogue"
        description="Build a curated digital spice catalogue with cover imagery, optional downloadable PDF brochure, and assigned export products."
        backHref="/admin/catalogues"
        backLabel="Back to Catalogues"
      />
      <CatalogueForm isNew={true} />
    </AdminLayout>
  );
}
