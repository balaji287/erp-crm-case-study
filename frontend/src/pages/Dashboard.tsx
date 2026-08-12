import { useEffect, useState } from "react";
import api from "../services/api";

interface DashboardData {
  customers: {
    total: number;
    active: number;
  };
  products: {
    total: number;
    lowStock: number;
    totalStockQuantity: number;
  };
  challans: {
    total: number;
    draft: number;
    confirmed: number;
  };
  recentStockMovements: {
    id: number;
    productId: number;
    quantity: number;
    type: "IN" | "OUT";
    reason: string;
    createdAt: string;
    product: {
      id: number;
      name: string;
      sku: string;
    };
    createdBy: {
      id: number;
      name: string;
      role: string;
    };
  }[];
  recentFollowUps: {
    id: number;
    customerId: number;
    userId: number;
    note: string;
    createdAt: string;
    customer: {
      id: number;
      name: string;
    };
    user: {
      id: number;
      name: string;
    };
  }[];
}

const Dashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setData(response.data.data);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  if (!data) {
    return <div className="page-error">No dashboard data.</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your ERP CRM system</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Customers</span>
          <strong>{data.customers.total}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Customers</span>
          <strong>{data.customers.active}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Products</span>
          <strong>{data.products.total}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Low Stock</span>
          <strong>{data.products.lowStock}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Stock Quantity</span>
          <strong>{data.products.totalStockQuantity}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Challans</span>
          <strong>{data.challans.total}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Draft Challans</span>
          <strong>{data.challans.draft}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Confirmed Challans</span>
          <strong>{data.challans.confirmed}</strong>
        </div>
      </div>

      <div className="dashboard-columns">
        <section className="dashboard-section">
          <div className="section-header">
            <h2>Recent Stock Movements</h2>
          </div>

          {data.recentStockMovements.length === 0 ? (
            <p className="empty-state">
              No stock movements yet.
            </p>
          ) : (
            <div className="movement-list">
              {data.recentStockMovements.map((movement) => (
                <div
                  className="movement-item"
                  key={movement.id}
                >
                  <div>
                    <strong>
                      {movement.product.name}
                    </strong>
                    <span>{movement.product.sku}</span>
                  </div>

                  <div>
                    <span
                      className={`movement-type ${movement.type.toLowerCase()}`}
                    >
                      {movement.type}
                    </span>

                    <strong>
                      {movement.quantity}
                    </strong>
                  </div>

                  <p>{movement.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2>Recent Follow-ups</h2>
          </div>

          {data.recentFollowUps.length === 0 ? (
            <p className="empty-state">
              No follow-ups yet.
            </p>
          ) : (
            <div className="follow-up-list">
              {data.recentFollowUps.map((followUp) => (
                <div
                  className="follow-up-item"
                  key={followUp.id}
                >
                  <strong>
                    {followUp.customer.name}
                  </strong>

                  <p>{followUp.note}</p>

                  <small>
                    By {followUp.user.name}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;