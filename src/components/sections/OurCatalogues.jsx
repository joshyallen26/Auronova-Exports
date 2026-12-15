import Link from "next/link";
import { ArrowRight, BookOpen, Download, Package } from "lucide-react";

export default function OurCatalogues({ catalogues = [], loading = false }) {
  return (
    <section
      id="our-catalogues"
      className="py-16 lg:py-20 bg-white border-b border-[#E8E0D2]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#526747] mb-3 block">
              Curated Export Collections
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#24251F] leading-tight mb-3">
              Our Catalogues
            </h2>
            <div className="w-16 h-[2px] bg-[#D6A441] mb-4" />
            <p className="text-sm sm:text-base text-[#34332E]/75 leading-relaxed">
              Browse curated B2B spice catalogues tailored for importers, distributors, and food manufacturers. Download official PDF brochures where available.
            </p>
          </div>
        </div>

        {loading && catalogues.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-[#E8E0D2] bg-[#FAF7F0] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#E8E0D2]/60" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-2/3 bg-[#E8E0D2]/80 rounded" />
                  <div className="h-3 w-full bg-[#E8E0D2]/60 rounded" />
                  <div className="h-3 w-4/5 bg-[#E8E0D2]/60 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : catalogues.length === 0 ? (
          <div className="rounded-2xl border border-[#E8E0D2] bg-[#FAF7F0] p-10 text-center">
            <BookOpen size={28} className="mx-auto text-[#526747]/50 mb-3" />
            <h3 className="text-base font-semibold text-[#24251F] mb-1">
              Digital Catalogues Coming Soon
            </h3>
            <p className="text-xs sm:text-sm text-[#34332E]/70 max-w-md mx-auto">
              Curated export catalogues are being prepared. Explore our full spice selection below or request a customized specification sheet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {catalogues.map((cat) => {
              const count = cat.productCount ?? (cat.productDetails?.length || cat.products?.length || 0);
              return (
                <article
                  key={cat._id || cat.slug}
                  className="group flex flex-col bg-[#FAF7F0] rounded-2xl overflow-hidden border border-[#E8E0D2] shadow-sm hover:shadow-xl hover:border-[#D6A441]/60 transition-all duration-300"
                >
                  {/* Cover Image */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#24251F]">
                    <img
                      src={cat.coverImage}
                      alt={cat.title}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#24251F]/85 backdrop-blur-sm text-[#FAF7F0] border border-white/10">
                        <Package size={12} className="text-[#D6A441]" />
                        {count} {count === 1 ? "Product" : "Products"}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-[#24251F] group-hover:text-[#4A2C20] transition-colors mb-2 leading-snug">
                        {cat.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#34332E]/80 leading-relaxed line-clamp-3">
                        {cat.shortDescription}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="pt-5 mt-5 border-t border-[#E8E0D2] flex flex-col sm:flex-row gap-2.5">
                      <Link
                        href={`/catalogues/${cat.slug}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold text-[#FAF7F0] bg-[#4A2C20] hover:bg-[#351E16] shadow-sm transition-colors"
                      >
                        <span>View Catalogue</span>
                        <ArrowRight size={14} className="text-[#D6A441]" />
                      </Link>

                      {cat.pdfUrl && (
                        <a
                          href={cat.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={cat.pdfFileName || undefined}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-semibold text-[#24251F] bg-white hover:bg-[#D6A441]/15 border border-[#E8E0D2] hover:border-[#D6A441] transition-colors whitespace-nowrap"
                        >
                          <Download size={14} className="text-[#526747]" />
                          <span>Download PDF</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
