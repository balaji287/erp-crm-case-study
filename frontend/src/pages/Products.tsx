import { useEffect, useState, type FormEvent } from "react";
import api from "../services/api";

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: string;
  currentStock: number;
  minStock: number;
  warehouse: string;
}

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    unitPrice: "",
    currentStock: "0",
    minStock: "0",
    warehouse: "",
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get("/products");

      setProducts(response.data.data);
      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      name: "",
      sku: "",
      category: "",
      unitPrice: "",
      currentStock: "0",
      minStock: "0",
      warehouse: "",
    });

    setEditingProduct(null);
  };

  const handleSubmit = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        category: form.category,
        unitPrice: Number(form.unitPrice),
        minStock: Number(form.minStock),
        warehouse: form.warehouse,
      };

      if (editingProduct) {
        await api.put(
          `/products/${editingProduct.id}`,
          payload
        );
      } else {
        await api.post("/products", {
          ...payload,
          currentStock: Number(
            form.currentStock
          ),
        });
      }

      resetForm();
      setShowForm(false);
      setError("");

      await fetchProducts();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to save product"
      );
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);

    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      unitPrice: product.unitPrice,
      currentStock: String(
        product.currentStock
      ),
      minStock: String(product.minStock),
      warehouse: product.warehouse,
    });

    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);

      await fetchProducts();

      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete product"
      );
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setError("");
  };

  if (loading) {
    return (
      <div className="page-loading">
        Loading products...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* PAGE HEADER */}

      <div className="page-title-row">
        <div>
          <h1>Products</h1>

          <p>
            Manage products and inventory
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (showForm) {
              handleCancel();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
        >
          {showForm
            ? "Cancel"
            : "+ Add Product"}
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="page-error">
          {error}
        </div>
      )}

      {/* PRODUCT FORM */}

      {showForm && (
        <div className="form-card">
          <h2>
            {editingProduct
              ? "Edit Product"
              : "Add Product"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* NAME */}

              <div className="form-group">
                <label>Name *</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* SKU */}

              <div className="form-group">
                <label>SKU *</label>

                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* CATEGORY */}

              <div className="form-group">
                <label>Category *</label>

                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* UNIT PRICE */}

              <div className="form-group">
                <label>Unit Price *</label>

                <input
                  type="number"
                  name="unitPrice"
                  value={form.unitPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              {/* INITIAL STOCK */}

              <div className="form-group">
                <label>
                  {editingProduct
                    ? "Current Stock"
                    : "Initial Stock"}
                </label>

                <input
                  type="number"
                  name="currentStock"
                  value={form.currentStock}
                  onChange={handleChange}
                  min="0"
                  disabled={Boolean(
                    editingProduct
                  )}
                />

                {editingProduct && (
                  <small>
                    Stock can only be changed
                    through stock movements.
                  </small>
                )}
              </div>

              {/* MINIMUM STOCK */}

              <div className="form-group">
                <label>
                  Minimum Stock
                </label>

                <input
                  type="number"
                  name="minStock"
                  value={form.minStock}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              {/* WAREHOUSE */}

              <div className="form-group">
                <label>Warehouse *</label>

                <input
                  name="warehouse"
                  value={form.warehouse}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="primary-button"
            >
              {editingProduct
                ? "Update Product"
                : "Create Product"}
            </button>
          </form>
        </div>
      )}

      {/* PRODUCT TABLE */}

      <div className="table-card">
        <div className="table-header">
          <h2>Product List</h2>

          <span>
            {products.length} products
          </span>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            No products found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Stock</th>
                  <th>Warehouse</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const lowStock =
                    product.currentStock <=
                    product.minStock;

                  return (
                    <tr key={product.id}>
                      {/* PRODUCT */}

                      <td>
                        <strong>
                          {product.name}
                        </strong>
                      </td>

                      {/* SKU */}

                      <td>{product.sku}</td>

                      {/* CATEGORY */}

                      <td>
                        <span className="badge">
                          {product.category}
                        </span>
                      </td>

                      {/* PRICE */}

                      <td>
                        ₹
                        {Number(
                          product.unitPrice
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      {/* STOCK */}

                      <td>
                        <span
                          className={
                            lowStock
                              ? "status-badge inactive"
                              : "status-badge active"
                          }
                        >
                          {product.currentStock}
                        </span>
                      </td>

                      {/* WAREHOUSE */}

                      <td>
                        {product.warehouse}
                      </td>

                      {/* ACTIONS */}

                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-button"
                            onClick={() =>
                              handleEdit(
                                product
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="danger-button"
                            onClick={() =>
                              handleDelete(
                                product.id
                              )
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;