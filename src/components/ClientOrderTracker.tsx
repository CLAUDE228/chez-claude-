import React, { useState } from "react";
import { Order } from "../types";
import { formatPrice } from "../utils";
import { 
  Clock, Search, CheckCircle2, ChevronRight, CookingPot, Utensils, 
  MapPin, ShoppingBag, Wine 
} from "lucide-react";

interface ClientOrderTrackerProps {
  orders: Order[];
  lastSubmittedOrderId?: string | null;
}

export default function ClientOrderTracker({ orders, lastSubmittedOrderId }: ClientOrderTrackerProps) {
  const [searchInput, setSearchInput] = useState("");
  const [activeSearchedOrder, setActiveSearchedOrder] = useState<Order | null>(null);

  // Default to last submitted, or falls back to first order in list
  const activeOrder = activeSearchedOrder || 
    orders.find(o => o.id === lastSubmittedOrderId) || 
    orders[0] || null;

  const handleSearchOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim().toUpperCase();
    if (!query) return;

    // Search query matches by perfect sub-digits (e.g. "AC-1925" or "1925")
    const found = orders.find(o => 
      o.id.toUpperCase().includes(query) || 
      query.includes(o.id.toUpperCase())
    );

    if (found) {
      setActiveSearchedOrder(found);
    } else {
      alert("⚠️ Aucun ticket culinaire trouvé avec cette référence.");
    }
  };

  const getStatusProgressBlock = (status: "received" | "preparing" | "ready") => {
    return (
      <div className="space-y-6">
        {/* Progress Tracker Stepper Row */}
        <div className="flex justify-between items-center relative py-2">
          {/* Progress bar line backer */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-stone-800 -translate-y-1/2 z-0 rounded" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-gold -translate-y-1/2 z-0 rounded transition-all duration-700" 
            style={{ 
              width: status === "received" ? "0%" : status === "preparing" ? "50%" : "100%" 
            }}
          />

          {/* Stepper Node 1: Received */}
          <div className="flex flex-col items-center relative z-10 space-y-1.5 text-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-xs font-bold transition-all ${
              status === "received" || status === "preparing" || status === "ready"
                ? "bg-gold text-[#0A0A0B] border-gold shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                : "bg-[#121214] text-stone-500 border-stone-800"
            }`}>
              1
            </div>
            <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold ${
              status === "received" ? "text-gold" : "text-stone-400"
            }`}>
              📥 Reçu
            </span>
            <span className="text-[9px] text-[#A8A29E] hidden sm:block">En traitement</span>
          </div>

          {/* Stepper Node 2: Preparing */}
          <div className="flex flex-col items-center relative z-10 space-y-1.5 text-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-xs font-bold transition-all ${
              status === "preparing" || status === "ready"
                ? "bg-gold text-[#0A0A0B] border-gold shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                : "bg-[#121214] text-stone-500 border-stone-800"
            }`}>
              2
            </div>
            <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold ${
              status === "preparing" ? "text-gold animate-pulse" : "text-stone-400"
            }`}>
              🍳 En Préparation
            </span>
            <span className="text-[9px] text-[#A8A29E] hidden sm:block">Aux fourneaux {activeOrder?.assignedCook ? `(${activeOrder.assignedCook})` : ""}</span>
          </div>

          {/* Stepper Node 3: Ready */}
          <div className="flex flex-col items-center relative z-10 space-y-1.5 text-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-xs font-bold transition-all ${
              status === "ready"
                ? "bg-gold text-[#0A0A0B] border-gold shadow-[0_0_15px_rgba(212,175,55,0.4)] animate-bounce"
                : "bg-[#121214] text-stone-500 border-stone-800"
            }`}>
              3
            </div>
            <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold ${
              status === "ready" ? "text-emerald-400" : "text-stone-400"
            }`}>
              ✅ Prête à Servir !
            </span>
            <span className="text-[9px] text-[#A8A29E] hidden sm:block">Bon Appétit</span>
          </div>
        </div>

        {/* Dynamic status card callouts */}
        <div className="p-4 bg-[#0A0A0B] rounded-xl border border-gold/10 text-center text-xs">
          {status === "received" && (
            <p className="text-amber-400 font-medium">
              👨‍🍳 Votre commande a bien été validée par la caisse. Elle est inscrite sur le tableau du Chef pour prise en charge immédiate.
            </p>
          )}
          {status === "preparing" && (
            <p className="text-blue-300 font-medium animate-pulse">
              🍳 Un Chef d'Exception ({activeOrder?.assignedCook || "Brigade Royale"}) s'affaire actuellement à parfaire vos assiettes gastronomiques.
            </p>
          )}
          {status === "ready" && (
            <p className="text-emerald-400 font-bold">
              🎉 Votre commande est terminée et prête à être dégustée ! {activeOrder?.delivery.serviceType === "table" ? "Le serveur vous la ramène immédiatement à votre table d'honneur." : "Le livreur est en route pour votre adresse."}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="py-8 font-sans text-stone-300 max-w-3xl mx-auto" id="client-order-tracker-root">
      {/* Header and look up search input */}
      <div className="bg-[#121214] p-6 rounded-2xl border border-gold/15 space-y-5 mb-8">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-mono font-bold block">Suivi en direct du Gourmet</span>
          <h2 className="text-xl font-serif italic text-white flex items-center gap-2 mt-0.5">
            <Clock className="text-gold w-5 h-5" /> État d'Avancement de Vos Recettes
          </h2>
        </div>

        <form onSubmit={handleSearchOrder} className="flex gap-2">
          <div className="relative flex-grow">
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              required
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Saisissez votre code ticket (Ex: L-ARD-7104)"
              className="w-full text-xs font-mono bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg pl-9 pr-3 py-3 text-stone-150 outline-none placeholder-stone-600 block"
            />
          </div>
          <button 
            type="submit"
            className="px-5 bg-gold hover:bg-gold-hover text-[#0a0a0b] font-mono font-extrabold text-[10px] tracking-widest uppercase rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            Rechercher
          </button>
        </form>
      </div>

      {activeOrder ? (
        <div className="bg-[#121214] rounded-2xl border border-gold/10 overflow-hidden shadow-xl space-y-6 p-6">
          
          {/* Order Identity Block */}
          <div className="flex flex-col sm:flex-row justify-between pb-5 border-b border-gold/5 gap-3">
            <div>
              <span className="text-[10px] uppercase text-stone-500 font-mono">CODE FACTURE COMMANDE</span>
              <h3 className="text-base font-mono font-extrabold text-gold">{activeOrder.id}</h3>
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] uppercase text-stone-500 font-mono block">Emplacement désigné</span>
              <span className="text-xs font-serif italic font-bold text-stone-150 block mt-0.5">
                {activeOrder.delivery.serviceType === "table" ? (
                  <>🍽️ Restaurant (Table N° {activeOrder.delivery.tableNumber})</>
                ) : (
                  <><MapPin className="w-3.5 h-3.5 inline text-gold -mt-0.5" /> En coursier ({activeOrder.delivery.city})</>
                )}
              </span>
            </div>
          </div>

          {/* Stepper Progress Block */}
          {getStatusProgressBlock(activeOrder.status)}

          {/* Ticket Items Summary */}
          <div className="space-y-3.5 pt-4 border-t border-gold/5 max-h-[250px] overflow-y-auto">
            <h4 className="text-[10px] uppercase tracking-widest text-[#A8A29E] font-mono font-extrabold">Contenu de la Commande</h4>
            <div className="divide-y divide-gold/5">
              {activeOrder.items.map((item, idx) => {
                const itemWinePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
                const totalItemPrice = (item.meal.price + itemWinePrice) * item.quantity;
                return (
                  <div key={idx} className="py-2.5 flex justify-between items-baseline text-xs">
                    <div>
                      <span className="text-[#E2E2E2] font-semibold">{item.meal.name}</span>
                      <span className="text-gold font-mono font-bold ml-1.5">x{item.quantity}</span>
                      {item.includeWine && item.meal.winePairing && (
                        <span className="block text-[10px] text-purple-300 italic flex items-center gap-0.5 mt-0.5">
                          <Wine className="w-3 h-3" /> Paired Wine included
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-stone-400">{formatPrice(totalItemPrice)}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center text-xs font-bold pt-4 border-t border-gold/5 text-stone-200">
              <span className="uppercase text-stone-500 font-mono">Total à acquitter</span>
              <span className="font-mono text-gold text-sm font-extrabold">{formatPrice(activeOrder.total)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center border border-dashed border-gold/15 rounded-2xl bg-[#121214]/40 p-6 text-stone-500 space-y-2">
          <ShoppingBag className="w-10 h-10 stroke-1 text-stone-600 block animate-pulse" />
          <p className="text-xs font-mono text-center">Vous n'avez pas encore passé de commande ou saisi de ticket valide.<br/>Passez à la Carte Privée pour passer commande !</p>
        </div>
      )}
    </div>
  );
}
