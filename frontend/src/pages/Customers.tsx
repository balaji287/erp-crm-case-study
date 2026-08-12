import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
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

const emptyForm = {
  name: "",
  mobile: "",
  email: "",
  businessName: "",
  gstNumber: "",
  type: "WHOLESALE",
  address: "",
  status: "ACTIVE",
  notes: "",
};

const Customers = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState(emptyForm);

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

      setForm(emptyForm);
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
    setForm(emptyForm);
    setShowForm(false);
    setError("");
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
      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete customer"
      );
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase().trim();

    if (!searchText) {
      return true;
    }

    return (
      customer.name.toLowerCase().includes(searchText) ||
      customer.businessName
        .toLowerCase()
        .includes(searchText) ||
      customer.mobile.includes(searchText) ||
      customer.email.toLowerCase().includes(searchText) ||
      customer.gstNumber
        .toLowerCase()
        .includes(searchText) ||
      customer.type.toLowerCase().includes(searchText) ||
      customer.status.toLowerCase().includes(searchText)
    );
  });

  if (loading) {
    return (
      <div className="page-loading">
        Loading customers...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* PAGE HEADER */}
      <div className="page-title-row">
        <div>
          <h1>Customers</h1>
          <p>
            Manage your customers and business contacts
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (showForm) {
              handleCancelEdit();
            } else {
              setEditingCustomer(null);
              setForm(emptyForm);
              setShowForm(true);
              setError("");
            }
          }}
        >
          {showForm ? "Cancel" : "+ Add Customer"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="page-error">
          {error}
        </div>
      )}

      {/* CUSTOMER FORM */}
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
                  placeholder="Customer name"
                />
              </div>

              <div className="form-group">
                <label>Mobile *</label>

                <input
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  required
                  placeholder="Mobile number"
                />
              </div>

              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email address"
                />
              </div>

              <div className="form-group">
                <label>Business Name</label>

                <input
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  placeholder="Business name"
                />
              </div>

              <div className="form-group">
                <label>GST Number</label>

                <input
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={handleChange}
                  placeholder="GST number"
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
                  placeholder="Customer address"
                />
              </div>

              <div className="form-group form-full">
                <label>Notes</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Additional notes"
                />
              </div>
            </div>

            <div className="action-buttons">
              <button
                type="submit"
                className="primary-button"
              >
                {editingCustomer
                  ? "Update Customer"
                  : "Create Customer"}
              </button>

              {editingCustomer && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCancelEdit}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* CUSTOMER TABLE */}
      <div className="table-card">
        <div className="table-header">
          <div>
            <h2>Customer List</h2>

            <span>
              {filteredCustomers.length} customers
              {search && ` found`}
            </span>
          </div>

          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="empty-state">
            {search
              ? "No customers match your search."
              : "No customers found."}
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
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    {/* NAME */}
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/customers/${customer.id}`
                          )
                        }
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <strong>{customer.name}</strong>

                        {customer.email && (
                          <small
                            style={{
                              display: "block",
                            }}
                          >
                            {customer.email}
                          </small>
                        )}
                      </button>
                    </td>

                    {/* BUSINESS */}
                    <td>
                      {customer.businessName || "-"}
                    </td>

                    {/* MOBILE */}
                    <td>{customer.mobile}</td>

                    {/* TYPE */}
                    <td>
                      <span className="badge">
                        {customer.type}
                      </span>
                    </td>

                    {/* STATUS */}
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

                    {/* ACTIONS */}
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