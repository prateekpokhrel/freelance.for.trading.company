const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const loginStatus = document.getElementById("loginStatus");
const tokenKey = "bhattarai-admin-token";
let categories = [];

async function api(path, options = {}) {
  const token = sessionStorage.getItem(tokenKey);
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let result;
  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(`The server returned an unexpected response (${response.status}).`);
  }
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result;
}

async function refreshDashboard() {
  const [products, categoryData] = await Promise.all([
    api("/api/products"),
    api("/api/admin/categories")
  ]);
  categories = categoryData;
  renderCategories();
  renderProducts(products);
}

function renderCategories() {
  const select = document.getElementById("productCategory");
  const selectedCategory = select.value;
  select.replaceChildren();
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    select.append(option);
  });
  if (categories.some(category => category.id === selectedCategory)) {
    select.value = selectedCategory;
  }

  const list = document.getElementById("categoryList");
  list.replaceChildren();
  categories.forEach(category => {
    const item = document.createElement("div");
    item.className = "category-chip";
    const name = document.createElement("span");
    name.textContent = category.name;
    const count = document.createElement("small");
    count.textContent = category.name_ne || "Nepali name not added";
    item.append(name, count);
    list.append(item);
  });
  document.getElementById("categoryCount").textContent = categories.length;
}

function renderProducts(products) {
  const list = document.getElementById("adminProducts");
  list.replaceChildren();
  document.getElementById("productCount").textContent = products.length;
  document.getElementById("productListCount").textContent = `${products.length} item${products.length === 1 ? "" : "s"}`;
  if (!products.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No active products yet. Add your first product above.";
    list.append(empty);
    return;
  }

  products.forEach(p => {
    const card = document.createElement("article");
    card.className = "admin-product-card";
    const image = document.createElement("img");
    image.src = p.image_url || "/uploads/hmdr.jpg";
    image.alt = p.name;
    const content = document.createElement("div");
    content.className = "admin-product-content";
    const title = document.createElement("h3");
    title.textContent = p.name;
    const description = document.createElement("p");
    description.textContent = p.description || "No description provided.";
    const price = p.price === null || p.price === undefined
      ? "No price set"
      : `Rs. ${Number(p.price).toLocaleString("en-NP")}`;
    const priceText = document.createElement("p");
    priceText.textContent = price;
    const meta = document.createElement("div");
    meta.className = "admin-product-meta";
    const category = document.createElement("span");
    category.className = "category-badge";
    const categoryData = categories.find(item => item.id === p.category);
    category.textContent = categoryData?.name || p.category;
    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.onclick = async () => {
      if (!confirm("Remove this product?")) return;
      remove.disabled = true;
      remove.textContent = "Removing…";
      try {
        await api("/api/admin/products/" + p.id, { method: "DELETE" });
        await refreshDashboard();
      } catch (error) {
        alert(error.message);
        remove.disabled = false;
        remove.textContent = "Remove";
      }
    };
    meta.append(category, remove);
    content.append(title, description, priceText, meta);
    card.append(image, content);
    list.append(card);
  });
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

document.getElementById("productImage").addEventListener("change", event => {
  const file = event.currentTarget.files[0];
  const preview = document.getElementById("imagePreview");
  const placeholder = document.getElementById("imagePreviewPlaceholder");
  if (!file) {
    preview.hidden = true;
    preview.removeAttribute("src");
    placeholder.hidden = false;
    return;
  }
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  placeholder.hidden = true;
});

async function showSession() {
  const signedIn = !!sessionStorage.getItem(tokenKey);
  loginPanel.hidden = signedIn;
  dashboard.hidden = !signedIn;
  if (signedIn) {
    try { await refreshDashboard(); }
    catch (error) {
      sessionStorage.removeItem(tokenKey);
      loginStatus.textContent = error.message;
      loginPanel.hidden = false;
      dashboard.hidden = true;
    }
  }
}

document.getElementById("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  try {
    const result = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
    });
    sessionStorage.setItem(tokenKey, result.token);
    loginStatus.textContent = "Signed in.";
    await showSession();
  } catch (error) {
    loginStatus.textContent = error.message;
  }
});
document.getElementById("logout").onclick = async () => {
  try { await api("/api/admin/logout", { method: "POST" }); }
  finally {
    sessionStorage.removeItem(tokenKey);
    await showSession();
  }
};

document.getElementById("categoryForm").addEventListener("submit", async e => {
  e.preventDefault();
  const formElement = e.currentTarget;
  const form = new FormData(formElement);
  const status = document.getElementById("categoryStatus");
  status.textContent = "Adding category…";
  try {
    await api("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name: form.get("name"), name_ne: form.get("name_ne") })
    });
    status.textContent = "Category added.";
    formElement.reset();
    await refreshDashboard();
  } catch (error) {
    status.textContent = error.message;
  }
});

document.getElementById("productForm").addEventListener("submit", async e => {
  e.preventDefault();
  const formElement = e.currentTarget;
  const form = new FormData(formElement);
  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0) {
    document.getElementById("productStatus").textContent = "Choose a product image.";
    return;
  }
  if (image.size > 5 * 1024 * 1024) {
    document.getElementById("productStatus").textContent = "Choose an image under 5 MB.";
    return;
  }

  try {
    document.getElementById("productStatus").textContent = "Uploading product…";
    const product = {
      name: form.get("name"),
      name_ne: form.get("name_ne"),
      category: form.get("category"),
      description: form.get("description"),
      description_ne: form.get("description_ne"),
      price: form.get("price"),
      image_data: await readImage(image)
    };
    await api("/api/admin/products", { method: "POST", body: JSON.stringify(product) });
    document.getElementById("productStatus").textContent = "Product added.";
    formElement.reset();
    const preview = document.getElementById("imagePreview");
    preview.hidden = true;
    preview.removeAttribute("src");
    document.getElementById("imagePreviewPlaceholder").hidden = false;
    await refreshDashboard();
  } catch (error) {
    document.getElementById("productStatus").textContent = error.message;
  }
});
showSession();
