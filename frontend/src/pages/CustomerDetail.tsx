import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

interface Challan {
  id: number;
  challanNumber: string;
  status: string;
  totalQuantity: number;
  createdAt: string;
}

interface FollowUp {
  id: number;
  note: string;
  createdAt: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] =
    useState<Customer | null>(null);

  const [challans, setChallans] =
    useState<Challan[]>([]);

  const [followUps, setFollowUps] =
    useState<FollowUp[]>([]);

  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [showFollowUpForm, setShowFollowUpForm] =
    useState(false);

  const [followUpNote, setFollowUpNote] =
    useState("");

  const [editingFollowUpId, setEditingFollowUpId] =
    useState<number | null>(null);

  const [followUpSaving, setFollowUpSaving] =
    useState(false);

  const [followUpError, setFollowUpError] =
    useState("");

  const fetchActivity = async () => {
    try {
      setActivityLoading(true);

      const [
        challansResponse,
        followUpsResponse,
      ] = await Promise.all([
        api.get("/challans"),
        api.get("/follow-ups"),
      ]);

      const allChallans =
        challansResponse.data.data || [];

      const allFollowUps =
        followUpsResponse.data.data || [];

      const customerId = Number(id);

      setChallans(
        allChallans.filter(
          (challan: any) =>
            Number(challan.customerId) === customerId
        )
      );

      setFollowUps(
        allFollowUps.filter(
          (followUp: any) =>
            Number(followUp.customerId) === customerId
        )
      );
    } catch (err) {
      console.error(
        "Failed to load customer activity:",
        err
      );
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/customers/${id}`
        );

        setCustomer(response.data.data);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            "Failed to load customer"
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCustomer();
      fetchActivity();
    }
  }, [id]);

  const resetFollowUpForm = () => {
    setShowFollowUpForm(false);
    setFollowUpNote("");
    setEditingFollowUpId(null);
    setFollowUpError("");
  };

  const handleAddFollowUp = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    if (!followUpNote.trim()) {
      setFollowUpError(
        "Please enter a follow-up note."
      );
      return;
    }

    try {
      setFollowUpSaving(true);
      setFollowUpError("");

      if (editingFollowUpId) {
        await api.put(
          `/follow-ups/${editingFollowUpId}`,
          {
            note: followUpNote.trim(),
          }
        );
      } else {
        await api.post("/follow-ups", {
          customerId: Number(id),
          note: followUpNote.trim(),
        });
      }

      resetFollowUpForm();

      await fetchActivity();
    } catch (err: any) {
      setFollowUpError(
        err?.response?.data?.message ||
          "Failed to save follow-up"
      );
    } finally {
      setFollowUpSaving(false);
    }
  };

  const handleEditFollowUp = (
    followUp: FollowUp
  ) => {
    setEditingFollowUpId(followUp.id);
    setFollowUpNote(followUp.note);
    setShowFollowUpForm(true);
    setFollowUpError("");
  };

  const handleDeleteFollowUp = async (
    followUpId: number
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this follow-up?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setFollowUpError("");

      await api.delete(
        `/follow-ups/${followUpId}`
      );

      await fetchActivity();
    } catch (err: any) {
      setFollowUpError(
        err?.response?.data?.message ||
          "Failed to delete follow-up"
      );
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        Loading customer...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="page-error">
          {error}
        </div>

        <button
          className="secondary-button"
          onClick={() => navigate("/customers")}
        >
          ← Back to Customers
        </button>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="dashboard-page">
        <div className="empty-state">
          Customer not found.
        </div>

        <button
          className="secondary-button"
          onClick={() => navigate("/customers")}
        >
          ← Back to Customers
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* HEADER */}
      <div className="page-title-row">
        <div>
          <button
            className="secondary-button"
            onClick={() => navigate("/customers")}
          >
            ← Back to Customers
          </button>

          <h1 style={{ marginTop: "16px" }}>
            {customer.name}
          </h1>

          <p>
            Customer details and business information
          </p>
        </div>

        <button
          className="edit-button"
          onClick={() =>
            navigate("/customers")
          }
        >
          Edit Customer
        </button>
      </div>

      {/* CUSTOMER INFORMATION */}
      <div className="form-card">
        <h2>Customer Information</h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Name</label>
            <div>{customer.name || "-"}</div>
          </div>

          <div className="form-group">
            <label>Mobile</label>
            <div>{customer.mobile || "-"}</div>
          </div>

          <div className="form-group">
            <label>Email</label>
            <div>{customer.email || "-"}</div>
          </div>

          <div className="form-group">
            <label>Business Name</label>
            <div>
              {customer.businessName || "-"}
            </div>
          </div>

          <div className="form-group">
            <label>GST Number</label>
            <div>
              {customer.gstNumber || "-"}
            </div>
          </div>

          <div className="form-group">
            <label>Customer Type</label>
            <div>
              <span className="badge">
                {customer.type}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Status</label>
            <div>
              <span
                className={`status-badge ${
                  customer.status === "ACTIVE"
                    ? "active"
                    : "inactive"
                }`}
              >
                {customer.status}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <div>
              {customer.address || "-"}
            </div>
          </div>

          <div className="form-group form-full">
            <label>Notes</label>
            <div>
              {customer.notes || "-"}
            </div>
          </div>
        </div>
      </div>

      {/* CHALLANS */}
      <div className="table-card">
        <div className="table-header">
          <div>
            <h2>Challans</h2>

            <span>
              {challans.length} challan
              {challans.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="action-buttons">
  <button
    className="primary-button"
    onClick={() =>
      navigate(`/challans?customerId=${customer.id}`)
    }
  >
    + Create Challan
  </button>

  <button
    className="secondary-button"
    onClick={() => navigate("/challans")}
  >
    View All Challans
  </button>
</div>
        </div>

        {activityLoading ? (
          <div className="empty-state">
            Loading challans...
          </div>
        ) : challans.length === 0 ? (
          <div className="empty-state">
            No challans found for this customer.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Challan Number</th>
                  <th>Status</th>
                  <th>Total Quantity</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {challans.map((challan) => (
                  <tr key={challan.id}>
                    <td>
                      <strong>
                        {challan.challanNumber}
                      </strong>
                    </td>

                    <td>
                      <span className="badge">
                        {challan.status}
                      </span>
                    </td>

                    <td>
                      {challan.totalQuantity}
                    </td>

                    <td>
                      {new Date(
                        challan.createdAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FOLLOW UPS */}
      <div className="table-card">
        <div className="table-header">
          <div>
            <h2>Follow-Ups</h2>

            <span>
              {followUps.length} follow-up
              {followUps.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="action-buttons">
            <button
              className="primary-button"
              onClick={() => {
                if (showFollowUpForm) {
                  resetFollowUpForm();
                } else {
                  setShowFollowUpForm(true);
                  setFollowUpError("");
                  setFollowUpNote("");
                  setEditingFollowUpId(null);
                }
              }}
            >
              {showFollowUpForm
                ? "Cancel"
                : "+ Add Follow-Up"}
            </button>

            <button
              className="secondary-button"
              onClick={() =>
                navigate("/follow-ups")
              }
            >
              View All
            </button>
          </div>
        </div>

        {/* FORM */}
        {showFollowUpForm && (
          <div className="form-card">
            <h2>
              {editingFollowUpId
                ? "Edit Follow-Up"
                : "Add Follow-Up"}
            </h2>

            {followUpError && (
              <div className="page-error">
                {followUpError}
              </div>
            )}

            <form onSubmit={handleAddFollowUp}>
              <div className="form-group form-full">
                <label>Follow-Up Note *</label>

                <textarea
                  value={followUpNote}
                  onChange={(event) =>
                    setFollowUpNote(
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Enter follow-up details..."
                  required
                />
              </div>

              <div className="action-buttons">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={followUpSaving}
                >
                  {followUpSaving
                    ? "Saving..."
                    : editingFollowUpId
                    ? "Update Follow-Up"
                    : "Save Follow-Up"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetFollowUpForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ERROR */}
        {followUpError && !showFollowUpForm && (
          <div className="page-error">
            {followUpError}
          </div>
        )}

        {/* LIST */}
        {activityLoading ? (
          <div className="empty-state">
            Loading follow-ups...
          </div>
        ) : followUps.length === 0 ? (
          <div className="empty-state">
            No follow-ups found for this customer.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Created By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {followUps.map((followUp) => (
                  <tr key={followUp.id}>
                    <td>{followUp.note}</td>

                    <td>
                      {followUp.user?.name || "-"}
                    </td>

                    <td>
                      {new Date(
                        followUp.createdAt
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() =>
                            handleEditFollowUp(
                              followUp
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="danger-button"
                          onClick={() =>
                            handleDeleteFollowUp(
                              followUp.id
                            )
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

export default CustomerDetail;