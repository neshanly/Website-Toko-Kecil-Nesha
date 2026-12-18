"use client";
import { useMemo, useState } from "react";
import { ShoppingBag, MessageCircle, Search, Sparkles, ArrowRight, Trash2, Heart, Menu, Lock, X } from "lucide-react";
import { catalog, Item, SelectedVariant } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";

type CartLine = {
  item: Item;
  details: Record<string, string>;
  selectedVariant?: SelectedVariant;
};

const money = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function defaultVariant(item: Item): SelectedVariant | undefined {
  const firstGroup = item.variants?.[0];
  const firstOpt = firstGroup?.options[0];
  if (!firstGroup || !firstOpt) return undefined;
  return { group: firstGroup.group, label: firstOpt.label, price: firstOpt.price };
}

function ItemLogo({ item }: { item: Item }) {
  if (item.logoUrl) {
    return (
      <div className="logoBadge">
        <img src={item.logoUrl} alt={`Logo ${item.name}`} />
      </div>
    );
  }

  switch (item.id) {
    case "netflix":
      return (
        <div className="logoBadge" aria-label="Netflix logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#18181D" />
            <path d="M21 15h7.2v34H21V15Z" fill="#B20710" />
            <path d="M35.8 15H43v34h-7.2V15Z" fill="#B20710" />
            <path d="M21 15h7.2l14.8 34h-7.2L21 15Z" fill="#E50914" />
          </svg>
        </div>
      );
    case "prime":
      return (
        <div className="logoBadge" aria-label="Prime Video logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="primeGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#26C6FF" />
                <stop offset="1" stopColor="#0078C8" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#primeGrad)" />
            <path d="M26 19.5c0-1.3 1.4-2.1 2.5-1.4l15 9.5c1 .6 1 2.2 0 2.8l-15 9.5c-1.1.7-2.5-.1-2.5-1.4v-19Z" fill="#FFFFFF" />
            <path d="M18 45.5c8.5 5 19.5 5 28 0" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M43 43.2l4.5 1.8-1.5 4.4" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "disney":
      return (
        <div className="logoBadge" aria-label="Disney+ logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="disneyGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#091C5A" />
                <stop offset="1" stopColor="#1452D8" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#disneyGrad)" />
            <path d="M14 35c5-10 22-16 35-8" stroke="#6CE5FF" strokeWidth="2.8" strokeLinecap="round" />
            <text x="16" y="42" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="sans-serif">D+</text>
          </svg>
        </div>
      );
    case "hbo":
      return (
        <div className="logoBadge" aria-label="HBO logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#171520" />
            <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">HBO</text>
            <circle cx="44.2" cy="31.5" r="2.2" fill="#C8B4ED" />
          </svg>
        </div>
      );
    case "iqiyi":
      return (
        <div className="logoBadge" aria-label="iQIYI logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#00BE06" />
            <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
            <path d="M28 24.5l12 7.5-12 7.5v-15Z" fill="#00BE06" />
          </svg>
        </div>
      );
    case "viu":
      return (
        <div className="logoBadge" aria-label="Viu logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="viuGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFD233" />
                <stop offset="1" stopColor="#FF9F1C" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#viuGrad)" />
            <text x="32" y="39" textAnchor="middle" fill="#1F1815" fontSize="22" fontWeight="900" fontFamily="sans-serif">viu</text>
          </svg>
        </div>
      );
    case "wetv":
      return (
        <div className="logoBadge" aria-label="WeTV logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#1B254B" />
            <path d="M22 20c0-2 2.2-3.2 4-2.2l19 11c1.7 1 1.7 3.4 0 4.4l-19 11c-1.8 1-4-.2-4-2.2V20Z" fill="#FF7A1A" />
            <path d="M26 24.5l13 7.5-13 7.5v-15Z" fill="#38BDF8" />
          </svg>
        </div>
      );
    case "vidio":
      return (
        <div className="logoBadge" aria-label="Vidio logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FD1C49" />
            <path d="M18 20l14 25L46 20h-7.5L32 33 25.5 20H18Z" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case "loklok":
      return (
        <div className="logoBadge" aria-label="Loklok logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="lokGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF5252" />
                <stop offset="1" stopColor="#FF8E3C" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#lokGrad)" />
            <rect x="16" y="21" width="13" height="22" rx="6.5" fill="#FFFFFF" />
            <rect x="35" y="21" width="13" height="22" rx="6.5" fill="#FFFFFF" />
            <circle cx="22.5" cy="34" r="3.5" fill="#1F1815" />
            <circle cx="41.5" cy="34" r="3.5" fill="#1F1815" />
          </svg>
        </div>
      );
    case "bstation":
      return (
        <div className="logoBadge" aria-label="Bstation logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#00A1D6" />
            <path d="M23 15l5 5M41 15l-5 5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <rect x="15" y="21" width="34" height="25" rx="6" fill="#FFFFFF" />
            <path d="M24 31v5M40 31v5" stroke="#00A1D6" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M28 39c2 2 6 2 8 0" stroke="#FB7299" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "spotify":
      return (
        <div className="logoBadge" aria-label="Spotify logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#1ED760" />
            <path d="M18 25.5c9.6-2.8 20.6-2.2 29 2.2" stroke="#121212" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M20.5 34c7.8-2.2 16.6-1.7 23.5 2" stroke="#121212" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M22.8 42c6-1.6 12.6-1.2 18 1.6" stroke="#121212" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "apple_music":
      return (
        <div className="logoBadge" aria-label="Apple Music logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="amGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FB5C74" />
                <stop offset="1" stopColor="#FA233B" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#amGrad)" />
            <path d="M26 42V22l18-4v20" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="22" cy="43" r="5" fill="#FFFFFF" />
            <circle cx="40" cy="39" r="5" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case "capcut":
      return (
        <div className="logoBadge" aria-label="CapCut logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#141418" />
            <path d="M17 22l15 10-15 10V22Z" stroke="#FFFFFF" strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M47 22L32 32l15 10" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 19h22a4 4 0 0 1 4 4v2M21 45h22a4 4 0 0 0 4-4v-2" stroke="#A9CFF5" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "canva":
      return (
        <div className="logoBadge" aria-label="Canva logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="canvaGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00C4CC" />
                <stop offset="0.55" stopColor="#5E60CE" />
                <stop offset="1" stopColor="#7D2AE8" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#canvaGrad)" />
            <path d="M42.5 24.5c-2.3-3.2-6.2-4.7-10.3-4.2-7.8.9-13.2 8.4-12.1 16.3.9 6.6 6.2 10.7 12.2 10.2 4.6-.4 8.2-2.7 10.4-6.4" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "camscanner":
      return (
        <div className="logoBadge" aria-label="CamScanner logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="csGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#134E6F" />
                <stop offset="1" stopColor="#19B596" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#csGrad)" />
            <path d="M16 23v-5h5M48 23v-5h-5M16 41v5h5M48 41v5h-5" stroke="#FFE49B" strokeWidth="3" strokeLinecap="round" />
            <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="sans-serif">CS</text>
          </svg>
        </div>
      );
    case "alight_motion":
      return (
        <div className="logoBadge" aria-label="Alight Motion logo">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#0E1C26" />
            <circle cx="32" cy="32" r="16" stroke="#00E5A3" strokeWidth="4" />
            <circle cx="32" cy="32" r="9" stroke="#38BDF8" strokeWidth="3.5" />
            <circle cx="32" cy="32" r="3.5" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case "picsart":
      return (
        <div className="logoBadge" aria-label="PicsArt logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="paGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF2B85" />
                <stop offset="1" stopColor="#7A28FF" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#paGrad)" />
            <circle cx="33" cy="28" r="11" stroke="#FFFFFF" strokeWidth="5.5" />
            <path d="M22 28v19" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "ibispaint":
      return (
        <div className="logoBadge" aria-label="ibis Paint X logo">
          <svg viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="ibGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2196F3" />
                <stop offset="1" stopColor="#3F51B5" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#ibGrad)" />
            <path d="M21 43l5-15 16-12 4 4-12 16-13 7Z" fill="#FFFFFF" />
            <path d="M40 36l8 8M48 36l-8 8" stroke="#FFE49B" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "video":
      return (
        <div className="logoBadge" aria-label="Edit Video icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <rect x="13" y="18" width="38" height="28" rx="7" fill="#A9CFF5" stroke="#4A332A" strokeWidth="2.5" />
            <path d="M28 26.5l10 5.5-10 5.5v-11Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "poster":
      return (
        <div className="logoBadge" aria-label="Poster icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <rect x="17" y="12" width="30" height="40" rx="6" fill="#F5B8D0" stroke="#4A332A" strokeWidth="2.5" />
            <circle cx="27" cy="24" r="4.5" fill="#FFE49B" stroke="#4A332A" strokeWidth="2" />
            <path d="M22 40l8-8 6 5 5-4 4 7H22Z" fill="#FFF9FC" stroke="#4A332A" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "ppt":
      return (
        <div className="logoBadge" aria-label="PPT icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <rect x="13" y="15" width="38" height="28" rx="6" fill="#C8B4ED" stroke="#4A332A" strokeWidth="2.5" />
            <path d="M23 35v-7M32 35V23M41 35v-10" stroke="#FFE49B" strokeWidth="4" strokeLinecap="round" />
            <path d="M24 49l8-6 8 6" stroke="#4A332A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "infografis":
      return (
        <div className="logoBadge" aria-label="Infografis icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <circle cx="30" cy="34" r="14" fill="#A9CFF5" stroke="#4A332A" strokeWidth="2.5" />
            <path d="M30 20v14h14A14 14 0 0 0 30 20Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "leaflet":
      return (
        <div className="logoBadge" aria-label="Leaflet icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <path d="M13 18l13-3v31l-13 3V18Z" fill="#F5B8D0" stroke="#4A332A" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M26 15l12 3v31l-12-3V15Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M38 18l13-3v31l-13 3V18Z" fill="#A9CFF5" stroke="#4A332A" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case "formatting":
      return (
        <div className="logoBadge" aria-label="Formatting icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <rect x="17" y="13" width="30" height="38" rx="6" fill="#C8B4ED" stroke="#4A332A" strokeWidth="2.5" />
            <path d="M24 23h16M24 30h16M24 37h10" stroke="#FFF9FC" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "handwriting":
      return (
        <div className="logoBadge" aria-label="Tulis Tangan icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <rect x="15" y="15" width="28" height="34" rx="6" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.4" />
            <path d="M35 42l12-16 4 3-12 16-5 1 1-4Z" fill="#F5B8D0" stroke="#4A332A" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="logoBadge" aria-label="Custom Joki icon">
          <svg viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="16" fill="#FFF9FC" />
            <path d="M32 14l4.5 11.5L48 30l-11.5 4.5L32 46l-4.5-11.5L16 30l11.5-4.5L32 14Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="47" cy="17" r="3.5" fill="#F5B8D0" stroke="#4A332A" strokeWidth="2" />
          </svg>
        </div>
      );
  }
}

export default function Home() {
  const [view, setView] = useState<"home" | "katalog" | "keranjang">("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [section, setSection] = useState<"all" | "application" | "task_service">("all");
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selected, setSelected] = useState<Record<string, SelectedVariant>>({});
  const [detail] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [qrisOpen, setQrisOpen] = useState(false);
  const [qrisPaid, setQrisPaid] = useState(false);
  const [qrisImgError, setQrisImgError] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState("");

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(catalog.filter((x) => section === "all" || x.type === section).map((x) => x.category)))],
    [section]
  );

  const visible = catalog.filter(
    (x) =>
      (section === "all" || x.type === section) &&
      (category === "Semua" || x.category === category) &&
      (x.name + " " + x.description).toLowerCase().includes(query.toLowerCase())
  );

  const getChosenVariant = (item: Item) => selected[item.id] ?? defaultVariant(item);

  const add = (item: Item) => {
    const chosen = getChosenVariant(item);
    setCart((c) => [...c, { item, details: {}, selectedVariant: chosen }]);
    setNotice(chosen ? `${item.name} (${chosen.group} · ${chosen.label}) ditambahkan ke keranjang.` : `${item.name} ditambahkan ke keranjang.`);
    setTimeout(() => setNotice(""), 2500);
  };

  const remove = (i: number) => setCart((c) => c.filter((_, idx) => idx !== i));

  const total = cart.reduce((s, l) => s + (l.selectedVariant?.price ?? l.item.price ?? 0), 0);

  function openQrisModal() {
    if (!cart.length) {
      setNotice("Keranjang masih kosong.");
      setTimeout(() => setNotice(""), 2500);
      return;
    }
    setQrisPaid(false);
    setQrisOpen(true);
  }

  async function confirmPayment() {
    const orderId = "NESHA-" + Date.now().toString().slice(-8);
    setLastOrderCode(orderId);
    setQrisPaid(true);

    const lines = cart
      .map((l, i) => {
        const linePrice = l.selectedVariant?.price ?? l.item.price;
        const paketText = l.selectedVariant ? `${l.selectedVariant.group} · ${l.selectedVariant.label}` : null;
        const extraDetail = Object.entries(detail)
          .filter(([k]) => k.startsWith(l.item.id + "_"))
          .map(([, v]) => v)
          .join("; ");
        return `${i + 1}. ${l.item.name} (${paketText || l.item.category}${extraDetail ? ` · ${extraDetail}` : ""}) — ${
          linePrice === null ? `${l.item.priceLabel} (konfirmasi admin)` : money(linePrice)
        }`;
      })
      .join("\n");

    const payload = {
      order_code: orderId,
      customer_name: "Customer QRIS",
      customer_phone: "-",
      items: cart.map((l) => ({
        id: l.item.id,
        name: l.item.name,
        type: l.item.type,
        category: l.item.category,
        details: {
          ...(l.selectedVariant ? { paket: `${l.selectedVariant.group} · ${l.selectedVariant.label}` } : {}),
          ...Object.fromEntries(
            Object.entries(detail)
              .filter(([k]) => k.startsWith(l.item.id + "_"))
              .map(([k, v]) => [k.split("_").slice(1).join("_"), v])
          ),
        },
        price: l.selectedVariant?.price ?? l.item.price,
      })),
      total_amount: total,
      status: "Menunggu Proses Admin",
    };

    try {
      const existing = JSON.parse(localStorage.getItem("nesha_order_history") || "[]");
      existing.unshift({ id: Date.now(), ...payload, created_at: new Date().toISOString() });
      localStorage.setItem("nesha_order_history", JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }

    if (supabase) {
      await supabase.from("orders").insert(payload);
    }

    const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
    const msg = `Halo, admin nesha! ♡\nSaya sudah melakukan pembayaran via QRIS.\n\nNo. Order: ${orderId}\nPemesanan:\n${lines}\n\nTotal Pembayaran: ${money(total)}${
      cart.some((l) => (l.selectedVariant?.price ?? l.item.price) === null)
        ? "\n*Catatan: terdapat layanan yang menunggu penawaran admin.*"
        : ""
    }\n\nMohon diproses ya kak, terima kasih!`;

    setTimeout(async () => {
      if (wa) {
        window.open(`https://wa.me/${wa.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank");
        setNotice(`Pembayaran ${orderId} berhasil & dialihkan ke WhatsApp ♡`);
      } else {
        try {
          await navigator.clipboard.writeText(msg);
          setNotice(`Pembayaran ${orderId} berhasil & pesan disalin! Tinggal paste di WhatsApp ♡`);
        } catch {
          setNotice(`Pembayaran ${orderId} berhasil! Membuka WhatsApp ♡`);
        }
        window.open("http://tiny.cc/contactnesha", "_blank");
      }
      setTimeout(() => setNotice(""), 3800);
    }, 1100);
  }

  return (
    <main>
      <header className="nav">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setView("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <img className="brandLogo" src="/images/nesha-logo.svg" alt="Logo toko kecil nesha" />
          toko kecil nesha <span>♡</span>
        </a>
        <nav>
          <a
            href="#layanan"
            className={view === "home" ? "activeNav" : ""}
            onClick={(e) => {
              e.preventDefault();
              setView("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Layanan
          </a>
          <a
            href="#katalog"
            className={view === "katalog" ? "activeNav" : ""}
            onClick={(e) => {
              e.preventDefault();
              setView("katalog");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Katalog
          </a>
          <a
            href="#cara-order"
            onClick={(e) => {
              e.preventDefault();
              setView("home");
              setTimeout(() => document.getElementById("cara-order")?.scrollIntoView({ behavior: "smooth" }), 50);
            }}
          >
            Cara Order
          </a>
          <a href="#kontak">Kontak</a>
        </nav>
        <div className="navActions">
          <button type="button" className="cartLink" onClick={() => { setView("keranjang"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <ShoppingBag size={18} /> Keranjang <b>{cart.length}</b>
          </button>
          <button type="button" className="menuBtn" aria-label="Menu fitur website" onClick={() => setMenuOpen(true)}>
            <Menu size={20} />
          </button>
        </div>
      </header>
      <div className="mobileTabs">
        <button type="button" className={view === "home" ? "active" : ""} onClick={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          Layanan
        </button>
        <button type="button" className={view === "katalog" ? "active" : ""} onClick={() => { setView("katalog"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          Katalog
        </button>
        <button type="button" className={view === "keranjang" ? "active" : ""} onClick={() => { setView("keranjang"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          Keranjang ({cart.length})
        </button>
      </div>
      {menuOpen && (
        <div className="drawerOverlay" onClick={() => setMenuOpen(false)}>
          <div className="featureDrawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawerHead">
              <div className="drawerBrand">
                <img src="/images/nesha-logo.svg" alt="Logo toko kecil nesha" />
                <div>
                  <b>Menu Nesha ♡</b>
                  <small>pilih fitur yang kamu butuhkan</small>
                </div>
              </div>
              <button type="button" className="drawerClose" aria-label="Tutup menu" onClick={() => setMenuOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <button type="button" className="drawerItem" onClick={() => { setView("home"); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <span className="drawerIcon pink" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4A332A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" fill="#FFF9FC" />
                </svg>
              </span>
              <div className="drawerText">
                <strong>Layanan &amp; Perkenalan</strong>
                <span>Beranda &amp; profil toko kecil nesha</span>
              </div>
              <span className="drawerArrow">→</span>
            </button>
            <button type="button" className="drawerItem" onClick={() => { setView("katalog"); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <span className="drawerIcon lav" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4A332A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 8h12l-1 12H7L6 8Z" fill="#FFF9FC" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
              </span>
              <div className="drawerText">
                <strong>Katalog Harga</strong>
                <span>Aplikasi premium &amp; joki tugas</span>
              </div>
              <span className="drawerArrow">→</span>
            </button>
            <button type="button" className="drawerItem" onClick={() => { setView("keranjang"); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <span className="drawerIcon yellow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4A332A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="19" r="1.5" fill="#4A332A" />
                  <circle cx="17" cy="19" r="1.5" fill="#4A332A" />
                  <path d="M3 5h2l2.2 9.5h10.3L20 8H7" />
                </svg>
              </span>
              <div className="drawerText">
                <strong>Keranjang Belanja ({cart.length})</strong>
                <span>Cek pilihan &amp; pesan via WhatsApp</span>
              </div>
              <span className="drawerArrow">→</span>
            </button>
            <button type="button" className="drawerItem" onClick={() => { setView("home"); setMenuOpen(false); setTimeout(() => document.getElementById("cara-order")?.scrollIntoView({ behavior: "smooth" }), 50); }}>
              <span className="drawerIcon blue" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4A332A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="4" width="14" height="16" rx="3" fill="#FFF9FC" />
                  <path d="M9 9h6M9 13h6M9 17h4" />
                </svg>
              </span>
              <div className="drawerText">
                <strong>Cara Order &amp; Pembayaran</strong>
                <span>E-Wallet, SeaBank, BCA &amp; garansi</span>
              </div>
              <span className="drawerArrow">→</span>
            </button>
            <a className="drawerItem" href="#kontak" onClick={() => setMenuOpen(false)}>
              <span className="drawerIcon pink" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4A332A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 11.5c0-4 3.6-7 8-7s8 3 8 7-3.6 7-8 7c-1.3 0-2.6-.3-3.7-.8L4 19l1.2-3.2C4.4 14.6 4 13.1 4 11.5Z" fill="#FFF9FC" />
                  <path d="M12 14.2s-2.8-1.8-2.8-3.5c0-.9.7-1.6 1.6-1.6.5 0 1 .2 1.2.7.2-.5.7-.7 1.2-.7.9 0 1.6.7 1.6 1.6 0 1.7-2.8 3.5-2.8 3.5Z" fill="#F5B8D0" stroke="none" />
                </svg>
              </span>
              <div className="drawerText">
                <strong>Kontak &amp; Sosial Media</strong>
                <span>X @dewleit, Padlet &amp; WhatsApp</span>
              </div>
              <span className="drawerArrow">→</span>
            </a>
            <div className="drawerDivider" />
            <a className="drawerItem adminLock" href="/admin" onClick={() => setMenuOpen(false)}>
              <span className="drawerIcon yellow" aria-hidden="true">
                <Lock size={19} strokeWidth={2.4} color="#4A332A" />
              </span>
              <div className="drawerText">
                <strong>Admin Nesha</strong>
                <span>Privasi terkunci · Rekap &amp; Export</span>
              </div>
              <span className="drawerArrow">
                <Lock size={13} strokeWidth={2.5} />
              </span>
            </a>
          </div>
        </div>
      )}
      {view === "home" && (
        <>
          <section className="hero">
            <div className="heroText">
              <span className="eyebrow">
                <Sparkles size={15} /> YOUR LITTLE DIGITAL STORE
              </span>
              <h1>
                Little things,
                <br />
                <em>lovely solutions.</em>
              </h1>
              <p>Temukan aplikasi premium dan layanan kreatif untuk membantu kebutuhan digitalmu.</p>
              <a className="primary" href="#layanan">
                Explore our services <ArrowRight size={17} />
              </a>
            </div>
            <div className="heroArt">
              <div className="blob">
                <img className="heroLogoIcon" src="/images/nesha-logo.svg" alt="Logo toko kecil nesha" />
                <strong>nesha</strong>
                <small>digital goodies</small>
              </div>
              <i className="star s1">✦</i>
              <i className="star s2">✧</i>
              <i className="star s3">♡</i>
            </div>
          </section>
          <section id="tentang" className="introSection">
            <div className="introCard">
              <div className="introBanner">
                <img src="/images/nesha-banner.jpg" alt="Banner perkenalan toko kecil nesha" />
              </div>
              <div className="introBody">
                <div className="introAvatarWrap">
                  <img src="/images/nesha-profile.png" alt="Profil toko kecil nesha" />
                </div>
                <span className="eyebrow">✦ ABOUT TOKO KECIL NESHA</span>
                <h2 className="introTitle">Hai, kenalan sama Nesha yuk! ♡</h2>
                <p className="introSub">
                  Selamat datang di toko kecil nesha — ruang mungil untuk kebutuhan aplikasi premium dan jasa tugasmu.
                  Semua layanan diproses rapi, aman, dan ditemani admin yang siap bantu kamu!
                </p>
                <div className="trustBadges">
                  <span className="trustPill p1">✦ 100% Trusted, Aman &amp; Terpercaya</span>
                  <span className="trustPill p2">⚡ Fast Respon</span>
                  <span className="trustPill p3">🛡️ Full Garansi</span>
                  <span className="trustPill p4">♡ Admin Ramah</span>
                  <span className="trustPill p5">🎟️ Free Loyalty Card</span>
                  <span className="trustPill p6">✿ Business Since Januari 2026</span>
                </div>
              </div>
            </div>
          </section>
          <section id="layanan" className="section">
            <div className="head sectionHead">
              <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
              <h2>What are you looking for?</h2>
              <p>Pilih layanan yang kamu butuhkan ♡</p>
            </div>
            <div className="serviceGrid">
              <button
                className="serviceCard pink"
                onClick={() => {
                  setSection("application");
                  setCategory("Semua");
                  setView("katalog");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <span className="serviceIcon">▶</span>
                <span className="serviceNo">01 / DIGITAL APPS</span>
                <h3>Aplikasi Premium</h3>
                <p>Streaming, editing, music, dan kebutuhan aplikasi premium lainnya.</p>
                <b>
                  Explore apps <ArrowRight size={16} />
                </b>
              </button>
              <button
                className="serviceCard blue"
                onClick={() => {
                  setSection("task_service");
                  setCategory("Semua");
                  setView("katalog");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <span className="serviceIcon">✎</span>
                <span className="serviceNo">02 / CREATIVE SERVICES</span>
                <h3>Joki Tugas</h3>
                <p>Edit video, poster, PPT, infografis, leaflet, formatting, dan custom.</p>
                <b>
                  Explore services <ArrowRight size={16} />
                </b>
              </button>
            </div>
          </section>
          <section id="cara-order" className="how section">
            <div className="sectionHead">
              <span className="eyebrow">SIMPLE &amp; EASY</span>
              <h2>How to order?</h2>
            </div>
            <div className="steps">
              <div>
                <div className="stepTop">
                  <b>01</b>
                  <span className="stepIcon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <path d="M18 24h28l-3 26H21l-3-26Z" fill="#F5B8D0" stroke="#4A332A" strokeWidth="3" strokeLinejoin="round" />
                      <path d="M24 24v-4a8 8 0 0 1 16 0v4" stroke="#4A332A" strokeWidth="3" strokeLinecap="round" />
                      <circle cx="45" cy="44" r="10" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.6" />
                      <path d="M45 40v8M41 44h8" stroke="#4A332A" strokeWidth="2.6" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
                <h3>Pilih Layanan &amp; Masuk Keranjang</h3>
                <p>Buka menu Katalog, pilih plan aplikasi atau layanan joki tugas yang kamu butuhkan, lalu masukkan ke keranjang.</p>
              </div>
              <div>
                <div className="stepTop">
                  <b>02</b>
                  <span className="stepIcon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <path d="M14 28c0-9 8-16 18-16s18 7 18 16-8 16-18 16c-3 0-6-.6-8.5-1.8L15 46l2.6-7.6C15.3 35.6 14 32 14 28Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="3" strokeLinejoin="round" />
                      <path d="M25 26c1.5 4.5 5 8 9.5 9.5l3-2.4c.6-.5 1.4-.4 2 .1l3.2 2.6c.7.6.7 1.6.1 2.2-1.8 1.8-4.4 2.4-6.9 1.6-6.2-2-11.2-7-13.2-13.2-.8-2.5-.2-5.1 1.6-6.9.6-.6 1.6-.6 2.2.1l2.6 3.2c.5.6.6 1.4.1 2l-2.2 1.3Z" fill="#FFF9FC" stroke="#4A332A" strokeWidth="2.2" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
                <h3>Pesan via WhatsApp</h3>
                <p>Buka menu Keranjang lalu klik Pesan via WhatsApp untuk langsung terhubung ke admin beserta detail pesananmu.</p>
              </div>
              <div>
                <div className="stepTop">
                  <b>03</b>
                  <span className="stepIcon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <rect x="12" y="20" width="40" height="28" rx="7" fill="#A9CFF5" stroke="#4A332A" strokeWidth="3" />
                      <path d="M12 29h40" stroke="#4A332A" strokeWidth="3" />
                      <rect x="34" y="34" width="14" height="8" rx="4" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.4" />
                      <circle cx="21" cy="38" r="3" fill="#FFF9FC" />
                    </svg>
                  </span>
                </div>
                <h3>Pembayaran Mudah</h3>
                <p>Setelah masuk ke WhatsApp, lakukan pembayaran via E-Wallet (GoPay, ShopeePay, DANA, dsb.) atau Transfer Bank (SeaBank dan BCA).</p>
              </div>
              <div>
                <div className="stepTop">
                  <b>04</b>
                  <span className="stepIcon" aria-hidden="true">
                    <svg viewBox="0 0 64 64" fill="none">
                      <rect x="17" y="10" width="26" height="44" rx="6" fill="#C8B4ED" stroke="#4A332A" strokeWidth="2.8" />
                      <rect x="21" y="16" width="18" height="26" rx="3" fill="#FFF9FC" />
                      <path d="M25 29l4 4 7-8" stroke="#4A332A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M44 28l7 3v6c0 5-3 9-7 11-4-2-7-6-7-11v-6l7-3Z" fill="#FFE49B" stroke="#4A332A" strokeWidth="2.4" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
                <h3>Proses Admin, Akun Aktif &amp; Garansi</h3>
                <p>Akun akan diproses admin hingga aktif. Kamu berhak mendapatkan garansi jika mengirimkan bukti screenshot berhasil login!</p>
              </div>
            </div>
          </section>
        </>
      )}
      {view === "katalog" && (
      <section id="katalog" className="section catalogSection">
        <div className="sectionHead">
          <span className="eyebrow">THE COLLECTION</span>
          <h2>Find your little favorite</h2>
          <p>Pilih aplikasi atau layanan yang kamu perlukan.</p>
        </div>
        <div className="tabs">
          <button className={section === "all" ? "active" : ""} onClick={() => { setSection("all"); setCategory("Semua"); }}>
            Semua
          </button>
          <button className={section === "application" ? "active" : ""} onClick={() => { setSection("application"); setCategory("Semua"); }}>
            Aplikasi Premium
          </button>
          <button className={section === "task_service" ? "active" : ""} onClick={() => { setSection("task_service"); setCategory("Semua"); }}>
            Joki Tugas
          </button>
        </div>
        <div className="tools">
          <div className="search">
            <Search size={17} />
            <input placeholder="Cari aplikasi atau layanan..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="productGrid">
          {visible.map((item) => {
            const chosen = getChosenVariant(item);
            return (
              <article className="product" key={item.id}>
                <div className={`productArt ${item.type === "application" ? "appArt" : "taskArt"}`}>
                  <ItemLogo item={item} />
                  <small>{item.category}</small>
                </div>
                <div className="body productBody">
                  <span className="tag">{item.type === "application" ? "PREMIUM APP" : "JOKI TUGAS"}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  {item.variants && chosen && (
                    <div className="variantWrap">
                      <select
                        aria-label={`Pilih plan ${item.name}`}
                        className="variantSelect"
                        value={`${chosen.group}::${chosen.label}`}
                        onChange={(e) => {
                          const [groupName, optLabel] = e.target.value.split("::");
                          const found = item.variants
                            ?.find((g) => g.group === groupName)
                            ?.options.find((o) => o.label === optLabel);
                          if (found) {
                            setSelected((prev) => ({
                              ...prev,
                              [item.id]: { group: groupName, label: found.label, price: found.price },
                            }));
                          }
                        }}
                      >
                        {item.variants.map((g) => (
                          <optgroup key={g.group} label={g.group}>
                            {g.options.map((o) => (
                              <option key={`${g.group}-${o.label}`} value={`${g.group}::${o.label}`}>
                                {g.group} · {o.label} — {money(o.price)}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="productFoot">
                    <strong>{chosen ? money(chosen.price) : item.priceLabel}</strong>
                    <button onClick={() => add(item)}>+ Keranjang</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {visible.length === 0 && <p className="empty">Belum ada produk pada kategori ini.</p>}
      </section>
      )}
      {view === "keranjang" && (
      <section id="keranjang" className="section cartSection">
        <div className="sectionHead">
          <span className="eyebrow">YOUR ORDER</span>
          <h2>Shopping cart ♡</h2>
          <p>Periksa pesananmu sebelum melanjutkan ke WhatsApp.</p>
        </div>
        <div className="cartLayout">
          <div className="cartItems">
            {cart.length === 0 ? (
              <div className="emptyCart">
                <ShoppingBag size={30} />
                <h3>Keranjangmu masih kosong</h3>
                <p>Yuk, temukan sesuatu yang kamu suka.</p>
              </div>
            ) : (
              cart.map((line, i) => {
                const linePrice = line.selectedVariant?.price ?? line.item.price;
                return (
                  <div className="cartRow" key={i}>
                    <div>
                      <b>{line.item.name}</b>
                      <small>
                        {line.selectedVariant
                          ? `${line.selectedVariant.group} · ${line.selectedVariant.label}`
                          : line.item.type === "application"
                            ? "Aplikasi Premium"
                            : "Joki Tugas"}{" "}
                        · {line.item.category}
                      </small>
                    </div>
                    <strong>{linePrice === null ? line.item.priceLabel : money(linePrice)}</strong>
                    <button aria-label="Hapus" onClick={() => remove(i)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
          <aside className="checkout">
            <h3>Ringkasan pesanan</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              Klik tombol di bawah untuk memunculkan QRIS pembayaran, lalu otomatis terhubung ke WhatsApp admin.
            </p>
            <div className="total">
              <span>Total harga tetap ({cart.length} item)</span>
              <b>{money(total)}</b>
            </div>
            {cart.some((x) => (x.selectedVariant?.price ?? x.item.price) === null) && (
              <small className="muted">* Harga layanan tertentu menunggu penawaran admin.</small>
            )}
            <button className="checkoutBtn" onClick={openQrisModal}>
              <MessageCircle size={18} /> Bayar via QRIS &amp; Pesan
            </button>
          </aside>
        </div>
      </section>
      )}
      <footer id="kontak">
        <div>
          <a className="brand" href="#">
            toko kecil nesha <span>♡</span>
          </a>
          <p>your little space for premium digital needs.</p>
        </div>
        <div className="social">
          <a href="https://x.com/dewleit" target="_blank" rel="noreferrer" aria-label="X @dewleit">
            𝕏 @dewleit
          </a>
          <a href="https://padlet.com/agnel8383/padlet-42knpii1ktkm7noz" target="_blank" rel="noreferrer" aria-label="Testimonials Padlet">
            <Heart size={15} /> Testimonials
          </a>
          <a href="http://tiny.cc/contactnesha" target="_blank" rel="noreferrer" aria-label="WhatsApp Nesha">
            <MessageCircle size={15} /> WhatsApp
          </a>
        </div>
        <small>© {new Date().getFullYear()} toko kecil nesha. Made with ♡</small>
      </footer>
      {qrisOpen && (
        <div className="qrisOverlay" onClick={() => !qrisPaid && setQrisOpen(false)}>
          <div className="qrisModal" onClick={(e) => e.stopPropagation()}>
            <div className="qrisHead">
              <h3>{qrisPaid ? "Pembayaran Berhasil!" : "Pembayaran QRIS ♡"}</h3>
              <button type="button" className="drawerClose" aria-label="Tutup" onClick={() => setQrisOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {!qrisPaid ? (
              <>
                <div className="qrisAmountBox">
                  <small>Total yang harus dibayar ({cart.length} item)</small>
                  <b>{money(total)}</b>
                </div>
                <div className="qrisImgWrap">
                  {!qrisImgError ? (
                    <img src="/images/qris-nesha.png" alt="QRIS Toko Kecil Nesha" onError={() => setQrisImgError(true)} />
                  ) : (
                    <div className="qrisPlaceholder">
                      <span style={{ fontSize: 32 }}>📱</span>
                      <b style={{ fontSize: 13 }}>QRIS Toko Kecil Nesha</b>
                      <small style={{ fontSize: 11, color: "var(--muted)" }}>
                        Simpan gambar QRIS kamu di <code>public/images/qris-nesha.png</code> agar muncul di sini.
                      </small>
                    </div>
                  )}
                </div>
                <p className="muted" style={{ marginBottom: 14 }}>
                  Scan QRIS di atas sesuai nominal total, lalu klik tombol di bawah untuk langsung masuk ke chat WhatsApp admin beserta format pesananmu.
                </p>
                <button type="button" className="checkoutBtn" style={{ marginTop: 0 }} onClick={confirmPayment}>
                  ✓ Saya Sudah Bayar &amp; Lanjut ke WhatsApp
                </button>
              </>
            ) : (
              <div className="qrisSuccessBox">
                <div className="qrisSuccessIcon">✓</div>
                <h3 style={{ margin: "0 0 8px", fontFamily: "var(--font-display)" }}>Berhasil Dibayar! ♡</h3>
                <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6, margin: "0 0 14px" }}>
                  Pesanan <b>{lastOrderCode}</b> sudah tercatat di rekap dan sedang mengarahkan ke WhatsApp admin dengan format pesanan otomatis.
                </p>
                <button type="button" className="pdfBtn" onClick={() => setQrisOpen(false)}>
                  Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {notice && <div className="notice">{notice}</div>}
    </main>
  );
}
