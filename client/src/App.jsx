
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [orders, setOrders] = useState([]);
  const [supplierName, setSupplierName] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [promisedDate, setPromisedDate] = useState("");
  const [message, setMessage] = useState("");

  const API = "https://vendorpulse-lite.onrender.com/api/orders";
const totalOrders = orders.length;

const deliveredOrders = orders.filter(
  (order) => order.status === "Delivered"
).length;

const pendingOrders = orders.filter(
  (order) => order.status === "Pending"
).length;

const onTimeOrders = orders.filter(
  (order) =>
    order.status === "Delivered" &&
    order.actualDate &&
    new Date(order.actualDate) <= new Date(order.promisedDate)
).length;

const onTimeRate =
  deliveredOrders === 0
    ? 0
    : Math.round((onTimeOrders / deliveredOrders) * 100);
    const delayedSuppliers = {};

orders.forEach((order) => {
  if (
    order.status === "Delivered" &&
    order.actualDate &&
    new Date(order.actualDate) > new Date(order.promisedDate)
  ) {
    delayedSuppliers[order.supplierName] =
      (delayedSuppliers[order.supplierName] || 0) + 1;
  }
});

const recurringDelays = Object.entries(delayedSuppliers).filter(
  ([supplier, count]) => count >= 2
);
  async function loadOrders() {
    try {
      const response = await fetch(API);
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load orders");
      setOrders(result.data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function addOrder(event) {
    event.preventDefault();
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierName, orderNumber, promisedDate })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not add order");

      setSupplierName("");
      setOrderNumber("");
      setPromisedDate("");
      setMessage("Order added successfully!");
      loadOrders();
    } catch (error) {
      setMessage(error.message);
    }
  }
async function markDelivered(id) {
  try {
    const response = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Delivered",
        actualDate: new Date().toISOString()
      })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Update failed");

    setMessage("Order marked as Delivered!");
    loadOrders();
  } catch (error) {
    setMessage(error.message);
  }
}
  async function deleteOrder(id) {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not delete order");

      setMessage("Order deleted!");
      loadOrders();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="app">
      <h1>VendorPulse Lite</h1>
      <p>Supplier Delivery Tracking System</p>
<div className="dashboard">
  <div className="card">
    <h3>Total Orders</h3>
    <h2>{totalOrders}</h2>
  </div>

  <div className="card">
    <h3>Delivered Orders</h3>
    <h2>{deliveredOrders}</h2>
  </div>

  <div className="card">
    <h3>Pending Orders</h3>
    <h2>{pendingOrders}</h2>
  </div>

  <div className="card">
    <h3>On-Time Delivery</h3>
    <h2>{onTimeRate}%</h2>
  </div>
</div>
<h2>Recurring Supplier Delays</h2>

{recurringDelays.length === 0 ? (
  <p>No recurring supplier delays found.</p>
) : (
  recurringDelays.map(([supplier, count]) => (
    <div className="order" key={supplier}>
      <h3>{supplier}</h3>
      <p>Late deliveries: {count}</p>
      <p>Repeated delivery delays detected.</p>
    </div>
  ))
)}
      <h2>Add Purchase Order</h2>


      <form onSubmit={addOrder}>
        <input placeholder="Supplier Name" value={supplierName}
          onChange={(e) => setSupplierName(e.target.value)} required />

        <input placeholder="Order Number" value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)} required />

        <label>Promised Delivery Date</label>
        <input type="date" value={promisedDate}
          onChange={(e) => setPromisedDate(e.target.value)} required />

        <button type="submit">Add Order</button>
      </form>

      {message && <p>{message}</p>}

      <h2>All Purchase Orders</h2>
      {orders.length === 0 ? (
        <p>No orders yet. Add your first order!</p>
      ) : (
        orders.map((order) => (
          <div className="order" key={order._id}>
            <h3>{order.supplierName}</h3>
            <p>Order Number: {order.orderNumber}</p>
            <p>Promised Date: {new Date(order.promisedDate).toLocaleDateString()}</p>
            <p>Status: {order.status}</p>
            <button onClick={() => markDelivered(order._id)}>
  Mark Delivered
</button>

<button onClick={() => deleteOrder(order._id)}>
  Delete
</button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
