const grid = document.getElementById("productsGrid");
let allProducts = [];
let categories = [];
let language = localStorage.getItem("bhattarai-language") === "ne" ? "ne" : "en";

const translations = {
  en: {
    metaDescription: "Explore boards, plywood and building materials from Bhattarai Trading Pvt. Ltd.",
    pageTitle: "Bhattarai Trading Pvt. Ltd. | Building Materials",
    topbar: "BHATTARAI TRADING PVT. LTD. · BUILDING MATERIALS & SUPPLY",
    logoAlt: "Bhattarai Trading logo", menuAria: "Open navigation",
    navHome: "Home", navCollections: "Collections", navProducts: "Products", navAbout: "About", navContact: "Contact", navAdmin: "Admin",
    heroEyebrow: "Quality materials · Reliable supply", heroTitle: "Build with<br><em>better materials.</em>",
    heroCopy: "Explore boards, plywood and materials for furniture, interiors and construction projects.", heroButton: "Explore products",
    featureOneTitle: "Quality building materials", featureOneText: "Reliable boards and sheets for your projects.",
    featureTwoTitle: "Product assistance", featureTwoText: "Ask our team about sizes, grades and availability.",
    featureThreeTitle: "Direct contact", featureThreeText: "Reach us by phone, WhatsApp or email.",
    collectionsEyebrow: "Our materials", collectionsTitle: "Explore our supply range",
    collectionsCopy: "Browse dependable products for furniture, interiors and construction.",
    hmdrAlt: "HMDR boards", mdfAlt: "MDF boards", plywoodAlt: "Plywood",
    hmdrLabel: "HMDR boards", mdfLabel: "MDF boards", plywoodLabel: "Plywood",
    productsEyebrow: "The collection", productsTitle: "Featured materials", productsCopy: "Explore our current supply products.",
    filterAll: "All", categoryBoards: "Boards & sheets", categoryPanels: "Panels", categoryTimber: "Timber",
    loadingProducts: "Loading products…", productUnavailable: "Products are temporarily unavailable. Please contact our team.",
    noProducts: "No products in this category yet. Please check back soon.",
    price: "Price: Rs.", enquire: "Enquire about this product",
    aboutImageAlt: "Stack of plywood sheets", aboutEyebrow: "About the company", aboutTitle: "Welcome to Bhattarai Trading",
    aboutCopy: "Bhattarai Trading Pvt. Ltd. supplies boards, plywood and building materials for furniture, interiors and construction projects. Contact our team for product details and availability.",
    aboutButton: "Talk to our team", contactEyebrow: "We are here to help", contactTitle: "Contact us",
    contactCopy: "Visit our shop or contact our team directly.", visitEyebrow: "Visit our shop",
    address: "Shankarpur, Butwal, Lumbini Province 50802", directions: "Get directions",
    mapTitle: "Map showing Bhattarai Trading Pvt. Ltd. in Shankarpur, Butwal",
    contactDetailsEyebrow: "Contact details", contactCardTitle: "Talk to our team", phoneLabel: "Phone / WhatsApp:", emailLabel: "Email:",
    qrAlt: "QR code to contact Bhattarai Trading on WhatsApp", whatsappTitle: "Chat on WhatsApp",
    whatsappCopy: "Scan the QR code or tap to start a conversation.", footerTagline: "Building materials and supply.",
    copyright: "Bhattarai Trading Pvt. Ltd. All rights reserved.", adminDashboard: "Admin dashboard",
    languageAria: "Switch to Nepali"
  },
  ne: {
    metaDescription: "भट्टराई ट्रेडिङ प्रा. लि. बाट बोर्ड, प्लाइवुड र निर्माण सामग्रीहरू हेर्नुहोस्।",
    pageTitle: "भट्टराई ट्रेडिङ प्रा. लि. | निर्माण सामग्री",
    topbar: "भट्टराई ट्रेडिङ प्रा. लि. · निर्माण सामग्री तथा आपूर्ति",
    logoAlt: "भट्टराई ट्रेडिङ लोगो", menuAria: "नेविगेशन खोल्नुहोस्",
    navHome: "गृहपृष्ठ", navCollections: "संग्रह", navProducts: "उत्पादन", navAbout: "हाम्रो बारे", navContact: "सम्पर्क", navAdmin: "प्रशासक",
    heroEyebrow: "गुणस्तरीय सामग्री · विश्वसनीय आपूर्ति", heroTitle: "राम्रो सामग्रीसँग<br><em>राम्रो निर्माण।</em>",
    heroCopy: "फर्निचर, भित्री सजावट र निर्माण परियोजनाका लागि बोर्ड, प्लाइवुड र अन्य सामग्रीहरू हेर्नुहोस्।", heroButton: "उत्पादनहरू हेर्नुहोस्",
    featureOneTitle: "गुणस्तरीय निर्माण सामग्री", featureOneText: "तपाईंका परियोजनाका लागि विश्वसनीय बोर्ड तथा पाना।",
    featureTwoTitle: "उत्पादन सहायत", featureTwoText: "साइज, ग्रेड र उपलब्धताका बारेमा हामीलाई सोध्नुहोस्।",
    featureThreeTitle: "सीधा सम्पर्क", featureThreeText: "फोन, व्हाट्सएप वा इमेलमार्फत सम्पर्क गर्नुहोस्।",
    collectionsEyebrow: "हाम्रा सामग्रीहरू", collectionsTitle: "हाम्रो आपूर्ति दायरा हेर्नुहोस्",
    collectionsCopy: "फर्निचर, भित्री सजावट र निर्माणका लागि विश्वसनीय उत्पादनहरू हेर्नुहोस्।",
    hmdrAlt: "एचएमडीआर बोर्ड", mdfAlt: "एमडीएफ बोर्ड", plywoodAlt: "प्लाइवुड",
    hmdrLabel: "एचएमडीआर बोर्ड", mdfLabel: "एमडीएफ बोर्ड", plywoodLabel: "प्लाइवुड",
    productsEyebrow: "संग्रह", productsTitle: "विशेष सामग्रीहरू", productsCopy: "हाम्रा हालका आपूर्ति उत्पादनहरू हेर्नुहोस्।",
    filterAll: "सबै", categoryBoards: "बोर्ड तथा पाना", categoryPanels: "प्यानल", categoryTimber: "काठ",
    loadingProducts: "उत्पादनहरू लोड हुँदैछन्…", productUnavailable: "उत्पादनहरू अहिले उपलब्ध छैनन्। कृपया हामीलाई सम्पर्क गर्नुहोस्।",
    noProducts: "यस श्रेणीमा अहिले उत्पादन छैन। कृपया पछि फेरि हेर्नुहोस्।",
    price: "मूल्य: रु.", enquire: "यो उत्पादनबारे सोध्नुहोस्",
    aboutImageAlt: "प्लाइवुड पानाको थुप्रो", aboutEyebrow: "कम्पनीको बारेमा", aboutTitle: "भट्टराई ट्रेडिङमा स्वागत छ",
    aboutCopy: "भट्टराई ट्रेडिङ प्रा. लि. फर्निचर, भित्री सजावट र निर्माण परियोजनाका लागि बोर्ड, प्लाइवुड तथा निर्माण सामग्री आपूर्ति गर्छ। उत्पादन विवरण र उपलब्धताका लागि सम्पर्क गर्नुहोस्।",
    aboutButton: "हामीलाई सम्पर्क गर्नुहोस्", contactEyebrow: "हामी तपाईंलाई सहयोग गर्न तयार छौं", contactTitle: "सम्पर्क गर्नुहोस्",
    contactCopy: "हाम्रो पसलमा आइपुग्नुहोस् वा सिधै सम्पर्क गर्नुहोस्।", visitEyebrow: "हाम्रो पसल भ्रमण गर्नुहोस्",
    address: "शङ्करपुर, बुटवल, लुम्बिनी प्रदेश ५०८०२", directions: "दिशा निर्देशन",
    mapTitle: "शङ्करपुर, बुटवलमा भट्टराई ट्रेडिङ प्रा. लि. देखाउने नक्सा",
    contactDetailsEyebrow: "सम्पर्क विवरण", contactCardTitle: "हामीसँग कुरा गर्नुहोस्", phoneLabel: "फोन / व्हाट्सएप:", emailLabel: "इमेल:",
    qrAlt: "भट्टराई ट्रेडिङलाई व्हाट्सएपमा सम्पर्क गर्न क्यूआर कोड", whatsappTitle: "व्हाट्सएपमा कुराकानी",
    whatsappCopy: "क्यूआर कोड स्क्यान गर्नुहोस् वा कुराकानी सुरु गर्न थिच्नुहोस्।", footerTagline: "निर्माण सामग्री तथा आपूर्ति।",
    copyright: "भट्टराई ट्रेडिङ प्रा. लि. सबै अधिकार सुरक्षित।", adminDashboard: "प्रशासक ड्यासबोर्ड",
    languageAria: "अङ्ग्रेजीमा परिवर्तन गर्नुहोस्"
  }
};

function translatePage() {
  document.documentElement.lang = language === "ne" ? "ne" : "en";
  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.innerHTML = translations[language][element.dataset.i18n] || element.textContent;
  });
  document.querySelectorAll("[data-i18n-html]").forEach(element => {
    element.innerHTML = translations[language][element.dataset.i18nHtml];
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(element => {
    element.alt = translations[language][element.dataset.i18nAlt];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(element => {
    element.setAttribute("aria-label", translations[language][element.dataset.i18nAria]);
  });
  document.querySelectorAll("[data-i18n-title]").forEach(element => {
    element.title = translations[language][element.dataset.i18nTitle];
  });
  const metaDescription = document.querySelector("[data-i18n-content]");
  metaDescription.content = translations[language][metaDescription.dataset.i18nContent];
  const toggle = document.getElementById("languageToggle");
  toggle.setAttribute("aria-checked", String(language === "ne"));
  toggle.setAttribute("aria-label", translations[language].languageAria);
  document.title = translations[language].pageTitle;
}

async function loadProducts() {
  try {
    const [productsResponse, categoriesResponse] = await Promise.all([
      fetch("/api/products"),
      fetch("/api/categories")
    ]);
    if (!productsResponse.ok || !categoriesResponse.ok) throw new Error("Could not load products");
    allProducts = await productsResponse.json();
    categories = await categoriesResponse.json();
    renderFilters();
    renderProducts("all");
  } catch (error) {
    try {
      const fallbackResponse = await fetch("/catalogue.json");
      if (!fallbackResponse.ok) throw new Error("Could not load fallback catalogue");
      const fallback = await fallbackResponse.json();
      allProducts = fallback.products;
      categories = fallback.categories;
      renderFilters();
      renderProducts("all");
    } catch {
      grid.innerHTML = `<p>${translations[language].productUnavailable}</p>`;
    }
  }
}

function renderFilters() {
  const filters = document.querySelector(".filters");
  filters.replaceChildren();
  const addFilter = (id, label) => {
    const button = document.createElement("button");
    button.className = `filter${id === "all" ? " active" : ""}`;
    button.dataset.filter = id;
    button.textContent = label;
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      renderProducts(id);
    });
    filters.append(button);
  };
  addFilter("all", translations[language].filterAll);
  categories.forEach(category => {
    const key = `category${category.id.charAt(0).toUpperCase()}${category.id.slice(1)}`;
    addFilter(category.id, language === "ne"
      ? (category.name_ne || translations[language][key] || category.name)
      : (translations[language][key] || category.name));
  });
}

function renderProducts(category) {
  const list = category === "all" ? allProducts : allProducts.filter(p => p.category === category);
  grid.replaceChildren();
  if (!list.length) {
    grid.innerHTML = `<p>${translations[language].noProducts}</p>`;
    return;
  }
  list.forEach(product => {
    const card = document.createElement("article");
    card.className = "product";
    const img = document.createElement("img");
    img.src = product.image_url || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80";
    img.alt = language === "ne" && product.name_ne ? product.name_ne : product.name;
    img.loading = "lazy";
    const info = document.createElement("div");
    info.className = "product-info";
    const title = document.createElement("h3");
    title.textContent = language === "ne" && product.name_ne ? product.name_ne : product.name;
    const desc = document.createElement("p");
    desc.textContent = language === "ne" && product.description_ne
      ? product.description_ne
      : (product.description || "");
    if (product.price !== null && product.price !== undefined) {
      const price = document.createElement("p");
      price.textContent = translations[language].price + " " + Number(product.price).toLocaleString(language === "ne" ? "ne-NP" : "en-NP");
      info.append(title, price, desc);
    } else info.append(title, desc);
    const button = document.createElement("button");
    button.textContent = translations[language].enquire;
    button.addEventListener("click", () => {
      document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
    });
    info.append(button);
    card.append(img, info);
    grid.append(card);
  });
}

document.getElementById("menu").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});
document.getElementById("languageToggle").addEventListener("click", () => {
  language = language === "en" ? "ne" : "en";
  localStorage.setItem("bhattarai-language", language);
  translatePage();
  renderFilters();
  renderProducts("all");
});
document.getElementById("year").textContent = new Date().getFullYear();
translatePage();
loadProducts();
