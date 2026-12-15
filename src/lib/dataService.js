import fs from "fs";
import path from "path";
import connectDB, { isDbConnected } from "./db";
import Product from "./models/Product";
import Catalogue from "./models/Catalogue";
import Port from "./models/Port";
import WebsiteContent from "./models/WebsiteContent";
import SeoSetting from "./models/SeoSetting";
import IntegrationSetting from "./models/IntegrationSetting";
import Enquiry from "./models/Enquiry";
import Media from "./models/Media";
import { spices } from "@/data/spices";
import { keralaPorts } from "@/data/ports";
import { initialSeoSettings, initialIntegrations, initialWebsiteContent } from "./defaultData";

// Local persistent file fallback path
const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "content-store.json");

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (e) {}
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initialStore = {
      products: spices.map((s, index) => ({
        _id: `prod_${s.slug}`,
        ...s,
        featured: true,
        status: "published",
        sortOrder: index,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })),
      ports: keralaPorts.map((p, index) => ({
        _id: `port_${p.id}`,
        ...p,
        slug: p.id,
        isPublished: true,
        sortOrder: index,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })),
      content: initialWebsiteContent.reduce((acc, curr) => {
        acc[curr.sectionKey] = curr;
        return acc;
      }, {}),
      seo: initialSeoSettings.reduce((acc, curr) => {
        acc[curr.pageKey] = curr;
        return acc;
      }, {}),
      integrations: initialIntegrations,
      enquiries: [],
      media: [
        {
          _id: "media_1",
          fileName: "bg-home-hero.jpg",
          originalName: "Raw Kerala Spices Dark Table",
          url: "/images/bg-home-hero.jpg",
          fileSize: 420000,
          mimeType: "image/jpeg",
          altText: "Authentic Kerala raw export spices",
          uploadedAt: new Date().toISOString(),
        },
        {
          _id: "media_2",
          fileName: "red-chilli.jpg",
          originalName: "Sun-dried Indian Red Chillies",
          url: "/images/red-chilli.jpg",
          fileSize: 310000,
          mimeType: "image/jpeg",
          altText: "Sun-dried whole Indian red chillies",
          uploadedAt: new Date().toISOString(),
        },
      ],
    };
    try {
      fs.writeFileSync(STORE_FILE, JSON.stringify(initialStore, null, 2), "utf-8");
    } catch (e) {}
  }
}

function readStore() {
  ensureStore();
  let data = null;
  try {
    const raw = fs.readFileSync(STORE_FILE, "utf-8");
    data = JSON.parse(raw);
  } catch (e) {
    data = {};
  }

  let modified = false;

  if (!Array.isArray(data.products) || data.products.length === 0) {
    data.products = spices.map((s, index) => ({
      _id: `prod_${s.slug}`,
      ...s,
      featured: true,
      status: "published",
      sortOrder: index,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    modified = true;
  }

  if (!Array.isArray(data.ports) || data.ports.length === 0) {
    data.ports = keralaPorts.map((p, index) => ({
      _id: `port_${p.id}`,
      ...p,
      slug: p.id,
      isPublished: true,
      sortOrder: index,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    modified = true;
  }

  if (!data.content || Object.keys(data.content).length === 0) {
    data.content = initialWebsiteContent.reduce((acc, curr) => {
      acc[curr.sectionKey] = curr;
      return acc;
    }, {});
    modified = true;
  }

  if (!data.seo || Object.keys(data.seo).length === 0) {
    data.seo = initialSeoSettings.reduce((acc, curr) => {
      acc[curr.pageKey] = curr;
      return acc;
    }, {});
    modified = true;
  }

  if (!data.integrations) {
    data.integrations = initialIntegrations;
    modified = true;
  }

  if (!Array.isArray(data.enquiries)) {
    data.enquiries = [];
    modified = true;
  }

  if (!Array.isArray(data.media)) {
    data.media = [];
    modified = true;
  }

  if (modified) {
    try {
      fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (e) {}
  }

  return data;
}

function writeStore(data) {
  ensureStore();
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing fallback store:", e);
  }
}

// Ensure database has default data seeded
let isSeeded = false;
export async function seedDatabaseIfEmpty() {
  if (isSeeded) return;
  try {
    await connectDB();
    if (!isDbConnected()) return;

    // Check products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const prodsToSeed = spices.map((s, index) => ({
        ...s,
        featured: true,
        status: "published",
        sortOrder: index,
      }));
      await Product.insertMany(prodsToSeed);
    }

    // Check ports
    const portCount = await Port.countDocuments();
    if (portCount === 0) {
      const portsToSeed = keralaPorts.map((p, index) => ({
        ...p,
        slug: p.id,
        isPublished: true,
        sortOrder: index,
      }));
      await Port.insertMany(portsToSeed);
    }

    // Check content
    const contentCount = await WebsiteContent.countDocuments();
    if (contentCount === 0) {
      await WebsiteContent.insertMany(initialWebsiteContent);
    }

    // Check SEO
    const seoCount = await SeoSetting.countDocuments();
    if (seoCount === 0) {
      await SeoSetting.insertMany(initialSeoSettings);
    }

    // Check Integrations
    const integration = await IntegrationSetting.findOne({ key: "general_settings" });
    if (!integration) {
      await IntegrationSetting.create(initialIntegrations);
    }

    isSeeded = true;
  } catch (e) {
    console.warn("Auto-seed notice (will use persistent fallback):", e.message);
  }
}

// PRODUCTS API
export async function getProducts(onlyPublished = false) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await seedDatabaseIfEmpty();
      const filter = onlyPublished ? { status: "published" } : {};
      const prods = await Product.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
      if (prods && prods.length > 0) return prods;
    }
  } catch (e) {}

  const store = readStore();
  let list = store.products || [];
  if (list.length === 0) {
    list = spices.map((s, index) => ({
      _id: `prod_${s.slug}`,
      ...s,
      featured: true,
      status: "published",
      sortOrder: index,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    store.products = list;
    writeStore(store);
  }
  if (onlyPublished) {
    list = list.filter((p) => p.status === "published");
  }
  return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

export async function getProductByIdOrSlug(idOrSlug) {
  try {
    await connectDB();
    if (isDbConnected()) {
      const prod = await Product.findOne({
        $or: [{ _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }, { slug: idOrSlug }],
      }).lean();
      if (prod) return prod;
    }
  } catch (e) {}

  const store = readStore();
  return store.products.find((p) => p._id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function saveProduct(productData) {
  let saved = null;
  const slug =
    productData.slug ||
    productData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

  try {
    await connectDB();
    if (isDbConnected()) {
      if (productData._id && productData._id.match(/^[0-9a-fA-F]{24}$/)) {
        saved = await Product.findByIdAndUpdate(
          productData._id,
          { ...productData, slug },
          { new: true, runValidators: true }
        ).lean();
      } else {
        const { _id, ...createPayload } = productData;
        saved = await Product.findOneAndUpdate(
          { slug },
          { ...createPayload, slug },
          { upsert: true, new: true, runValidators: true }
        ).lean();
      }
    }
  } catch (e) {
    console.warn("DB saveProduct error, falling back to file store:", e.message);
  }

  // Always sync to local store for reliability
  const store = readStore();
  const existingIndex = store.products.findIndex(
    (p) => (productData._id && p._id === productData._id) || p.slug === slug
  );

  const updatedItem = {
    _id: saved?._id?.toString() || productData._id || `prod_${Date.now()}`,
    ...productData,
    slug,
    updatedAt: new Date().toISOString(),
    createdAt: existingIndex >= 0 ? store.products[existingIndex].createdAt : new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    store.products[existingIndex] = updatedItem;
  } else {
    store.products.push(updatedItem);
  }
  writeStore(store);

  return saved || updatedItem;
}

export async function deleteProduct(idOrSlug) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await Product.deleteOne({
        $or: [{ _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }, { slug: idOrSlug }],
      });
    }
  } catch (e) {}

  const store = readStore();
  store.products = store.products.filter((p) => p._id !== idOrSlug && p.slug !== idOrSlug);
  writeStore(store);
  return { success: true };
}

// CATALOGUES API
function serializeProduct(p) {
  if (!p) return null;
  return {
    ...p,
    _id: p._id?.toString ? p._id.toString() : p._id,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : null,
  };
}

function normalizeLocalCatalogueAssetUrl(url) {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("/uploads/catalogues/")) {
    const fileName = url.slice("/uploads/catalogues/".length);
    return `/api/catalogues/file/${fileName}`;
  }
  return url;
}

function serializeCatalogue(cat, resolvePublishedProductsOnly = false) {
  if (!cat) return null;
  const rawProducts = Array.isArray(cat.products) ? cat.products : [];
  const populatedProducts = rawProducts
    .filter((p) => p && typeof p === "object" && p.name)
    .filter((p) => (!resolvePublishedProductsOnly ? true : p.status === "published"))
    .map(serializeProduct);

  const productIds = rawProducts
    .map((p) => {
      if (!p) return null;
      if (typeof p === "string") return p;
      if (p._id) return p._id.toString ? p._id.toString() : String(p._id);
      return p.toString ? p.toString() : null;
    })
    .filter(Boolean);

  return {
    _id: cat._id?.toString ? cat._id.toString() : cat._id,
    title: cat.title || "",
    slug: cat.slug || "",
    shortDescription: cat.shortDescription || "",
    detailedDescription: cat.detailedDescription || "",
    coverImage: normalizeLocalCatalogueAssetUrl(cat.coverImage || ""),
    pdfUrl: normalizeLocalCatalogueAssetUrl(cat.pdfUrl || ""),
    pdfFileName: cat.pdfFileName || "",
    products: productIds,
    productDetails: populatedProducts,
    productCount: resolvePublishedProductsOnly ? populatedProducts.length : productIds.length,
    sortOrder: Number(cat.sortOrder) || 0,
    seoTitle: cat.seoTitle || "",
    seoDescription: cat.seoDescription || "",
    status: cat.status || "draft",
    createdAt: cat.createdAt ? new Date(cat.createdAt).toISOString() : null,
    updatedAt: cat.updatedAt ? new Date(cat.updatedAt).toISOString() : null,
  };
}

function normalizeSlug(raw) {
  return String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function getCatalogues(onlyPublished = false) {
  try {
    await connectDB();
    if (isDbConnected()) {
      const filter = onlyPublished ? { status: "published" } : {};
      const list = await Catalogue.find(filter)
        .populate("products")
        .sort({ sortOrder: 1, createdAt: -1 })
        .lean();
      return (list || []).map((c) => serializeCatalogue(c, onlyPublished));
    }
  } catch (e) {
    console.warn("DB getCatalogues error, falling back to file store:", e.message);
  }

  const store = readStore();
  let list = Array.isArray(store.catalogues) ? store.catalogues : [];
  if (onlyPublished) {
    list = list.filter((c) => c.status === "published");
  }

  const allProducts = await getProducts(false);
  const productMap = new Map();
  for (const p of allProducts) {
    if (p._id) productMap.set(String(p._id), p);
    if (p.slug) productMap.set(String(p.slug), p);
  }

  return list
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0))
    .map((cat) => {
      const resolved = (Array.isArray(cat.products) ? cat.products : [])
        .map((ref) => (typeof ref === "string" ? productMap.get(ref) : ref))
        .filter(Boolean);
      return serializeCatalogue({ ...cat, products: resolved }, onlyPublished);
    });
}

export async function getCatalogueByIdOrSlug(idOrSlug, onlyPublished = false) {
  const key = String(idOrSlug || "").trim();
  if (!key) return null;

  try {
    await connectDB();
    if (isDbConnected()) {
      const query = /^[0-9a-fA-F]{24}$/.test(key)
        ? { $or: [{ _id: key }, { slug: key.toLowerCase() }] }
        : { slug: key.toLowerCase() };
      if (onlyPublished) {
        query.status = "published";
      }
      const cat = await Catalogue.findOne(query).populate("products").lean();
      if (cat) {
        return serializeCatalogue(cat, onlyPublished);
      }
      return null;
    }
  } catch (e) {
    console.warn("DB getCatalogueByIdOrSlug error, falling back to file store:", e.message);
  }

  const store = readStore();
  const list = Array.isArray(store.catalogues) ? store.catalogues : [];
  const found = list.find(
    (c) => String(c._id) === key || String(c.slug).toLowerCase() === key.toLowerCase()
  );
  if (!found) return null;
  if (onlyPublished && found.status !== "published") return null;

  const allProducts = await getProducts(false);
  const productMap = new Map();
  for (const p of allProducts) {
    if (p._id) productMap.set(String(p._id), p);
    if (p.slug) productMap.set(String(p.slug), p);
  }

  const resolved = (Array.isArray(found.products) ? found.products : [])
    .map((ref) => (typeof ref === "string" ? productMap.get(ref) : ref))
    .filter(Boolean);

  return serializeCatalogue({ ...found, products: resolved }, onlyPublished);
}

export async function saveCatalogue(catalogueData) {
  const title = String(catalogueData.title || "").trim();
  const slug = normalizeSlug(catalogueData.slug || title);
  const currentId = catalogueData._id ? String(catalogueData._id) : null;

  if (!slug) {
    const err = new Error("A valid URL slug could not be generated from the catalogue title.");
    err.code = "INVALID_SLUG";
    throw err;
  }

  const rawProducts = Array.isArray(catalogueData.products)
    ? [...new Set(catalogueData.products.map((p) => (typeof p === "object" && p?._id ? String(p._id) : String(p || ""))).filter(Boolean))]
    : [];

  const payload = {
    title,
    slug,
    shortDescription: String(catalogueData.shortDescription || "").trim(),
    detailedDescription: String(catalogueData.detailedDescription || "").trim(),
    coverImage: String(catalogueData.coverImage || "").trim(),
    pdfUrl: String(catalogueData.pdfUrl || "").trim(),
    pdfFileName: String(catalogueData.pdfFileName || "").trim(),
    sortOrder: Number.isFinite(Number(catalogueData.sortOrder)) ? Number(catalogueData.sortOrder) : 0,
    seoTitle: String(catalogueData.seoTitle || "").trim(),
    seoDescription: String(catalogueData.seoDescription || "").trim(),
    status: catalogueData.status === "published" ? "published" : "draft",
  };

  try {
    await connectDB();
    if (isDbConnected()) {
      // Prevent duplicate slug across different catalogues
      const duplicateQuery = { slug };
      if (currentId && /^[0-9a-fA-F]{24}$/.test(currentId)) {
        duplicateQuery._id = { $ne: currentId };
      }
      const existingBySlug = await Catalogue.findOne(duplicateQuery).lean();
      if (existingBySlug) {
        const dupErr = new Error(`A catalogue with the URL slug "${slug}" already exists. Please choose a unique slug.`);
        dupErr.code = "DUPLICATE_SLUG";
        throw dupErr;
      }

      // Resolve product refs to valid Mongo ObjectIds
      const validObjectIds = [];
      for (const ref of rawProducts) {
        if (/^[0-9a-fA-F]{24}$/.test(ref)) {
          validObjectIds.push(ref);
        } else {
          const slugCandidate = ref.startsWith("prod_") ? ref.slice(5) : ref;
          const matchedProd = await Product.findOne({ slug: slugCandidate }).select("_id").lean();
          if (matchedProd?._id) {
            validObjectIds.push(matchedProd._id.toString());
          }
        }
      }

      const dbPayload = { ...payload, products: [...new Set(validObjectIds)] };

      let saved;
      if (currentId && /^[0-9a-fA-F]{24}$/.test(currentId)) {
        saved = await Catalogue.findByIdAndUpdate(currentId, dbPayload, {
          new: true,
          runValidators: true,
        })
          .populate("products")
          .lean();
      } else {
        const created = await Catalogue.create(dbPayload);
        saved = await Catalogue.findById(created._id).populate("products").lean();
      }

      return serializeCatalogue(saved, false);
    }
  } catch (e) {
    if (e.code === "DUPLICATE_SLUG" || e.code === "INVALID_SLUG") {
      throw e;
    }
    if (e.code === 11000) {
      const dupErr = new Error(`A catalogue with the URL slug "${slug}" already exists. Please choose a unique slug.`);
      dupErr.code = "DUPLICATE_SLUG";
      throw dupErr;
    }
    console.warn("DB saveCatalogue error, falling back to file store:", e.message);
  }

  // Fallback local JSON store
  const store = readStore();
  if (!Array.isArray(store.catalogues)) {
    store.catalogues = [];
  }

  const dupLocal = store.catalogues.find(
    (c) => String(c.slug).toLowerCase() === slug && (!currentId || String(c._id) !== currentId)
  );
  if (dupLocal) {
    const dupErr = new Error(`A catalogue with the URL slug "${slug}" already exists. Please choose a unique slug.`);
    dupErr.code = "DUPLICATE_SLUG";
    throw dupErr;
  }

  const existingIndex = currentId
    ? store.catalogues.findIndex((c) => String(c._id) === currentId || String(c.slug) === currentId)
    : -1;

  const now = new Date().toISOString();
  const updatedItem = {
    _id: existingIndex >= 0 ? store.catalogues[existingIndex]._id : `cat_${Date.now()}`,
    ...payload,
    products: rawProducts,
    createdAt: existingIndex >= 0 ? store.catalogues[existingIndex].createdAt : now,
    updatedAt: now,
  };

  if (existingIndex >= 0) {
    store.catalogues[existingIndex] = updatedItem;
  } else {
    store.catalogues.push(updatedItem);
  }
  writeStore(store);

  return getCatalogueByIdOrSlug(updatedItem._id, false);
}

export async function deleteCatalogue(idOrSlug) {
  const key = String(idOrSlug || "").trim();
  try {
    await connectDB();
    if (isDbConnected()) {
      const query = /^[0-9a-fA-F]{24}$/.test(key)
        ? { $or: [{ _id: key }, { slug: key.toLowerCase() }] }
        : { slug: key.toLowerCase() };
      // Only delete the catalogue document; associated products remain untouched
      await Catalogue.deleteOne(query);
      return { success: true };
    }
  } catch (e) {
    console.warn("DB deleteCatalogue error, falling back to file store:", e.message);
  }

  const store = readStore();
  if (Array.isArray(store.catalogues)) {
    store.catalogues = store.catalogues.filter(
      (c) => String(c._id) !== key && String(c.slug).toLowerCase() !== key.toLowerCase()
    );
    writeStore(store);
  }
  return { success: true };
}

// PORTS API
export async function getPorts(onlyPublished = false) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await seedDatabaseIfEmpty();
      const filter = onlyPublished ? { isPublished: true } : {};
      const ports = await Port.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean();
      if (ports && ports.length > 0) return ports;
    }
  } catch (e) {}

  const store = readStore();
  let list = store.ports || [];
  if (list.length === 0) {
    list = keralaPorts.map((p, index) => ({
      _id: `port_${p.id}`,
      ...p,
      slug: p.id,
      isPublished: true,
      sortOrder: index,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    store.ports = list;
    writeStore(store);
  }
  if (onlyPublished) {
    list = list.filter((p) => p.isPublished !== false);
  }
  return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

export async function savePort(portData) {
  let saved = null;
  const slug =
    portData.slug ||
    portData.id ||
    portData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

  try {
    await connectDB();
    if (isDbConnected()) {
      if (portData._id && portData._id.match(/^[0-9a-fA-F]{24}$/)) {
        saved = await Port.findByIdAndUpdate(
          portData._id,
          { ...portData, slug },
          { new: true, runValidators: true }
        ).lean();
      } else {
        const { _id, ...createPayload } = portData;
        saved = await Port.findOneAndUpdate(
          { slug },
          { ...createPayload, slug },
          { upsert: true, new: true, runValidators: true }
        ).lean();
      }
    }
  } catch (e) {
    console.warn("DB savePort error:", e.message);
  }

  const store = readStore();
  const existingIndex = store.ports.findIndex(
    (p) => (portData._id && p._id === portData._id) || p.slug === slug || p.id === portData.id
  );

  const updatedItem = {
    _id: saved?._id?.toString() || portData._id || `port_${Date.now()}`,
    ...portData,
    slug,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    store.ports[existingIndex] = updatedItem;
  } else {
    store.ports.push(updatedItem);
  }
  writeStore(store);

  return saved || updatedItem;
}

export async function deletePort(idOrSlug) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await Port.deleteOne({
        $or: [{ _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }, { slug: idOrSlug }],
      });
    }
  } catch (e) {}

  const store = readStore();
  store.ports = store.ports.filter((p) => p._id !== idOrSlug && p.slug !== idOrSlug && p.id !== idOrSlug);
  writeStore(store);
  return { success: true };
}

// WEBSITE CONTENT API
export async function getAllContent() {
  try {
    await connectDB();
    if (isDbConnected()) {
      await seedDatabaseIfEmpty();
      const contentList = await WebsiteContent.find({}).lean();
      if (contentList && contentList.length > 0) {
        return contentList.reduce((acc, curr) => {
          acc[curr.sectionKey] = curr;
          return acc;
        }, {});
      }
    }
  } catch (e) {}

  const store = readStore();
  const content = { ...(store.content || {}) };
  for (const item of initialWebsiteContent) {
    if (!content[item.sectionKey]) {
      content[item.sectionKey] = item;
    }
  }
  return content;
}

export async function getContentBySection(sectionKey) {
  try {
    await connectDB();
    if (isDbConnected()) {
      const doc = await WebsiteContent.findOne({ sectionKey }).lean();
      if (doc) return doc;
    }
  } catch (e) {}

  const store = readStore();
  if (store.content?.[sectionKey]) {
    return store.content[sectionKey];
  }
  const defaultSec = initialWebsiteContent.find((s) => s.sectionKey === sectionKey);
  return defaultSec || null;
}

export async function saveContent(sectionKey, data) {
  let saved = null;
  try {
    await connectDB();
    if (isDbConnected()) {
      saved = await WebsiteContent.findOneAndUpdate(
        { sectionKey },
        { ...data, sectionKey },
        { upsert: true, new: true, runValidators: true }
      ).lean();
    }
  } catch (e) {}

  const store = readStore();
  if (!store.content) store.content = {};
  store.content[sectionKey] = {
    sectionKey,
    ...data,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);

  return saved || store.content[sectionKey];
}

// SEO SETTINGS API
export async function getSeoSettings() {
  try {
    await connectDB();
    if (isDbConnected()) {
      await seedDatabaseIfEmpty();
      const docs = await SeoSetting.find({}).lean();
      if (docs && docs.length > 0) return docs;
    }
  } catch (e) {}

  const store = readStore();
  const map = { ...(store.seo || {}) };
  for (const s of initialSeoSettings) {
    if (!map[s.pageKey]) {
      map[s.pageKey] = s;
    }
  }
  return Object.values(map);
}

export async function getSeoSetting(pageKey) {
  try {
    await connectDB();
    if (isDbConnected()) {
      const doc = await SeoSetting.findOne({ pageKey }).lean();
      if (doc) return doc;
    }
  } catch (e) {}

  const store = readStore();
  return store.seo?.[pageKey] || initialSeoSettings.find((s) => s.pageKey === pageKey) || null;
}

export async function saveSeoSetting(pageKey, data) {
  let saved = null;
  try {
    await connectDB();
    if (isDbConnected()) {
      saved = await SeoSetting.findOneAndUpdate(
        { pageKey },
        { ...data, pageKey },
        { upsert: true, new: true, runValidators: true }
      ).lean();
    }
  } catch (e) {}

  const store = readStore();
  if (!store.seo) store.seo = {};
  store.seo[pageKey] = {
    pageKey,
    ...data,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);

  return saved || store.seo[pageKey];
}

// INTEGRATIONS & GENERAL SETTINGS API
export async function getIntegrationSettings() {
  try {
    await connectDB();
    if (isDbConnected()) {
      await seedDatabaseIfEmpty();
      const doc = await IntegrationSetting.findOne({ key: "general_settings" }).lean();
      if (doc) return doc;
    }
  } catch (e) {}

  const store = readStore();
  return store.integrations || initialIntegrations;
}

export async function saveIntegrationSettings(data) {
  let saved = null;
  try {
    await connectDB();
    if (isDbConnected()) {
      saved = await IntegrationSetting.findOneAndUpdate(
        { key: "general_settings" },
        { ...data, key: "general_settings" },
        { upsert: true, new: true, runValidators: true }
      ).lean();
    }
  } catch (e) {}

  const store = readStore();
  store.integrations = {
    ...initialIntegrations,
    ...(store.integrations || {}),
    ...data,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);

  return saved || store.integrations;
}

// ENQUIRIES API
export async function getEnquiries(filters = {}) {
  try {
    await connectDB();
    if (isDbConnected()) {
      const query = {};
      if (filters.status && filters.status !== "all") {
        query.status = filters.status;
      }
      if (filters.search && typeof filters.search === "string") {
        const safeSearch = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        query.$or = [
          { name: { $regex: safeSearch, $options: "i" } },
          { email: { $regex: safeSearch, $options: "i" } },
          { company: { $regex: safeSearch, $options: "i" } },
          { country: { $regex: safeSearch, $options: "i" } },
          { product: { $regex: safeSearch, $options: "i" } },
        ];
      }
      const list = await Enquiry.find(query).sort({ createdAt: -1 }).lean();
      if (list && list.length > 0) return list;
    }
  } catch (e) {}

  const store = readStore();
  let list = store.enquiries || [];
  if (filters.status && filters.status !== "all") {
    list = list.filter((e) => e.status === filters.status);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (e) =>
        e.name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.company?.toLowerCase().includes(q) ||
        e.country?.toLowerCase().includes(q) ||
        e.product?.toLowerCase().includes(q)
    );
  }
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function saveEnquiry(enquiryData) {
  let saved = null;
  try {
    await connectDB();
    if (isDbConnected()) {
      saved = await Enquiry.create(enquiryData);
      saved = saved.toObject();
    }
  } catch (e) {}

  const store = readStore();
  if (!store.enquiries) store.enquiries = [];
  const newItem = {
    _id: saved?._id?.toString() || `enq_${Date.now()}`,
    ...enquiryData,
    status: enquiryData.status || "new",
    createdAt: new Date().toISOString(),
  };
  store.enquiries.unshift(newItem);
  writeStore(store);

  return saved || newItem;
}

export async function updateEnquiry(id, updates) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await Enquiry.findByIdAndUpdate(id, updates);
    }
  } catch (e) {}

  const store = readStore();
  const index = store.enquiries.findIndex((e) => e._id === id);
  if (index >= 0) {
    store.enquiries[index] = { ...store.enquiries[index], ...updates, updatedAt: new Date().toISOString() };
    writeStore(store);
  }
  return { success: true };
}

export async function deleteEnquiry(id) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await Enquiry.findByIdAndDelete(id);
    }
  } catch (e) {}

  const store = readStore();
  store.enquiries = store.enquiries.filter((e) => e._id !== id);
  writeStore(store);
  return { success: true };
}

// MEDIA API
export async function getMediaFiles() {
  try {
    await connectDB();
    if (isDbConnected()) {
      const list = await Media.find({}).sort({ createdAt: -1 }).lean();
      if (list && list.length > 0) return list;
    }
  } catch (e) {}

  const store = readStore();
  return (store.media || []).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

export async function saveMediaRecord(mediaData) {
  let saved = null;
  try {
    await connectDB();
    if (isDbConnected()) {
      saved = await Media.create(mediaData);
      saved = saved.toObject();
    }
  } catch (e) {}

  const store = readStore();
  if (!store.media) store.media = [];
  const newItem = {
    _id: saved?._id?.toString() || `media_${Date.now()}`,
    ...mediaData,
    uploadedAt: new Date().toISOString(),
  };
  store.media.unshift(newItem);
  writeStore(store);

  return saved || newItem;
}

export async function deleteMediaRecord(id) {
  try {
    await connectDB();
    if (isDbConnected()) {
      await Media.findByIdAndDelete(id);
    }
  } catch (e) {}

  const store = readStore();
  store.media = store.media.filter((m) => m._id !== id);
  writeStore(store);
  return { success: true };
}

// DASHBOARD STATS
export async function getDashboardStats() {
  const [products, catalogues, ports, seo, enquiries] = await Promise.all([
    getProducts(false),
    getCatalogues(false),
    getPorts(false),
    getSeoSettings(),
    getEnquiries({}),
  ]);

  const publishedProducts = products.filter((p) => p.status === "published").length;
  const draftProducts = products.filter((p) => p.status !== "published").length;
  const publishedCatalogues = catalogues.filter((c) => c.status === "published").length;
  const newEnquiries = enquiries.filter((e) => e.status === "new").length;

  return {
    totalPages: 6, // Home, About, Products, Certifications, FAQ, Contact
    totalProducts: products.length,
    publishedProducts,
    draftProducts,
    totalCatalogues: catalogues.length,
    publishedCatalogues,
    totalPorts: ports.length,
    operationalPorts: ports.filter((p) => p.status?.toLowerCase().includes("operational")).length,
    totalEnquiries: enquiries.length,
    newEnquiries,
    recentEnquiries: enquiries.slice(0, 5),
    recentProducts: products.slice(0, 5),
  };
}
