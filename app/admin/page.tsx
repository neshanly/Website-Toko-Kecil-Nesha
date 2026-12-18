"use client";
import { useEffect, useMemo, useState } from "react";
import { FileDown, FileSpreadsheet, Lock, Upload } from "lucide-react";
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
  note?: string;
  warranty_image?: string;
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

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 720;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const money = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

const STATUS_OPTIONS = [
  "Sudah Lunas",
  "Menunggu Proses Admin",
  "Menunggu Konfirmasi",
  "Menunggu Pembayaran",
  "Sedang Diproses",
  "Revisi",
  "Selesai",
  "Dibatalkan",
];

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
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  function loadLocal(): Order[] {
    try {
      return JSON.parse(localStorage.getItem("nesha_order_history") || "[]") as Order[];
    } catch {
      return [];
    }
  }

  function saveLocal(list: Order[]) {
    try {
      localStorage.setItem("nesha_order_history", JSON.stringify(list));
    } catch {
      setMsg("Penyimpanan browser penuh. Hapus gambar lama jika perlu.");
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

  async function updateOrder(id: number, patch: Partial<Order>) {
    const updated = orders.map((o) => (o.id === id ? { ...o, ...patch } : o));
    setOrders(updated);
    if (!supabase) {
      saveLocal(updated);
      return;
    }
    const dbPatch: Record<string, unknown> = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.customer_name !== undefined) dbPatch.customer_name = patch.customer_name;
    if (patch.total_amount !== undefined) dbPatch.total_amount = patch.total_amount;
    if (Object.keys(dbPatch).length) {
      const { error } = await supabase.from("orders").update(dbPatch).eq("id", id);
      if (error) setMsg(error.message);
    }
  }

  async function handleWarrantyUpload(id: number, file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      await updateOrder(id, { warranty_image: dataUrl });
    } catch {
      setMsg("Gagal memproses gambar bukti garansi.");
    }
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
        return `<tr><td>${o.order_code}</td><td>${o.customer_name}</td><td>${kindText}</td><td>${itemList}</td><td>${Number(o.total_amount || 0)}</td><td>${new Date(o.created_at).toLocaleString("id-ID")}</td><td>${o.status}</td><td>${o.warranty_image ? "Ada Bukti" : "Belum Ada"}</td></tr>`;
      })
      .join("");
    const html = `\uFEFF<html><head><meta charset="UTF-8"></head><body><h3>Laporan Rekap Pesanan - toko kecil nesha (${periodLabel})</h3><table border="1"><thead><tr><th>Kode Order</th><th>Pelanggan</th><th>Jenis Layanan</th><th>Item &amp; Plan</th><th>Total Harga (Rp)</th><th>Tanggal</th><th>Status</th><th>Bukti Garansi</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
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
          Edit nama pelanggan, total harga, ubah status menjadi Sudah Lunas, dan unggah foto bukti garansi per pesanan.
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
            <small>Total nominal periode</small>
            <b>{money(filteredOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0))}</b>
          </div>
        </div>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Pelanggan</th>
                <th>Jenis</th>
                <th>Item &amp; Plan</th>
                <th>Total (Rp)</th>
                <th>Status</th>
                <th>Bukti Garansi</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => {
                const kind = getOrderKind(o);
                return (
                  <tr key={o.id}>
                    <td>
                      <b>{o.order_code}</b>
                      <small>{new Date(o.created_at).toLocaleString("id-ID")}</small>
                    </td>
                    <td>
                      <input
                        className="adminEditInput"
                        aria-label={`Nama pelanggan ${o.order_code}`}
                        value={o.customer_name}
                        onChange={(e) => updateOrder(o.id, { customer_name: e.target.value })}
                      />
                    </td>
                    <td>
                      <span className={`typeBadge ${kind === "application" ? "app" : kind === "task_service" ? "joki" : "mix"}`}>
                        {kind === "application" ? "Aplikasi Premium" : kind === "task_service" ? "Joki Tugas" : "App + Joki"}
                      </span>
                    </td>
                    <td>{(o.items || []).map((x) => `${x.name}${x.details?.paket ? ` (${x.details.paket})` : ""}`).join(", ")}</td>
                    <td>
                      <input
                        type="number"
                        className="adminEditInput num"
                        aria-label={`Total harga ${o.order_code}`}
                        value={o.total_amount}
                        onChange={(e) => updateOrder(o.id, { total_amount: Number(e.target.value || 0) })}
                      />
                    </td>
                    <td>
                      <select value={o.status} onChange={(e) => updateOrder(o.id, { status: e.target.value })}>
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="warrantyCell">
                        {o.warranty_image && (
                          <>
                            <img
                              src={o.warranty_image}
                              alt={`Bukti garansi ${o.order_code}`}
                              className="warrantyThumb"
                              onClick={() => setPreviewImg(o.warranty_image || null)}
                            />
                            <button
                              type="button"
                              className="removeImgBtn"
                              title="Hapus foto"
                              onClick={() => updateOrder(o.id, { warranty_image: undefined })}
                            >
                              ✕
                            </button>
                          </>
                        )}
                        <label className="uploadBtn">
                          <Upload size={12} /> {o.warranty_image ? "Ganti" : "Upload Foto"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleWarrantyUpload(o.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>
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
      {previewImg && (
        <div className="qrisOverlay" onClick={() => setPreviewImg(null)}>
          <div className="qrisModal" onClick={(e) => e.stopPropagation()}>
            <div className="qrisHead">
              <h3>Bukti Garansi ♡</h3>
              <button type="button" className="drawerClose" onClick={() => setPreviewImg(null)}>
                ✕
              </button>
            </div>
            <img src={previewImg} alt="Preview bukti garansi" style={{ width: "100%", borderRadius: 16 }} />
          </div>
        </div>
      )}
    </main>
  );
}
