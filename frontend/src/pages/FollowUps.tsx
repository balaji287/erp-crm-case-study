import { useEffect, useState, type FormEvent } from "react";
import api from "../services/api";

interface Customer {
  id: number;
  name: string;
  businessName: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface FollowUp {
  id: number;
  customerId: number;
  userId: number;
  note: string;
  createdAt: string;
  customer: Customer;
  user: User;
}

const FollowUps = () => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingFollowUp, setEditingFollowUp] =
    useState<FollowUp | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [note, setNote] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [followUpsResponse, customersResponse] =
        await Promise.all([
          api.get("/follow-ups"),
          api.get("/customers"),
        ]);

      setFollowUps(followUpsResponse.data.data);
      setCustomers(customersResponse.data.data);
      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to load follow-ups"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setCustomerId("");
    setNote("");
    setEditingFollowUp(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      if (editingFollowUp) {
        await api.put(
          `/follow-ups/${editingFollowUp.id}`,
          {
            note,
          }
        );
      } else {
        await api.post("/follow-ups", {
          customerId: Number(customerId),
          note,
        });
      }

      resetForm();
      setShowForm(false);
      setError("");

      await fetchData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to save follow-up"
      );
    }
  };

  const handleEdit = (followUp: FollowUp) => {
    setEditingFollowUp(followUp);
    setCustomerId(String(followUp.customerId));
    setNote(followUp.note);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this follow-up?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/follow-ups/${id}`);

      setError("");

      await fetchData();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to delete follow-up"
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
        Loading follow-ups...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-title-row">
        <div>
          <h1>Follow-ups</h1>
          <p>
            Track customer conversations and follow-up activities
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (showForm) {
              handleCancel();
            } else {
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Cancel" : "+ Add Follow-up"}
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
            {editingFollowUp
              ? "Edit Follow-up"
              : "Add Follow-up"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Customer *</label>

                <select
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(event.target.value)
                  }
                  disabled={!!editingFollowUp}
                  required
                >
                  <option value="">
                    Select customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                      {customer.businessName
                        ? ` - ${customer.businessName}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group form-full">
                <label>Note *</label>

                <textarea
                  value={note}
                  onChange={(event) =>
                    setNote(event.target.value)
                  }
                  rows={4}
                  placeholder="Enter follow-up notes..."
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="primary-button"
            >
              {editingFollowUp
                ? "Update Follow-up"
                : "Create Follow-up"}
            </button>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <h2>Follow-up History</h2>

          <span>
            {followUps.length} follow-ups
          </span>
        </div>

        {followUps.length === 0 ? (
          <div className="empty-state">
            No follow-ups found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Note</th>
                  <th>Created By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {followUps.map((followUp) => (
                  <tr key={followUp.id}>
                    <td>
                      <strong>
                        {followUp.customer.name}
                      </strong>

                      <small>
                        {followUp.customer.businessName}
                      </small>
                    </td>

                    <td>{followUp.note}</td>

                    <td>
                      {followUp.user.name}
                    </td>

                    <td>
                      {new Date(
                        followUp.createdAt
                      ).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() =>
                            handleEdit(followUp)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="danger-button"
                          onClick={() =>
                            handleDelete(followUp.id)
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

export default FollowUps;