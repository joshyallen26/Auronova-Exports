import { useState, useEffect } from "react";
import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import NotificationToast from "@/components/admin/NotificationToast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  FileText,
  BookOpen,
  Package,
} from "lucide-react";

export default function AdminCataloguesPage() {
  const [catalogues, setCatalogues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchCatalogues = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/catalogues");
      if (res.ok) {
        const data = await res.json();
        setCatalogues(data.catalogues || []);
      } else {
        setToast({ type: "error", message: "Failed to load catalogues." });
      }
    } catch {
      setToast({ type: "error", message: "Network error loading catalogues." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogues();
  }, []);

  const filteredCatalogues = catalogues.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.title?.toLowerCase().includes(q) ||
      c.slug?.toLowerCase().includes(q) ||
      c.shortDescription?.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/admin/catalogues/${deleteTarget._id || deleteTarget.slug}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete catalogue.");
      }
      setCatalogues((prev) =>
        prev.filter((c) => c._id !== deleteTarget._id && c.slug !== deleteTarget.slug)
      );
      setToast({
        type: "success",
        message: `Catalogue "${deleteTarget.title}" deleted. Associated products remain intact.`,
      });
    } catch (e) {
      setToast({ type: "error", message: e.message });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const toggleStatus = async (catalogue) => {
    const nextStatus = catalogue.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/admin/catalogues/${catalogue._id || catalogue.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...catalogue, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update status.");
      }
      setCatalogues((prev) =>
        prev.map((c) =>
          (c._id && c._id === catalogue._id) || c.slug === catalogue.slug
            ? { ...c, status: nextStatus }
            : c
        )
      );
      setToast({
        type: "success",
        message: `"${catalogue.title}" status updated to ${nextStatus}.`,
      });
    } catch (e) {
      setToast({ type: "error", message: e.message });
    }
  };

  return (
    <AdminLayout title="Catalogue Management — Auronova Exports Admin">
      <AdminHeader
        badge="Digital Catalogues"
        title="Catalogue Management"
        description="Create, organize, and publish curated B2B spice catalogues with downloadable PDF brochures and assigned product collections."
        actions={
          <Link
            href="/admin/catalogues/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#FAF7F0] bg-[#4A2C20] hover:bg-[#351E16] shadow-sm transition-colors"
          >
            <Plus size={15} className="text-[#D6A441]" />
            <span>Create Catalogue</span>
          </Link>
        }
      />

      {/* Search & Status Filter */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E8E0D2] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#24251F]/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catalogues by title, slug, or description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8E0D2] bg-[#FAF7F0] text-xs sm:text-sm text-[#24251F] focus:outline-none focus:ring-2 focus:ring-[#D6A441]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8E0D2] bg-[#FAF7F0] text-xs font-medium text-[#24251F] focus:outline-none focus:ring-2 focus:ring-[#D6A441]"
        >
          <option value="all">Status: All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Catalogues Table */}
      <div className="bg-white rounded-2xl border border-[#E8E0D2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF7F0] text-[11px] font-bold uppercase tracking-wider text-[#4A2C20] border-b border-[#E8E0D2]">
                <th className="py-3.5 px-4">Catalogue</th>
                <th className="py-3.5 px-4">Products</th>
                <th className="py-3.5 px-4">PDF Brochure</th>
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E0D2]/60 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#24251F]/60">
                    Loading catalogues...
                  </td>
                </tr>
              ) : filteredCatalogues.length > 0 ? (
                filteredCatalogues.map((cat) => (
                  <tr key={cat._id || cat.slug} className="hover:bg-[#FAF7F0]/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={cat.coverImage}
                          alt={cat.title}
                          className="w-14 h-11 rounded-lg object-cover border border-[#E8E0D2] flex-shrink-0 bg-[#24251F]"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-[#24251F] block leading-tight truncate">
                            {cat.title}
                          </span>
                          <span className="text-[11px] text-[#24251F]/60 block mt-0.5 truncate">
                            /catalogues/{cat.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF7F0] border border-[#E8E0D2] text-[11px] font-semibold text-[#4A2C20]">
                        <Package size={12} className="text-[#D6A441]" />
                        {cat.productCount ?? (cat.products?.length || 0)}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      {cat.pdfUrl ? (
                        <a
                          href={cat.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#526747] hover:text-[#4A2C20] font-semibold"
                        >
                          <FileText size={13} />
                          <span>PDF Available</span>
                        </a>
                      ) : (
                        <span className="text-[#24251F]/40">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-semibold text-[#24251F]/70">
                      {cat.sortOrder ?? 0}
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleStatus(cat)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-colors ${
                          cat.status === "published"
                            ? "bg-[#526747]/10 text-[#526747] hover:bg-[#526747]/20"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                        title="Click to toggle published / draft"
                      >
                        {cat.status === "published" ? (
                          <>
                            <CheckCircle2 size={12} />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={12} />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {cat.status === "published" && (
                          <Link
                            href={`/catalogues/${cat.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-[#24251F]/60 hover:text-[#24251F] hover:bg-[#FAF7F0] transition-colors"
                            title="View live catalogue page"
                          >
                            <ExternalLink size={15} />
                          </Link>
                        )}
                        <Link
                          href={`/admin/catalogues/${cat._id || cat.slug}`}
                          className="p-1.5 rounded-lg text-[#526747] hover:text-[#4A2C20] hover:bg-[#526747]/10 transition-colors"
                          title="Edit catalogue"
                        >
                          <Edit size={15} />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(cat)}
                          className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Delete catalogue"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <BookOpen size={28} className="mx-auto text-[#24251F]/25 mb-2" />
                    <p className="text-sm font-semibold text-[#24251F] mb-1">
                      {catalogues.length === 0 ? "No catalogues created yet" : "No catalogues match your filters"}
                    </p>
                    <p className="text-xs text-[#24251F]/60 mb-4">
                      {catalogues.length === 0
                        ? "Create your first curated B2B spice catalogue to display under Products."
                        : "Try clearing your search or status filter."}
                    </p>
                    {catalogues.length === 0 && (
                      <Link
                        href="/admin/catalogues/new"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#4A2C20] text-[#FAF7F0]"
                      >
                        <Plus size={14} className="text-[#D6A441]" />
                        <span>Create First Catalogue</span>
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-[#FAF7F0] border-t border-[#E8E0D2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#24251F]/70">
          <span>
            Showing <strong>{filteredCatalogues.length}</strong> of <strong>{catalogues.length}</strong> catalogues
          </span>
          <span className="text-[11px] text-[#4A2C20]">
            Deleting a catalogue never deletes its assigned products.
          </span>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={`Delete "${deleteTarget?.title}"?`}
        message="Are you sure you want to delete this catalogue? All products assigned to this catalogue will remain completely intact in the Products catalogue."
        confirmLabel="Confirm Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {toast && (
        <NotificationToast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </AdminLayout>
  );
}
