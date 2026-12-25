
import { useCallback, useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  delivery_address: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  special_instructions: string | null;
  status: string;
  created_at: string;
};

const statuses = [
  "pending",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "cancelled",
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setOrders((data ?? []) as Order[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    setError("");

    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(`Could not update order: ${error.message}`);
    } else {
      setOrders((current) =>
        current.map((order) =>
          order.id === id ? { ...order, status } : order,
        ),
      );
    }

    setUpdating(null);
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    await navigate({ to: "/admin/login", replace: true });
  }

  const filteredOrders = orders.filter((order) =>
    [
      order.order_number,
      order.customer_name,
      order.phone,
      order.product_name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const totalSales = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total_amount), 0);

  const pendingOrders = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const formatMoney = (amount: number) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  return (
    <main className="min-h-screen bg-[#faf6f2] p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-[#9b5265] sm:text-4xl">
              RIVI CREATION
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Admin Dashboard · Order Management
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadOrders}
              disabled={loading}
              className="rounded-lg border border-[#e7d8d0] bg-white px-4 py-2 text-sm"
            >
              Refresh
            </button>

            <button
              onClick={logout}
              className="rounded-lg bg-[#c64f70] px-4 py-2 text-sm text-white"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="Total Orders" value={orders.length} />
          <StatCard title="Pending Orders" value={pendingOrders} />
          <StatCard title="Total Order Value" value={formatMoney(totalSales)} />
        </section>

        <section className="rounded-2xl border border-[#eaded5] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Customer Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and manage orders received by RIVI CREATION.
              </p>
            </div>

            <input
              type="search"
              placeholder="Search customer, phone or order..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-[#c64f70] sm:w-80"
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Loading orders...
            </p>
          ) : filteredOrders.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No orders found.
            </p>
          ) : (
            <div className="space-y-5">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-[#eee5df] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#9b5265]">
                        {order.order_number}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <strong className="text-lg text-gray-800">
                      {formatMoney(order.total_amount)}
                    </strong>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-gray-400">Customer</p>
                      <p className="font-medium">{order.customer_name}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Phone</p>
                      <a
                        href={`tel:${order.phone}`}
                        className="font-medium text-[#9b5265]"
                      >
                        {order.phone}
                      </a>
                    </div>

                    <div>
                      <p className="text-gray-400">Product</p>
                      <p className="font-medium">{order.product_name}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Quantity</p>
                      <p className="font-medium">{order.quantity}</p>
                    </div>

                    <div>
                      <p className="text-gray-400">Unit Price</p>
                      <p className="font-medium">
                        {formatMoney(order.unit_price)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Delivery Address</p>
                      <p className="font-medium">
                        {order.delivery_address}
                      </p>
                    </div>
                  </div>

                  







<a
  href={`https://wa.me/${order.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello ${order.customer_name}! Thank you for choosing RIVI CREATION.\n\nYour order ${order.order_number} for ${order.product_name} (Quantity: ${order.quantity}) is currently ${order.status.toUpperCase()}.\n\nOrder Amount: ₹${Number(order.total_amount).toLocaleString("en-IN")}\n\nWe appreciate your trust in us!`
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-4 inline-flex items-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
>
  Contact Customer on WhatsApp
</a>


                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <span className="text-sm font-medium text-gray-600">
                      Update Order Status
                    </span>

                    <select
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(event) =>
                        updateStatus(order.id, event.target.value)
                      }
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm capitalize"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {updating === order.id && (
                    <p className="mt-2 text-xs text-gray-500">
                      Updating status...
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          RIVI CREATION · Private Administration
        </p>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-[#eaded5] bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-3 text-3xl font-semibold text-[#9b5265]">
        {value}
      </p>
    </div>
  );
}
