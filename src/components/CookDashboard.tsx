import React, { useState } from "react";
import { Order, OrderStatus } from "../types";
import { formatPrice } from "../utils";
import { 
  Flame, Clock, CheckCircle, ChefHat, User, Phone, MapPin, 
  Utensils, Calendar, ChevronRight, Play, CheckCircle2 
} from "lucide-react";

interface CookDashboardProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, cookName?: string) => void;
}

export default function CookDashboard({ orders, onUpdateOrderStatus }: CookDashboardProps) {
  const [selectedStatusTab, setSelectedStatusTab] = useState<OrderStatus>("received");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [cookInput, setCookInput] = useState("Chef Brigitte");

  const filtered = orders.filter(o => o.status === selectedStatusTab);
  const selectedOrder = orders.find(o => o.id === selectedOrderId) || filtered[0] || null;

  const getStatusLabelAndColor = (status: OrderStatus) => {
    switch (status) {
      case "received": 
        return { label: "En attente de prise en charge", color: "text-amber-400 bg-amber-400/10 border-amber-400/20" };
      case "preparing": 
        return { label: "En cours de préparation", color: "text-blue-400 bg-blue-400/10 border-blue-400/20" };
      case "ready": 
        return { label: "Prête & En attente de service", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" };
    }
  };

  // Helper counting states
  const countReceived = orders.filter(o => o.status === "received").length;
  const countPreparing = orders.filter(o => o.status === "preparing").length;
  const countReady = orders.filter(o => o.status === "ready").length;

  return (
    <div className="py-8 font-sans text-stone-300" id="cook-dashboard-root">
      <div className="bg-[#121214] p-6 rounded-2xl border border-gold/15 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-mono font-bold block">Espace Cuisine Professionnelle</span>
            <h2 className="text-xl font-serif italic text-white flex items-center gap-2">
              <ChefHat className="text-gold w-5 h-5" />
              Tableau d'Affichage de la Brigade
            </h2>
          </div>
          <div className="flex gap-2">
            <span className="text-xs bg-gold/10 text-gold border border-gold/20 px-3 py-1.5 rounded font-mono font-bold">
              🔥 Cuisine Active (Standard FCFA)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: States navigation and order tickets list */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-[#0A0A0B] border border-gold/10 rounded-xl">
            <button
              onClick={() => { setSelectedStatusTab("received"); setSelectedOrderId(null); }}
              className={`py-2.5 px-2 rounded-lg text-center font-mono text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                selectedStatusTab === "received" 
                  ? "bg-amber-400/10 text-amber-400 border border-amber-400/30" 
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              📥 Attente
              <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-400/20 text-amber-400 font-bold">{countReceived}</span>
            </button>
            <button
              onClick={() => { setSelectedStatusTab("preparing"); setSelectedOrderId(null); }}
              className={`py-2.5 px-2 rounded-lg text-center font-mono text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                selectedStatusTab === "preparing" 
                  ? "bg-blue-400/10 text-blue-400 border border-blue-400/30" 
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              🍳 En Cours
              <span className="px-2 py-0.5 rounded-full text-[9px] bg-blue-400/20 text-blue-300 font-bold">{countPreparing}</span>
            </button>
            <button
              onClick={() => { setSelectedStatusTab("ready"); setSelectedOrderId(null); }}
              className={`py-2.5 px-2 rounded-lg text-center font-mono text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                selectedStatusTab === "ready" 
                  ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/30" 
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              ✅ Terminées
              <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-500/20 text-emerald-400 font-bold">{countReady}</span>
            </button>
          </div>

          {/* Ticket lists scroll pane */}
          <div className="bg-[#121214] border border-gold/10 rounded-2xl divide-y divide-gold/5 max-h-[500px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-stone-500 space-y-2">
                <ChefHat className="w-10 h-10 mx-auto stroke-1 text-stone-600 block" />
                <p className="text-xs font-mono">Aucun ticket dans cette catégorie.</p>
              </div>
            ) : (
              filtered.map(order => {
                const isSelected = selectedOrder?.id === order.id;
                const statusMeta = getStatusLabelAndColor(order.status);
                const itemsCount = order.items.reduce((s, i) => s + i.quantity, 0);

                return (
                  <div 
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 transition-all hover:bg-gold/5 cursor-pointer relative ${
                      isSelected ? "bg-gold/[0.04] border-l-3 border-gold" : ""
                    }`}
                  >
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-xs font-mono font-bold text-gold shrink-0">#{order.id}</span>
                      <span className="text-[10px] text-stone-500 font-mono">
                        {new Date(order.createdAt).toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex justify-between text-xs font-bold mb-2 text-stone-150">
                      <span>{order.delivery.fullName}</span>
                      <span className="text-gold">{formatPrice(order.total)}</span>
                    </div>

                    <div className="text-[11px] text-stone-400 flex items-center gap-1">
                      {order.delivery.serviceType === "table" ? (
                        <span className="bg-gold/10 text-gold px-2 py-0.5 rounded border border-gold/10 text-[9px] font-mono font-extrabold uppercase">
                          🍽️ Table {order.delivery.tableNumber}
                        </span>
                      ) : (
                        <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded text-[9px] font-mono uppercase">
                          🛵 Livraison à Domicile
                        </span>
                      )}
                      <span className="ml-1 text-[10px] text-stone-500">{itemsCount} plat{itemsCount > 1 ? "s" : ""}</span>
                    </div>

                    {order.assignedCook && (
                      <div className="mt-2 text-[10px] font-mono text-blue-400 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        Pris par : <strong className="font-semibold">{order.assignedCook}</strong>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Single Ticket Detail Action Panel */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="bg-[#121214] border border-gold/15 rounded-2xl overflow-hidden shadow-xl">
              {/* Card Header */}
              <div className="p-5 border-b border-gold/10 bg-[#0A0A0B]/80 flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono font-bold text-gold">Bon de Commande #{selectedOrder.id}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded border font-mono ${getStatusLabelAndColor(selectedOrder.status).color}`}>
                      {getStatusLabelAndColor(selectedOrder.status).label}
                    </span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1 font-mono">
                    Reçu le : {new Date(selectedOrder.createdAt).toLocaleString("fr-FR")}
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-6">
                
                {/* Client Details */}
                <div className="p-4 bg-[#0A0A0B] rounded-xl border border-gold/5 space-y-2.5 text-xs text-stone-300">
                  <h4 className="text-[10px] uppercase tracking-widest text-gold font-mono font-bold">Informations Destinataire</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-stone-500 block">Nom du client</span>
                      <span className="text-stone-150 font-bold flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-gold" /> {selectedOrder.delivery.fullName}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-stone-500 block">Numéro de Contact</span>
                      <span className="text-stone-150 font-mono font-semibold flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-gold" /> {selectedOrder.delivery.phone}
                      </span>
                    </div>
                    <div className="sm:col-span-2 space-y-1 border-t border-gold/5 pt-2 mt-1">
                      <span className="text-stone-500 block">Emplacement de Service</span>
                      <span className="text-stone-150 flex items-center gap-1 font-mono font-bold text-gold">
                        {selectedOrder.delivery.serviceType === "table" ? (
                          <>🍽️ TABLE D'HONNEUR N° {selectedOrder.delivery.tableNumber}</>
                        ) : (
                          <><MapPin className="w-4 h-4 text-gold shrink-0" /> {selectedOrder.delivery.address}, {selectedOrder.delivery.city}</>
                        )}
                      </span>
                    </div>
                  </div>
                  {selectedOrder.delivery.notes && (
                    <div className="mt-2.5 p-2 bg-[#121214] border-l-2 border-gold rounded text-stone-400 italic">
                      Notes : « {selectedOrder.delivery.notes} »
                    </div>
                  )}
                </div>

                {/* Items and culinary requirements */}
                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase tracking-widest text-gold font-mono font-bold">Compositions à préparer</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => {
                      const itemWinePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
                      const itemTotalPrice = (item.meal.price + itemWinePrice) * item.quantity;
                      return (
                        <div key={idx} className="bg-[#0A0A0B] p-4 rounded-xl border border-gold/5 flex gap-4">
                          <img 
                            src={item.meal.imgUrl} 
                            referrerPolicy="no-referrer"
                            alt={item.meal.name} 
                            className="w-12 h-12 object-cover rounded-lg border border-gold/10 flex-shrink-0" 
                          />
                          <div className="flex-grow">
                            <div className="flex justify-between items-baseline">
                              <h5 className="text-xs font-serif italic text-stone-100 font-bold">
                                {item.meal.name} <span className="text-gold font-mono font-bold text-sm ml-1.5">x{item.quantity}</span>
                              </h5>
                              <span className="text-xs font-mono font-bold text-gold">{formatPrice(itemTotalPrice)}</span>
                            </div>
                            {item.customNotes && (
                              <p className="text-[11px] text-amber-300 italic mt-1 font-sans">
                                🔔 Instruction : « {item.customNotes} »
                              </p>
                            )}
                            {item.includeWine && item.meal.winePairing && (
                              <div className="mt-2 p-2 bg-purple-500/5 rounded border border-purple-500/20 text-[10px] text-purple-300 flex items-center gap-1">
                                <span className="text-[11px]">🍷 Accompagnement :</span> {item.meal.winePairing.name} (Service au verre)
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live actions based on current status */}
                <div className="border-t border-gold/10 pt-5 space-y-4">
                  {selectedOrder.status === "received" && (
                    <div className="bg-amber-400/5 border border-amber-400/20 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
                        <span className="text-xs font-mono font-bold text-amber-300">En attente de démarrage aux fourneaux</span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1">
                          <label className="text-[9px] text-[#A8A29E] uppercase tracking-widest block mb-1 font-mono">Identité du Chef</label>
                          <select 
                            value={cookInput}
                            onChange={(e) => setCookInput(e.target.value)}
                            className="w-full text-xs font-mono bg-[#0A0A0B] border border-gold/10 text-stone-300 rounded p-2 focus:border-gold outline-none"
                          >
                            <option value="Chef Brigitte">Chef Brigitte (Spécialiste Grillades)</option>
                            <option value="Chef Amadou">Chef Amadou (Maître Saucier)</option>
                            <option value="Chef Koffi">Chef Koffi (Chef Garde-Manger)</option>
                            <option value="Chef Marie">Chef Marie (Chef Pâtissier)</option>
                          </select>
                        </div>
                        <button
                          onClick={() => onUpdateOrderStatus(selectedOrder.id, "preparing", cookInput)}
                          className="px-6 py-2 bg-amber-400 hover:bg-amber-500 text-stone-900 font-mono font-extrabold rounded-lg uppercase tracking-widest text-[10px] transition-colors self-end h-10 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-stone-900" /> S'occuper de la commande
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedOrder.status === "preparing" && (
                    <div className="bg-blue-400/5 border border-blue-400/20 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Flame className="w-5 h-5 text-blue-400 animate-spin" />
                          <span className="text-xs font-sans text-blue-300">
                            Actuellement sous la supervision de : <strong className="text-gold font-mono font-bold">{selectedOrder.assignedCook}</strong>
                          </span>
                        </div>
                        <span className="text-[10px] text-stone-500 font-mono">Préparation en cours</span>
                      </div>
                      
                      <button
                        onClick={() => onUpdateOrderStatus(selectedOrder.id, "ready")}
                        className="w-full py-3 bg-gold hover:bg-gold-hover text-[#0a0a0b] font-mono font-extrabold rounded-lg uppercase tracking-widest text-[11px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4.5 h-4.5" /> Signaler la préparation Terminée
                      </button>
                    </div>
                  )}

                  {selectedOrder.status === "ready" && (
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-5 flex items-center gap-3.5 text-xs text-emerald-400">
                      <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0" />
                      <div>
                        <strong className="block font-bold">Commande Prête à servir !</strong>
                        Cette assiette a été signalée prête par {selectedOrder.assignedCook}. Le serveur s'occupe de la ramener à la table {selectedOrder.delivery.tableNumber || "indiquée"} ou le coursier à l'adresse.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center border border-dashed border-gold/15 rounded-2xl bg-[#121214]/40 p-6 text-stone-500 space-y-2">
              <ChefHat className="w-12 h-12 stroke-1 text-stone-600 block" />
              <p className="text-xs font-mono text-center">Sélectionnez une commande dans la colonne de gauche<br />pour administrer sa préparation culinaire.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
