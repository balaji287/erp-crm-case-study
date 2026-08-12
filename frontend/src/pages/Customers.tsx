import { useEffect, useState, type FormEvent } from "react";
import api from "../services/api";

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber: string;
  type: string;
  address: string;
  status: string;
  notes: string | null;
}

const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    businessName: "",
    gstNumber: "",
    type: "WHOLESALE",
    address: "",
    status: "ACTIVE",
    notes: "",
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/customers");

      setCustomers(response.data.data);
      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      if (editingCustomer) {
        await api.put(
          `/customers/${editingCustomer.id}`,
          form
        );
      } else {
        await api.post("/customers", form);
      }

      setForm({
        name: "",
        mobile: "",
        email: "",
        businessName: "",
        gstNumber: "",
        type: "WHOLESALE",
        address: "",
        status: "ACTIVE",
        notes: "",
      });

      setEditingCustomer(null);
      setShowForm(false);
      setError("");

      await fetchCustomers();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to save customer"
      );
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);

    setForm({
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email || "",
      businessName: customer.businessName || "",
      gstNumber: customer.gstNumber || "",
      type: customer.type,
      address: customer.address || "",
      status: customer.status,
      notes: customer.notes || "",
    });

    setShowForm(true);
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingCustomer(null);

    setForm({
      name: "",
      mobile: "",
      email: "",
      businessName: "",
      gstNumber: "",
      type: "WHOLESALE",
      address: "",
      status: "ACTIVE",
      notes: "",
    });

    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      await fetchCustomers();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete customer"
      );
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        Loading customers...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-title-row">
        <div>
          <h1>Customers</h1>
          <p>Manage your customers and business contacts</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (showForm) {
              handleCancelEdit();
            } else {
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Cancel" : "+ Add Customer"}
        </button>
      </div>

      {error && (
        <div className="page-error">
          {error}
        </div>
      )}

      {showForm && (
        <div className="form-card">
          <h2>
            {editingCustomer
              ? "Edit Customer"
              : "Add Customer"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mobile *</label>
                <input
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Business Name</label>
                <input
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>GST Number</label>
                <input
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Type</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="WHOLESALE">
                    Wholesale
                  </option>
                  <option value="RETAIL">
                    Retail
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="ACTIVE">
                    Active
                  </option>
                  <option value="INACTIVE">
                    Inactive
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group form-full">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            <button
              type="submit"
              className="primary-button"
            >
              {editingCustomer
                ? "Update Customer"
                : "Create Customer"}
            </button>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <h2>Customer List</h2>
          <span>{customers.length} customers</span>
        </div>

        {customers.length === 0 ? (
          <div className="empty-state">
            No customers found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Business</th>
                  <th>Mobile</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                      <small>{customer.email}</small>
                    </td>

                    <td>
                      {customer.businessName || "-"}
                    </td>

                    <td>{customer.mobile}</td>

                    <td>
                      <span className="badge">
                        {customer.type}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          customer.status === "ACTIVE"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() =>
                            handleEdit(customer)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="danger-button"
                          onClick={() =>
                            handleDelete(customer.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Customers;