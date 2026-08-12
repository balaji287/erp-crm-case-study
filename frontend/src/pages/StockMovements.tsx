import { useEffect, useState } from "react";
import api from "../services/api";

interface StockMovement {
  id: number;
  productId: number;
  quantity: number;
  type: "IN" | "OUT";
  reason: string;
  createdById: number;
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
}

const StockMovements = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMovements = async () => {
    try {
      setLoading(true);

      const response = await api.get("/stock-movements");

      setMovements(response.data.data);
      setError("");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Failed to load stock movements"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovements();
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        Loading stock movements...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-title-row">
        <div>
          <h1>Stock Movements</h1>
          <p>
            Track inventory coming in and going out
          </p>
        </div>
      </div>

      {error && (
        <div className="page-error">
          {error}
        </div>
      )}

      <div className="table-card">
        <div className="table-header">
          <h2>Movement History</h2>
          <span>
            {movements.length} movements
          </span>
        </div>

        {movements.length === 0 ? (
          <div className="empty-state">
            No stock movements found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                  <th>Created By</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id}>
                    <td>
                      <strong>
                        {movement.product.name}
                      </strong>
                    </td>

                    <td>
                      {movement.product.sku}
                    </td>

                    <td>
                      <span
                        className={
                          movement.type === "IN"
                            ? "status-badge active"
                            : "status-badge inactive"
                        }
                      >
                        {movement.type}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {movement.type === "IN"
                          ? "+"
                          : "-"}
                        {movement.quantity}
                      </strong>
                    </td>

                    <td>{movement.reason}</td>

                    <td>
                      {movement.createdBy.name}
                    </td>

                    <td>
                      {new Date(
                        movement.createdAt
                      ).toLocaleString("en-IN")}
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

export default StockMovements;