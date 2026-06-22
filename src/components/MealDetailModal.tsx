import React, { useState } from "react";
import { X, Clock, Star, Flame, Check, AlertTriangle, MessageSquare, Plus, Minus, ShoppingBag } from "lucide-react";
import { Meal, CartItem } from "../types";
import { formatPrice } from "../utils";

interface MealDetailModalProps {
  meal: Meal | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem, goToPayment?: boolean, tableNum?: string) => void;
}

export default function MealDetailModal({ meal, onClose, onAddToCart }: MealDetailModalProps) {
  if (!meal) return null;

  const [quantity, setQuantity] = useState(1);
  const [isDoublePortion, setIsDoublePortion] = useState(false);
  const [includeWine, setIncludeWine] = useState(false);
  const [customNotes, setCustomNotes] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [addedAnimation, setAddedAnimation] = useState(false);

  const basePrice = meal.price;
  const winePrice = (meal.winePairing && includeWine) ? meal.winePairing.price : 0;
  const unitPrice = isDoublePortion ? basePrice + 8.00 : basePrice;
  const totalPrice = (unitPrice + winePrice) * quantity;

  const handleIncrement = () => setQuantity(prev => prev + 1);
  const handleDecrement = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const handleAdd = () => {
    if (!tableNumber.trim()) {
      alert("Veuillez renseigner votre Numéro de Table pour passer la commande.");
      return;
    }

    // Generate modified meal if double portion
    const finalMeal: Meal = {
      ...meal,
      name: isDoublePortion ? `${meal.name} (Portion Double)` : meal.name,
      price: unitPrice,
    };

    onAddToCart({
      meal: finalMeal,
      quantity,
      customNotes: customNotes.trim() || undefined,
      includeWine: includeWine ? true : undefined,
    }, true, tableNumber.trim());

    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
      onClose();
    }, 850);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in" id="meal-detail-popup">
      <div 
        className="relative w-full max-w-3xl bg-[#121214] border border-gold/20 text-[#E2E2E2] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Meal Portrait Image (With elegant overlays) */}
        <div className="w-full md:w-1/2 relative h-64 md:h-auto min-h-[250px] bg-[#0A0A0B]">
          <img 
            src={meal.imgUrl} 
            referrerPolicy="no-referrer"
            alt={meal.name} 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#121214] via-transparent to-transparent md:from-transparent" />
          
          {/* Chef Special Badge */}
          {meal.isChefSpecial && (
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold bg-gold text-[#0A0A0B] shadow-lg font-mono tracking-widest uppercase">
              <Star className="w-3 h-3 fill-current" />
              SÉLECTION MAISON
            </span>
          )}
2
          {/* Time Badge */}
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-mono font-bold bg-[#0A0A0B]/80 backdrop-blur-sm text-gold border border-gold/20">
            <Clock className="w-3.5 h-3.5 text-gold" />
            {meal.preparationTime} Min
          </span>
        </div>

        {/* Right: Meal details */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[90vh]">
          {/* Top: Header Details */}
          <div>
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-gold text-[10px] font-bold uppercase tracking-[0.2em] font-mono">{meal.category}</span>
                <h3 className="text-xl md:text-2xl font-serif italic text-stone-100 mt-1">{meal.name}</h3>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 text-stone-400 hover:text-gold hover:bg-gold/10 rounded-full transition-colors flex-shrink-0"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Stats badges */}
            <div className="flex items-center gap-4 mt-3 pb-4 border-b border-gold/5 text-xs text-stone-400">
              <span className="flex items-center gap-1 text-gold">
                <Star className="w-3.5 h-3.5 text-gold fill-gold/20" />
                {meal.rating} / 5.0
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold/20" />
              <span className="flex items-center gap-1 text-gold">
                <Flame className="w-3.5 h-3.5 text-gold" />
                {meal.calories} kcal
              </span>
            </div>

            {/* Main descriptives */}
            <div className="mt-4">
              <p className="text-stone-300 text-xs leading-relaxed mb-4">{meal.fullDescription}</p>

              {/* Ingredients Tags list */}
              <div className="mb-4">
                <h4 className="text-[10px] font-bold text-gold uppercase tracking-[0.25em] mb-2 font-mono">Ingrédients Principaux</h4>
                <div className="flex flex-wrap gap-1.5">
                  {meal.ingredients.map((ing, idx) => (
                    <span key={idx} className="text-[11px] font-mono bg-[#0A0A0B] text-stone-300 px-2.5 py-1 border border-gold/5">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Allergens warning badge */}
              {meal.allergens.length > 0 && (
                <div className="mb-5 bg-red-500/5 border border-red-500/10 rounded-lg p-3 flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-red-400 text-xs font-semibold font-mono block">Allergènes potentiels</span>
                    <span className="text-stone-400 text-xs">{meal.allergens.join(", ")}</span>
                  </div>
                </div>
              )}

              {/* Portion custom options */}
              <div className="mb-5 border-t border-gold/5 pt-4">
                <h4 className="text-[10px] font-bold text-gold uppercase tracking-[0.25em] mb-2.5 font-mono">Choix de la Portion</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setIsDoublePortion(false)}
                    className={`p-3 rounded border text-left transition-all ${
                      !isDoublePortion 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/10 hover:border-gold/20 text-stone-400"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold font-mono">Standard</span>
                      {!isDoublePortion && <Check className="w-4 h-4 text-gold" />}
                    </div>
                    <span className="text-[10px] text-stone-500 font-mono font-bold">Standard</span>
                  </button>
                  <button 
                    onClick={() => setIsDoublePortion(true)}
                    className={`p-3 rounded border text-left transition-all ${
                      isDoublePortion 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/10 hover:border-gold/20 text-stone-400"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold font-mono">Portion Double</span>
                      {isDoublePortion && <Check className="w-4 h-4 text-gold" />}
                    </div>
                    <span className="text-[10px] text-gold font-mono font-bold">+{formatPrice(8.00)}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic luxury Wine Pairing selection */}
              {meal.winePairing && (
                <div className="mb-5 border-t border-gold/5 pt-4">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <span className="text-[10px] font-bold text-gold uppercase tracking-[0.25em] font-mono">Accord Prestige Suggéré</span>
                    <span className="bg-gold/10 text-gold text-[8px] font-mono font-extrabold px-1.5 py-0.5 border border-gold/20 rounded uppercase tracking-wider">OPTION</span>
                  </div>
                  
                  <div 
                    onClick={() => setIncludeWine(prev => !prev)}
                    className={`p-3 rounded border text-left cursor-pointer transition-all ${
                      includeWine 
                        ? "border-gold bg-[#0A0A0B] text-gold shadow-[0_0_15px_rgba(212,175,55,0.06)]" 
                        : "border-gold/10 hover:border-gold/20 text-stone-300 bg-[#0A0A0B]/20"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-bold font-serif italic text-gold font-medium">{meal.winePairing.name}</span>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${includeWine ? "bg-gold border-gold" : "border-gold/30"}`}>
                        {includeWine && <Check className="w-3 h-3 text-royal-dark stroke-[3]" />}
                      </div>
                    </div>
                    <p className="text-[10.5px] text-stone-400 font-sans leading-relaxed mb-2.5">{meal.winePairing.description}</p>
                    <span className="text-[10px] text-gold font-mono font-bold uppercase tracking-wider">
                      + {formatPrice(meal.winePairing.price)} l'unité
                    </span>
                  </div>
                </div>
              )}

              {/* Special chef recommendation feedback notes */}
              <div className="mb-5">
                <label className="text-[10px] font-bold text-gold uppercase tracking-[0.25em] flex items-center gap-1.5 mb-2 font-mono">
                  <MessageSquare className="w-3.5 h-3.5 text-gold" />
                  Notes de préparation (Optionnel)
                </label>
                <input 
                  type="text" 
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Ex: cuisson saignante, sans sel additionnel..."
                  className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold focus:ring-1 focus:ring-gold rounded-lg p-2.5 text-stone-200 placeholder-stone-600 outline-none transition-colors"
                />
              </div>

              {/* Table Number Required Input */}
              <div className="mb-5 border-t border-gold/5 pt-4">
                <label className="text-[10px] font-bold text-gold uppercase tracking-[0.25em] flex items-center gap-1.5 mb-2 font-mono">
                  🍽️ Votre Numéro de Table <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  required
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Saisissez votre numéro de table (ex: 5, Salon, etc.)"
                  className="w-full text-xs font-bold text-gold font-mono bg-[#0A0A0B] border border-gold/15 focus:border-gold focus:ring-1 focus:ring-gold rounded-lg p-2.5 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Bottom: Cart controller and Price summary */}
          <div className="border-t border-gold/5 pt-5 mt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-stone-400 text-xs">Total de l'Ardoise</span>
              <span className="text-2xl font-mono font-extrabold text-gold">{formatPrice(totalPrice)}</span>
            </div>

            <div className="flex items-center gap-4">
              {/* Quantities stepper */}
              <div className="flex items-center bg-[#0A0A0B] border border-gold/10 rounded-lg px-2.5 py-1">
                <button 
                  onClick={handleDecrement}
                  className="p-1 px-2 text-stone-400 hover:text-gold transition-colors"
                  aria-label="Decrease"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold font-mono">{quantity}</span>
                <button 
                  onClick={handleIncrement}
                  className="p-1 px-2 text-stone-400 hover:text-gold transition-colors"
                  aria-label="Increase"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Confirm add to cart with states */}
              <button 
                onClick={handleAdd}
                disabled={addedAnimation}
                className={`flex-grow py-3 px-6 border rounded-lg font-mono font-semibold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${
                  addedAnimation 
                    ? "bg-emerald-600/80 border-emerald-500 text-white" 
                    : "bg-gold hover:bg-gold/90 text-royal-dark border-gold shadow-lg shadow-gold/10"
                }`}
              >
                {addedAnimation ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Commande initiée</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Passer la commande</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
