"use client";
import { useEffect, useMemo, useState } from "react";
import { FileDown, FileSpreadsheet, Lock } from "lucide-react";
import { supabase } from "@/lib/supabase";

const ADMIN_USER = "neshanly";
const ADMIN_PASS = "kucingkecil";

type OrderItem = {
  id?: string;
  name: string;
  type?: "application" | "task_service";
  details?: Record<string, string>;
  price?: number | null;
};

type Order = {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  items: OrderItem[];
  total_amount: number;
  status: string;
  created_at: string;
};

function currentMonthValue() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function currentWeekValue() {
  const d = new Date();
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function getIsoWeekKey(isoDate: string) {
  const d = new Date(isoDate);
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function getOrderKind(o: Order): "application" | "task_service" | "mixed" {
  const items = o.items || [];
  const hasApp = items.some((x) => x.type === "application" || (!x.type && !x.name.toLowerCase().includes("joki")));
  const hasTask = items.some((x) => x.type === "task_service" || (!x.type && x.name.toLowerCase().includes("joki")));
  if (hasApp && hasTask) return "mixed";
  return hasTask ? "task_service" : "application";
}

const money = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function Admin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [msg, setMsg] = useState("");
  const [period, setPeriod] = useState<"all" | "weekly" | "monthly">("monthly");
  const [serviceFilter, setServiceFilter] = useState<"all" | "application" | "task_service">("all");
  const [selectedWeek, setSelectedWeek] = useState(currentWeekValue);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthValue);

  function loadLocal(): Order[] {
    try {
      return JSON.parse(localStorage.getItem("nesha_order_history") || "[]") as Order[];
    } catch {
      return [];
    }
  }

  async function load() {
    if (!supabase) {
      setOrders(loadLocal());
      return;
    }
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    else setOrders((data || []) as Order[]);
  }

  useEffect(() => {
    if (!supabase) {
      try {
        if (sessionStorage.getItem("nesha_admin_auth") === "1") {
          setLogged(true);
          setOrders(loadLocal());
        }
      } catch {
        // ignore
      }
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setLogged(true);
        load();
      }
    });
  }, []);

  async function login() {
    setMsg("");
    if (!supabase) {
      if (username.trim().toLowerCase() === ADMIN_USER && password === ADMIN_PASS) {
        try {
          sessionStorage.setItem("nesha_admin_auth", "1");
        } catch {
          // ignore
        }
        setLogged(true);
        setOrders(loadLocal());
      } else {
        setMsg("Username atau password admin salah.");
      }
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: username, password });
    if (error) setMsg(error.message);
    else {
      setLogged(true);
      load();
    }
  }

  async function update(id: number, status: string) {
    if (!supabase) {
      const updated = orders.map((o) => (o.id === id ? { ...o, status } : o));
      setOrders(updated);
      try {
        localStorage.setItem("nesha_order_history", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return;
    }
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) setMsg(error.message);
    else load();
  }

  async function logout() {
    try {
      sessionStorage.removeItem("nesha_admin_auth");
    } catch {
      // ignore
    }
    await supabase?.auth.signOut();
    setLogged(false);
    setPassword("");
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (period === "weekly" && getIsoWeekKey(o.created_at) !== selectedWeek) return false;
      if (period === "monthly") {
        const d = new Date(o.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (key !== selectedMonth) return false;
      }
      if (serviceFilter !== "all") {
        const kind = getOrderKind(o);
        if (kind !== serviceFilter && kind !== "mixed") return false;
      }
      return true;
    });
  }, [orders, period, serviceFilter, selectedWeek, selectedMonth]);

  const periodLabel =
    period === "all"
      ? "Semua Periode"
      : period === "weekly"
        ? `Rekap Mingguan (${selectedWeek})`
        : `Rekap Bulanan (${selectedMonth})`;

  const appCount = filteredOrders.filter((o) => getOrderKind(o) === "application" || getOrderKind(o) === "mixed").length;
  const taskCount = filteredOrders.filter((o) => getOrderKind(o) === "task_service" || getOrderKind(o) === "mixed").length;

  function exportExcel() {
    const rows = filteredOrders
      .map((o) => {
        const kind = getOrderKind(o);
        const kindText = kind === "application" ? "Aplikasi Premium" : kind === "task_service" ? "Joki Tugas" : "Campuran (App + Joki)";
        const itemList = (o.items || []).map((x) => `${x.name}${x.details?.paket ? ` (${x.details.paket})` : ""}`).join(", ");
        return `<tr><td>${o.order_code}</td><td>${kindText}</td><td>${itemList}</td><td>${Number(o.total_amount || 0)}</td><td>${new Date(o.created_at).toLocaleString("id-ID")}</td><td>${o.status}</td></tr>`;
      })
      .join("");
    const html = `\uFEFF<html><head><meta charset="UTF-8"></head><body><h3>Laporan Rekap Pesanan - toko kecil nesha (${periodLabel})</h3><table border="1"><thead><tr><th>Kode Order</th><th>Jenis Layanan</th><th>Item &amp; Plan</th><th>Total Harga (Rp)</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-toko-nesha-${period}-${period === "weekly" ? selectedWeek : period === "monthly" ? selectedMonth : "semua"}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!logged)
    return (
      <main className="adminWrap">
        <div className="adminLogin">
          <a className="brand" href="/">
            <img className="brandLogo" src="/images/nesha-logo.svg" alt="Logo toko kecil nesha" />
            toko kecil nesha ♡
          </a>
          <h1 style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18 }}>
            <Lock size={24} /> Admin Nesha
          </h1>
          <p>Area privasi terkunci. Masukkan username dan password admin.</p>
          <label>
            {supabase ? "Email / Username" : "Username"}
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="neshanly" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </label>
          <button className="checkoutBtn" onClick={login}>
            Buka Rekap Admin
          </button>
          {msg && <p style={{ color: "#B20710", fontWeight: 700, marginTop: 12 }}>{msg}</p>}
        </div>
      </main>
    );

  return (
    <main className="adminWrap">
      <header className="adminTop">
        <a className="brand" href="/">
          <img className="brandLogo" src="/images/nesha-logo.svg" alt="Logo toko kecil nesha" />
          toko kecil nesha ♡
        </a>
        <button onClick={logout}>🔒 Kunci &amp; Keluar</button>
      </header>
      <section className="adminPanel">
        <div className="printOnlyHeader">
          <h2>Laporan Rekap Pesanan — toko kecil nesha ♡</h2>
          <p>
            Periode: {periodLabel} · Filter: {serviceFilter === "all" ? "Semua Layanan" : serviceFilter === "application" ? "Aplikasi Premium" : "Joki Tugas"} · Dicetak pada {new Date().toLocaleString("id-ID")}
          </p>
        </div>
        <span className="eyebrow noPrint">PRIVATE ADMIN RECAP</span>
        <h1 className="noPrint">Histori Rekap Pesanan ♡</h1>
        <p className="noPrint">
          Otomatis tercatat setelah customer klik Pesan via WhatsApp. Terpisah antara Aplikasi Premium dan Joki Tugas.
        </p>

        <div className="recapControls">
          <div className="periodBtns">
            <button type="button" className={period === "all" ? "active" : ""} onClick={() => setPeriod("all")}>
              Semua
            </button>
            <button type="button" className={period === "weekly" ? "active" : ""} onClick={() => setPeriod("weekly")}>
              Perminggu
            </button>
            <button type="button" className={period === "monthly" ? "active" : ""} onClick={() => setPeriod("monthly")}>
              Perbulan
            </button>
            {period === "weekly" && (
              <input type="week" className="periodInput" aria-label="Pilih minggu" value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)} />
            )}
            {period === "monthly" && (
              <input type="month" className="periodInput" aria-label="Pilih bulan" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
            )}
            <select
              className="periodInput"
              aria-label="Filter jenis layanan"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value as "all" | "application" | "task_service")}
            >
              <option value="all">Semua Layanan</option>
              <option value="application">Aplikasi Premium</option>
              <option value="task_service">Joki Tugas</option>
            </select>
          </div>
          <div className="exportGroup">
            <button type="button" className="pdfBtn" onClick={() => window.print()}>
              <FileDown size={16} /> Convert ke PDF
            </button>
            <button type="button" className="excelBtn" onClick={exportExcel}>
              <FileSpreadsheet size={16} /> Export ke Excel
            </button>
          </div>
        </div>

        <div className="stats">
          <div>
            <small>Total pesanan ({periodLabel})</small>
            <b>{filteredOrders.length}</b>
          </div>
          <div>
            <small>Aplikasi Premium</small>
            <b>{appCount} order</b>
          </div>
          <div>
            <small>Joki Tugas</small>
            <b>{taskCount} order</b>
          </div>
          <div>
            <small>Total nominal tetap</small>
            <b>{money(filteredOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0))}</b>
          </div>
        </div>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Jenis</th>
                <th>Item &amp; Plan</th>
                <th>Total</th>
                <th>Tanggal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => {
                const kind = getOrderKind(o);
                return (
                  <tr key={o.id}>
                    <td>{o.order_code}</td>
                    <td>
                      <span className={`typeBadge ${kind === "application" ? "app" : kind === "task_service" ? "joki" : "mix"}`}>
                        {kind === "application" ? "Aplikasi Premium" : kind === "task_service" ? "Joki Tugas" : "App + Joki"}
                      </span>
                    </td>
                    <td>{(o.items || []).map((x) => `${x.name}${x.details?.paket ? ` (${x.details.paket})` : ""}`).join(", ")}</td>
                    <td>{money(Number(o.total_amount || 0))}</td>
                    <td>{new Date(o.created_at).toLocaleString("id-ID")}</td>
                    <td>
                      <select value={o.status} onChange={(e) => update(o.id, e.target.value)}>
                        {["Menunggu Konfirmasi", "Menunggu Pembayaran", "Sudah Dibayar", "Sedang Diproses", "Revisi", "Selesai", "Dibatalkan"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredOrders.length === 0 && <p className="empty">Belum ada pesanan pada periode ini.</p>}
        </div>
        {msg && <p>{msg}</p>}
      </section>
    </main>
  );
}
