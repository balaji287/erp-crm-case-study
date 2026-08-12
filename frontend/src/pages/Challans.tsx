import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";

interface Customer {
  id: number;
  name: string;
  businessName: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  currentStock: number;
  unitPrice: string;
}

interface ChallanItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  unitPrice: string;
  quantity: number;
}

interface Challan {
  id: number;
  challanNumber: string;
  customerId: number;
  status: "DRAFT" | "CONFIRMED";
  totalQuantity: number;
  createdAt: string;
  customer: Customer;
  items: ChallanItem[];
}

const Challans = () => {
  const [searchParams] = useSearchParams();

  const customerIdFromUrl =
    searchParams.get("customerId");

  const [challans, setChallans] =
    useState<Challan[]>([]);

  const [customers, setCustomers] =
    useState<Customer[]>([]);

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [challanNumber, setChallanNumber] =
    useState("");

  const [customerId, setCustomerId] =
    useState("");

  const [productId, setProductId] =
    useState("");

  const [quantity, setQuantity] =
    useState("1");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        challansResponse,
        customersResponse,
        productsResponse,
      ] = await Promise.all([
        api.get("/challans"),
        api.get("/customers"),
        api.get("/products"),
      ]);

      setChallans(
        challansResponse.data.data
      );

      setCustomers(
        customersResponse.data.data
      );

      setProducts(
        productsResponse.data.data
      );

      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to load challans"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (customerIdFromUrl) {
      setCustomerId(customerIdFromUrl);
      setShowForm(true);
    }
  }, [customerIdFromUrl]);

  const resetForm = () => {
    setChallanNumber("");
    setCustomerId("");
    setProductId("");
    setQuantity("1");
  };

  const handleSubmit = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    try {
      await api.post("/challans", {
        challanNumber,
        customerId: Number(customerId),
        items: [
          {
            productId: Number(productId),
            quantity: Number(quantity),
          },
        ],
      });

      resetForm();

      setShowForm(false);

      setError("");

      await fetchData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to create challan"
      );
    }
  };

  const handleConfirm = async (
    id: number
  ) => {
    const confirmed = window.confirm(
      "Confirm this challan? Stock will be reduced."
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.post(
        `/challans/${id}/confirm`
      );

      setError("");

      await fetchData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to confirm challan"
      );
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        Loading challans...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* PAGE HEADER */}

      <div className="page-title-row">
        <div>
          <h1>Challans</h1>

          <p>
            Manage delivery challans and
            dispatch stock
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (showForm) {
              resetForm();
            }

            setShowForm(!showForm);
          }}
        >
          {showForm
            ? "Cancel"
            : "+ Create Challan"}
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="page-error">
          {error}
        </div>
      )}

      {/* CREATE CHALLAN FORM */}

      {showForm && (
        <div className="form-card">
          <h2>Create Challan</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* CHALLAN NUMBER */}

              <div className="form-group">
                <label>
                  Challan Number *
                </label>

                <input
                  value={challanNumber}
                  onChange={(event) =>
                    setChallanNumber(
                      event.target.value
                    )
                  }
                  placeholder="CH-0002"
                  required
                />
              </div>

              {/* CUSTOMER */}

              <div className="form-group">
                <label>Customer *</label>

                <select
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select customer
                  </option>

                  {customers.map(
                    (customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.name}

                        {customer.businessName
                          ? ` - ${customer.businessName}`
                          : ""}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* PRODUCT */}

              <div className="form-group">
                <label>Product *</label>

                <select
                  value={productId}
                  onChange={(event) =>
                    setProductId(
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select product
                  </option>

                  {products.map(
                    (product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        {product.name} -{" "}
                        {product.sku} (
                        {
                          product.currentStock
                        }{" "}
                        in stock)
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* QUANTITY */}

              <div className="form-group">
                <label>Quantity *</label>

                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(
                      event.target.value
                    )
                  }
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="primary-button"
            >
              Create Challan
            </button>
          </form>
        </div>
      )}

      {/* CHALLAN TABLE */}

      <div className="table-card">
        <div className="table-header">
          <h2>Challan List</h2>

          <span>
            {challans.length} challans
          </span>
        </div>

        {challans.length === 0 ? (
          <div className="empty-state">
            No challans found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Challan</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total Qty</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {challans.map(
                  (challan) => (
                    <tr
                      key={challan.id}
                    >
                      {/* CHALLAN */}

                      <td>
                        <strong>
                          {
                            challan.challanNumber
                          }
                        </strong>
                      </td>

                      {/* CUSTOMER */}

                      <td>
                        {
                          challan.customer
                            .name
                        }
                      </td>

                      {/* ITEMS */}

                      <td>
                        {challan.items.map(
                          (item) => (
                            <div
                              key={item.id}
                            >
                              {
                                item.productName
                              }{" "}
                              ×{" "}
                              {
                                item.quantity
                              }
                            </div>
                          )
                        )}
                      </td>

                      {/* TOTAL */}

                      <td>
                        {
                          challan.totalQuantity
                        }
                      </td>

                      {/* STATUS */}

                      <td>
                        <span
                          className={
                            challan.status ===
                            "CONFIRMED"
                              ? "status-badge active"
                              : "status-badge inactive"
                          }
                        >
                          {
                            challan.status
                          }
                        </span>
                      </td>

                      {/* DATE */}

                      <td>
                        {new Date(
                          challan.createdAt
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      {/* ACTION */}

                      <td>
                        {challan.status ===
                        "DRAFT" ? (
                          <button
                            className="primary-button"
                            onClick={() =>
                              handleConfirm(
                                challan.id
                              )
                            }
                          >
                            Confirm
                          </button>
                        ) : (
                          <span>
                            Confirmed
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Challans;