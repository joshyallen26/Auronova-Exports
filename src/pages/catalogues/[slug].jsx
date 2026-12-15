import Head from "next/head";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Download, Package, MapPin, ShieldCheck } from "lucide-react";
import { getCatalogueByIdOrSlug } from "@/lib/dataService";
import { getCanonicalSiteUrl } from "@/lib/env";

export default function CatalogueDetailsPage({ catalogue, canonicalUrl }) {
  if (!catalogue) {
    return null;
  }

  const products = Array.isArray(catalogue.productDetails) ? catalogue.productDetails : [];
  const metaTitle =
    catalogue.seoTitle || `${catalogue.title} — Export Catalogue | Auronova Exports`;
  const metaDescription = catalogue.seoDescription || catalogue.shortDescription;

  return (
    <>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        {catalogue.coverImage && <meta property="og:image" content={catalogue.coverImage} />}
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
      </Head>

      {/* Banner / Hero Section */}
      <section className="relative overflow-hidden bg-[#24251F] text-[#FAF7F0] pt-16 pb-20 lg:pt-24 lg:pb-28 border-b border-[#33322B]">
        <div className="absolute inset-0 z-0">
          <img
            src={catalogue.coverImage}
            alt={catalogue.title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#181914]/95 via-[#181914]/85 to-[#181914]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24251F] via-[#24251F]/35 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <Link
            href="/products#our-catalogues"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6A441] hover:text-[#E4B85C] mb-6 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to All Catalogues</span>
          </Link>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F0]/10 border border-white/15 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#D6A441]">
                <Package size={12} />
                {products.length} {products.length === 1 ? "Product" : "Products"} Included
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#526747]/30 border border-[#526747]/50 text-[11px] font-medium text-[#FAF7F0]">
                <ShieldCheck size={12} className="text-[#D6A441]" />
                Direct Export Collection
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-[#FAF7F0] mb-5">
              {catalogue.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#FAF7F0]/85 leading-relaxed mb-6">
              {catalogue.shortDescription}
            </p>

            {catalogue.detailedDescription && (
              <p className="text-xs sm:text-sm text-[#FAF7F0]/75 leading-relaxed whitespace-pre-line mb-8 max-w-2xl">
                {catalogue.detailedDescription}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {catalogue.pdfUrl && (
                <a
                  href={catalogue.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={catalogue.pdfFileName || undefined}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs sm:text-sm font-semibold text-[#24251F] bg-[#D6A441] hover:bg-[#E4B85C] shadow-lg transition-colors"
                >
                  <Download size={16} />
                  <span>Download PDF Catalogue</span>
                </a>
              )}

              <Link
                href={`/contact?subject=${encodeURIComponent(`Catalogue Enquiry: ${catalogue.title}`)}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs sm:text-sm font-semibold text-[#FAF7F0] bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-sm transition-colors"
              >
                <span>Request Bulk Quote</span>
                <ArrowRight size={15} className="text-[#D6A441]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Associated Products Grid */}
      <section className="py-16 lg:py-24 bg-[#FAF7F0] border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#526747] mb-3 block">
              Catalogue Contents
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#24251F] leading-tight mb-3">
              Products in This Catalogue
            </h2>
            <div className="w-16 h-[2px] bg-[#D6A441]" />
          </div>

          {products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E0D2] p-12 text-center">
              <Package size={32} className="mx-auto text-[#24251F]/25 mb-3" />
              <h3 className="text-base font-semibold text-[#24251F] mb-1">
                No products assigned yet
              </h3>
              <p className="text-xs sm:text-sm text-[#34332E]/70 mb-5">
                Explore our complete spice catalogue to browse available export commodities.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#4A2C20] text-[#FAF7F0]"
              >
                <span>Browse All Spices</span>
                <ArrowRight size={14} className="text-[#D6A441]" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <article
                  key={product._id || product.slug}
                  className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#E8E0D2] shadow-sm hover:shadow-xl hover:border-[#D6A441]/50 transition-all duration-300"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#24251F]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    {product.category && (
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] uppercase font-semibold tracking-wider px-2.5 py-1 rounded bg-[#24251F]/80 backdrop-blur-sm text-[#FAF7F0] border border-white/10">
                          {product.category}
                        </span>
                      </div>
                    )}
                    {product.origin && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-[#FAF7F0] font-medium">
                        <MapPin size={12} className="text-[#D6A441]" />
                        <span>{product.origin}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-[#24251F] group-hover:text-[#4A2C20] transition-colors">
                        {product.name}
                      </h3>
                      {product.botanicalName && (
                        <p className="text-xs italic text-[#526747] mt-0.5">
                          {product.botanicalName}
                        </p>
                      )}
                      <p className="text-xs sm:text-sm text-[#34332E]/80 leading-relaxed mt-3 line-clamp-3">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-[#E8E0D2]">
                      <Link
                        href={`/products#${product.slug}`}
                        className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-[#FAF7F0] bg-[#4A2C20] hover:bg-[#351E16] shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <span>View Product</span>
                        <ArrowRight size={14} className="text-[#D6A441]" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export async function getServerSideProps({ params }) {
  const slug = params?.slug;
  const catalogue = await getCatalogueByIdOrSlug(slug, true);

  if (!catalogue) {
    return { notFound: true };
  }

  const baseUrl = getCanonicalSiteUrl();
  const canonicalUrl = `${baseUrl}/catalogues/${catalogue.slug}`;

  return {
    props: {
      catalogue,
      canonicalUrl,
      title: catalogue.seoTitle || `${catalogue.title} — Export Catalogue | Auronova Exports`,
      description: catalogue.seoDescription || catalogue.shortDescription,
      canonical: `/catalogues/${catalogue.slug}`,
    },
  };
}
