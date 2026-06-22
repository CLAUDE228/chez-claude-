import React, { useState } from "react";
import { Order, PaymentMethod } from "../types";
import { formatPrice } from "../utils";
import { 
  Building, DollarSign, PieChart, Coins, TrendingUp, Download, 
  FileText, ArrowDownLeft, ShieldCheck, Filter, CreditCard, ShoppingCart 
} from "lucide-react";

interface AccountantDashboardProps {
  orders: Order[];
}

export default function AccountantDashboard({ orders }: AccountantDashboardProps) {
  const [selectedMethodFilter, setSelectedMethodFilter] = useState<string>("Tous");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("Tous");

  // Sum calculations
  const totalIncomingEuros = orders.reduce((sum, o) => sum + o.total, 0);
  const totalSubtotalEuros = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalDeliveryFeesEuros = orders.reduce((sum, o) => sum + o.deliveryFee, 0);
  const activeOrdersCount = orders.length;

  // Wine metrics
  let totalWineEuros = 0;
  let totalWineVerresTimes = 0;
  orders.forEach(o => {
    o.items.forEach(it => {
      if (it.includeWine && it.meal.winePairing) {
        totalWineEuros += it.meal.winePairing.price * it.quantity;
        totalWineVerresTimes += it.quantity;
      }
    });
  });

  const avgOrderFCFA = activeOrdersCount > 0 
    ? Math.round((totalIncomingEuros * 655.957) / activeOrdersCount) 
    : 0;

  // Regional Tax estimation (West African WAEMU / CFA Zone is typically 18% VAT / TVA)
  const estimatedTVA = Math.round(totalIncomingEuros * 655.957 * 0.18);

  // Filter application
  const filteredOrders = orders.filter(o => {
    const matchesMethod = selectedMethodFilter === "Tous" || o.paymentMethod === selectedMethodFilter;
    const matchesStatus = selectedStatusFilter === "Tous" || o.status === selectedStatusFilter;
    return matchesMethod && matchesStatus;
  });

  // Export ledger routine
  const handleExportCSV = () => {
    const headers = "ID Commande,Date,Client,Service,Table,Paiement,Sous-Total (FCFA),Livraison (FCFA),Total (FCFA),Etat\n";
    const rows = orders.map(o => {
      const subFCFA = Math.round(o.subtotal * 655.957);
      const feeFCFA = Math.round(o.deliveryFee * 655.957);
      const totalFCFA = Math.round(o.total * 655.957);
      return `${o.id},${new Date(o.createdAt).toLocaleDateString()},"${o.delivery.fullName}","${o.delivery.serviceType}",${o.delivery.tableNumber || "N/A"},${o.paymentMethod},${subFCFA},${feeFCFA},${totalFCFA},${o.status}`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Grand_Livre_Comptable_Gras_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="py-8 font-sans text-stone-300" id="accountant-dashboard-root">
      {/* Dashboard Headline */}
      <div className="bg-[#121214] p-6 rounded-2xl border border-gold/15 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-mono font-bold block">Espace Gouvernance & Trésorerie</span>
            <h2 className="text-xl font-serif italic text-white flex items-center gap-2">
              <Building className="text-gold w-5 h-5" />
              Grand Livre & Audit Financier
            </h2>
          </div>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-transparent hover:bg-gold hover:text-[#0a0a0b] text-gold border border-gold/20 rounded font-mono text-[10px] uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Exporter le Ledger CSV
          </button>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* KPI 1 : Total Revenue */}
        <div className="bg-[#121214] p-5 rounded-2xl border border-gold/10 relative overflow-hidden">
          <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10">
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">Chiffre d'Affaires Brut</span>
          <span className="text-xl font-mono font-semibold text-white block mt-1">
            {formatPrice(totalIncomingEuros)}
          </span>
          <p className="text-[10px] text-stone-500 mt-2 font-mono flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> +12.4% vs hier
          </p>
        </div>

        {/* KPI 2 : Average Basket */}
        <div className="bg-[#121214] p-5 rounded-2xl border border-gold/10 relative overflow-hidden">
          <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center border border-gold/10">
            <ShoppingCart className="w-4 h-4 text-gold" />
          </div>
          <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">Ticket Moyen Client</span>
          <span className="text-xl font-mono font-semibold text-gold block mt-1">
            {avgOrderFCFA.toLocaleString("fr-FR")} FCFA
          </span>
          <p className="text-[10px] text-stone-500 mt-2 font-mono">
            {activeOrdersCount} commandes compilées
          </p>
        </div>

        {/* KPI 3 : Premium Wines Sales */}
        <div className="bg-[#121214] p-5 rounded-2xl border border-gold/10 relative overflow-hidden">
          <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/10">
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">Part Accords Vin Privés</span>
          <span className="text-xl font-mono font-semibold text-purple-300 block mt-1">
            {formatPrice(totalWineEuros)}
          </span>
          <p className="text-[10px] text-stone-500 mt-2 font-mono">
            {totalWineVerresTimes} verres de prestige servis
          </p>
        </div>

        {/* KPI 4 : WAEMU VAT */}
        <div className="bg-[#121214] p-5 rounded-2xl border border-gold/10 relative overflow-hidden">
          <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/10">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">TVA Collectée Estimée (18%)</span>
          <span className="text-xl font-mono font-semibold text-blue-300 block mt-1">
            {estimatedTVA.toLocaleString("fr-FR")} FCFA
          </span>
          <p className="text-[10px] text-stone-400 mt-2 font-mono flex items-center gap-1/2">
            Zone monétaire : <strong className="text-stone-300">UEMOA</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Balance spreadsheet */}
        <div className="lg:col-span-4 bg-[#121214] p-6 border border-gold/10 rounded-2xl space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-[#E2E2E2] uppercase tracking-widest font-mono">Syntonisation Comptable</h3>
            <p className="text-[11px] text-stone-500 mt-1">Ventilation analytique de l'encaissement de la brigade.</p>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between pb-3 border-b border-gold/5 text-stone-400">
              <span>Recettes Cuisine (Plats nets)</span>
              <span className="font-mono text-stone-200">{formatPrice(totalSubtotalEuros)}</span>
            </div>
            <div className="flex justify-between pb-3 border-b border-gold/5 text-stone-400">
              <span>Recettes Logistique (Frais coursier)</span>
              <span className="font-mono text-stone-200">{formatPrice(totalDeliveryFeesEuros)}</span>
            </div>
            <div className="flex justify-between pb-3 border-b border-gold/5 text-stone-400">
              <span>Intégration d'Exception (Cave à vins d'Or)</span>
              <span className="font-mono text-purple-300">{formatPrice(totalWineEuros)}</span>
            </div>
            <div className="flex justify-between pt-2 text-sm font-semibold text-white">
              <span>Soldes Bruts d'Exploitation</span>
              <span className="font-mono text-gold font-bold">{formatPrice(totalIncomingEuros)}</span>
            </div>
          </div>

          <div className="p-4 bg-[#0A0A0B] rounded-xl border border-gold/5 space-y-3">
            <h4 className="text-[10px] font-mono font-semibold uppercase text-gold">Ratio de Service</h4>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-stone-400">Sur Place (Service de Table)</span>
                <span className="font-mono font-bold text-stone-200">
                  {orders.filter(o => o.delivery.serviceType === "table").length} commandes
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Livraison Domicile</span>
                <span className="font-mono font-bold text-stone-200">
                  {orders.filter(o => o.delivery.serviceType === "delivery").length} livrées
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ledger logs */}
        <div className="lg:col-span-8 bg-[#121214] border border-gold/10 rounded-2xl flex flex-col justify-between overflow-hidden">
          {/* Filters controls banner */}
          <div className="p-5 border-b border-gold/10 bg-[#0A0A0B]/60 flex flex-wrap gap-4 items-center justify-between">
            <h3 className="text-xs font-semibold text-white uppercase tracking-widest font-mono flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-gold" /> Journal Général de Caisse
            </h3>
            
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedMethodFilter}
                onChange={(e) => setSelectedMethodFilter(e.target.value)}
                className="text-[10px] font-mono bg-[#121214] border border-gold/10 rounded p-1.5 text-stone-400 outline-none focus:border-gold"
              >
                <option value="Tous">Tous Modes de Paiements</option>
                <option value="Card">Visa / MasterCard</option>
                <option value="Wave">Portefeuille Wave</option>
                <option value="OrangeMoney">Orange Money</option>
                <option value="MobileMoney">MTN Mobile Money</option>
                <option value="Cash">Espèces / Cash</option>
              </select>

              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="text-[10px] font-mono bg-[#121214] border border-gold/10 rounded p-1.5 text-stone-400 outline-none focus:border-gold"
              >
                <option value="Tous">Tous États</option>
                <option value="received">📥 Reçues</option>
                <option value="preparing">🍳 Préparations</option>
                <option value="ready">✅ Prêtes</option>
              </select>
            </div>
          </div>

          {/* Table container */}
          <div className="overflow-x-auto min-h-[350px]">
            <table className="w-full text-left border-collapse text-stone-300">
              <thead>
                <tr className="border-b border-gold/10 bg-[#0a0a0b]/40 text-[9px] uppercase tracking-widest text-[#A8A29E] font-mono">
                  <th className="py-4.5 px-5">ID / Date</th>
                  <th className="py-4.5 px-4">Client</th>
                  <th className="py-4.5 px-4">Méthode</th>
                  <th className="py-4.5 px-4">Service</th>
                  <th className="py-4.5 px-4 text-right">Total FCFA</th>
                  <th className="py-4.5 px-5 text-center">État</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/5 text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-stone-600 font-mono text-xs">
                      Aucune transaction répertoriée avec ces filtres d'audits.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => {
                    const exactFCFA = Math.round(order.total * 655.957);
                    return (
                      <tr key={order.id} className="hover:bg-gold/[0.02] transition-colors">
                        <td className="py-4 px-5">
                          <span className="font-mono font-bold text-gold block">#{order.id}</span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-stone-100">
                          {order.delivery.fullName}
                        </td>
                        <td className="py-4 px-4 font-mono text-stone-400 text-[10px]">
                          {order.paymentMethod === "Card" && "💳 Carte Visa"}
                          {order.paymentMethod === "Wave" && "💙 Wave"}
                          {order.paymentMethod === "OrangeMoney" && "🍊 Orange Money"}
                          {order.paymentMethod === "MobileMoney" && "💛 MTN MoMo"}
                          {order.paymentMethod === "Cash" && "💵 Espèces"}
                        </td>
                        <td className="py-4 px-4">
                          {order.delivery.serviceType === "table" ? (
                            <span className="text-[10px] text-gold font-mono bg-gold/10 border border-gold/10 px-1.5 py-0.5 rounded font-bold uppercase">
                              🍽️ TABLE {order.delivery.tableNumber}
                            </span>
                          ) : (
                            <span className="text-[10px] text-stone-400 font-mono bg-stone-850 px-1.5 py-0.5 rounded uppercase">
                              🛵 LIVRAISON Domicile
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right font-mono font-bold text-white">
                          {exactFCFA.toLocaleString("fr-FR")} F
                        </td>
                        <td className="py-4 px-5 text-center">
                          {order.status === "received" && (
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/15 font-mono">
                              📥 Reçu
                            </span>
                          )}
                          {order.status === "preparing" && (
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-450 text-blue-300 border border-blue-400/15 font-mono">
                              🍳 Prépa
                            </span>
                          )}
                          {order.status === "ready" && (
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 font-mono">
                              ✅ Prête
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
