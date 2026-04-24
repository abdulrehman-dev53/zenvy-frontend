export default function Orders() {
  const orders = [
    { id: "ZV-0041", status: "Delivered", total: "$50", date: "Feb 14, 2026", items: 3 },
    { id: "ZV-0038", status: "Processing", total: "$30", date: "Feb 28, 2026", items: 1 },
    { id: "ZV-0035", status: "Pending", total: "$20", date: "Mar 01, 2026", items: 2 },
    { id: "ZV-0029", status: "Cancelled", total: "$18", date: "Jan 22, 2026", items: 1 },
  ];

  const statusStyle = {
    Delivered:  { background: "rgba(34,197,94,0.15)",   color: "#4ade80", border: "1px solid rgba(34,197,94,0.3)" },
    Pending:    { background: "rgba(234,179,8,0.15)",   color: "#facc15", border: "1px solid rgba(234,179,8,0.3)" },
    Cancelled:  { background: "rgba(239,68,68,0.15)",   color: "#f87171", border: "1px solid rgba(239,68,68,0.3)" },
    Processing: { background: "rgba(99,102,241,0.15)",  color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" },
  };

  return (
    <>
    
      <div className="orders-page">
        <div className="page-title">Your Orders</div>
        <div className="page-sub">{orders.length} orders total</div>
        {orders.map((order, i) => (
          <div className="order-item" key={order.id} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="order-left">
              <div className="order-num">#{i + 1}</div>
              <div>
                <div className="order-id">{order.id}</div>
                <div className="order-date">{order.date} · {order.items} item{order.items !== 1 ? "s" : ""}</div>
              </div>
            </div>
            <div className="order-right">
              <div className="order-total">{order.total}</div>
              <div className="status-pill" style={statusStyle[order.status]}>{order.status}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
