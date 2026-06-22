import React, { useState, useEffect } from "react";
import { 
  ShoppingBag, Star, Clock, Flame, HelpCircle, Utensils, Award, 
  Sparkles, ChefHat, Check, Heart, Mail, Phone, MapPin, ExternalLink,
  Coins, FileText, ChevronRight, Lock, Eye, AlertCircle, RefreshCw
} from "lucide-react";

import SocialCards, { CardItem } from "./components/ui/card-fan-carousel";
import { MEALS_DATA } from "./data/meals";
import { Meal, CartItem, Order, OrderStatus } from "./types";
import { INITIAL_ORDERS, formatPrice } from "./utils";

import MealDetailModal from "./components/MealDetailModal";
import CartDrawer from "./components/CartDrawer";
import DeveloperDocModal from "./components/DeveloperDocModal";
import CookDashboard from "./components/CookDashboard";
import AccountantDashboard from "./components/AccountantDashboard";
import ClientOrderTracker from "./components/ClientOrderTracker";

export default function App() {
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("Tous");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [globalTableNumber, setGlobalTableNumber] = useState<string>("");
  const [cartInitialStep, setCartInitialStep] = useState<"basket" | "delivery" | "payment">("basket");
  const [cardTableNumbers, setCardTableNumbers] = useState<Record<string, string>>({});

  // Persistent orders state of l'Ardoise (starts with stateful rich precompiled logs)
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("gras_orders_log");
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  // Track client's last order status ID
  const [lastSubmittedOrderId, setLastSubmittedOrderId] = useState<string | null>(() => {
    return localStorage.getItem("gras_last_order_id") || null;
  });

  // Multi-view perspective switcher
  const [currentView, setCurrentView] = useState<"client-menu" | "client-tracker" | "cook" | "accountant">("client-menu");

  // Role Gate & security lockbox states
  const [authorizedViews, setAuthorizedViews] = useState<string[]>([]);
  const [securityModal, setSecurityModal] = useState<{
    isOpen: boolean;
    targetRole: "cook" | "accountant" | null;
    pinInput: string;
    errorMessage: string;
  }>({
    isOpen: false,
    targetRole: null,
    pinInput: "",
    errorMessage: ""
  });

  // Sync stateful orders to local storage
  useEffect(() => {
    localStorage.setItem("gras_orders_log", JSON.stringify(orders));
  }, [orders]);

  // Convert MEALS_DATA into carousel CardItem parameters
  const carouselCards: CardItem[] = MEALS_DATA.map((meal) => ({
    imgUrl: meal.imgUrl,
    alt: meal.name,
    onClick: () => {
      setSelectedMeal(meal);
    }
  }));

  // Add Item to cart
  const handleAddToCart = (newItem: CartItem, goToPayment = false, tableNum?: string) => {
    if (tableNum) {
      setGlobalTableNumber(tableNum);
    }
    setCart(prev => {
      const existingIdx = prev.findIndex(item => item.meal.id === newItem.meal.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += newItem.quantity;
        if (newItem.customNotes) {
          updated[existingIdx].customNotes = newItem.customNotes;
        }
        return updated;
      }
      return [...prev, newItem];
    });
    setCartInitialStep(goToPayment ? "payment" : "basket");
    setIsCartOpen(true); // Open the basket automatically on client selection!
  };

  // Modify Cart Item quantity
  const handleUpdateQuantity = (mealId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(mealId);
      return;
    }
    setCart(prev => prev.map(item => item.meal.id === mealId ? { ...item, quantity } : item));
  };

  // Delete item from cart
  const handleRemoveItem = (mealId: string) => {
    setCart(prev => prev.filter(item => item.meal.id !== mealId));
  };

  // Empty cart
  const handleClearCart = () => {
    setCart([]);
  };

  // Toggle favorite
  const toggleFavorite = (mealId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(mealId) ? prev.filter(id => id !== mealId) : [...prev, mealId]
    );
  };

  // Callback when client settles total via Cart Drawer
  const handleOrderSubmitted = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    setLastSubmittedOrderId(newOrder.id);
    localStorage.setItem("gras_last_order_id", newOrder.id);
    setCart([]); // Reset basket items
    setCurrentView("client-tracker"); // Take user instantly to status checker
  };

  // Callback when a Cook claims or completes recipe statuses
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus, cookName?: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          ...(cookName ? { assignedCook: cookName } : {})
        };
      }
      return o;
    }));
  };

  // Access checks for staff compartments
  const handleAuthorizeView = (role: "cook" | "accountant") => {
    if (authorizedViews.includes(role)) {
      setCurrentView(role);
    } else {
      setSecurityModal({
        isOpen: true,
        targetRole: role,
        pinInput: "",
        errorMessage: ""
      });
    }
  };

  const handleVerifyAccessCode = (e: React.FormEvent) => {
    e.preventDefault();
    const role = securityModal.targetRole;
    const pin = securityModal.pinInput.trim().toLowerCase();

    if (role === "cook") {
      // Credentials check: 'chef' or '1234'
      if (pin === "chef" || pin === "1234") {
        setAuthorizedViews(prev => [...prev, "cook"]);
        setCurrentView("cook");
        setSecurityModal({ isOpen: false, targetRole: null, pinInput: "", errorMessage: "" });
      } else {
        setSecurityModal(prev => ({
          ...prev,
          errorMessage: 'Identifiants Cuisine Invalides. Astuce : Saisissez "chef" ou "1234".'
        }));
      }
    } else if (role === "accountant") {
      // Credentials check: 'comptable' or '7777'
      if (pin === "comptable" || pin === "7777") {
        setAuthorizedViews(prev => [...prev, "accountant"]);
        setCurrentView("accountant");
        setSecurityModal({ isOpen: false, targetRole: null, pinInput: "", errorMessage: "" });
      } else {
        setSecurityModal(prev => ({
          ...prev,
          errorMessage: 'Identifiants Trésorier Invalides. Astuce : Saisissez "comptable" ou "7777".'
        }));
      }
    }
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const filteredMeals = activeCategory === "Tous" 
    ? MEALS_DATA 
    : MEALS_DATA.filter(meal => meal.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E2E2] selection:bg-gold selection:text-royal-dark font-sans relative overflow-x-hidden">
      
      {/* Decorative Warm Glowing ambient vectors */}
      <div className="absolute top-0 right-0 w-[45%] h-[45%] bg-gradient-to-bl from-gold/5 to-transparent pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[45%] h-[45%] bg-gradient-to-tr from-gold/5 to-transparent pointer-events-none z-0" />
      <div className="absolute w-[800px] h-[300px] bg-gold/5 blur-[120px] rounded-full top-1/4 left-1/2 -translate-x-1/2 pointer-events-none z-0" />

      {/* HEADER / NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/90 backdrop-blur-md border-b border-gold/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold rounded-full flex items-center justify-center text-royal-dark font-sans font-bold shadow-lg shadow-gold/20">
              <span className="font-serif italic font-extrabold text-xl">D</span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg md:text-xl font-serif italic tracking-widest text-gold font-bold">CHEZ</span>
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#E2E2E2]/40 font-sans">Chef Dogbe Komla Jean Claude</span>
              </div>
              <span className="text-[10px] uppercase tracking-widest text-[#E2E2E2]/60 font-mono -mt-1 block">La Carte d'Exception</span>
            </div>
          </div>

          {/* Action Tools removed as requested (hide technical guide and cart text from header) */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase font-mono tracking-widest text-gold bg-gold/5 px-3 py-1.5 border border-gold/20 rounded">
              💎 Service Premium
            </span>
          </div>
        </div>
      </header>

      {/* REGIONAL PERSPECTIVE CONTROL PANEL */}
      <div className="border-b border-gold/10 bg-[#121214]/60 sticky top-20 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center overflow-x-auto gap-4 no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setCurrentView("client-menu")}
              className={`px-4 py-2 font-mono text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 border font-bold ${
                currentView === "client-menu"
                  ? "bg-gold text-royal-dark border-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                  : "bg-transparent text-stone-450 border-transparent hover:text-stone-200"
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              🍽️ Carte Gourmande
            </button>

            <button
              onClick={() => setCurrentView("client-tracker")}
              className={`px-4 py-2 font-mono text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 border font-bold ${
                currentView === "client-tracker"
                  ? "bg-gold text-royal-dark border-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                  : "bg-transparent text-stone-450 border-transparent hover:text-stone-200"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              🕵️ Suivi de Commande
              {lastSubmittedOrderId && (
                <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 border-l border-gold/15 pl-4 shrink-0">
            <span className="text-[9px] uppercase tracking-widest text-[#A8A29E] font-mono hidden md:inline font-bold">Portail Cuisine & Finances :</span>
            
            <button
              onClick={() => handleAuthorizeView("cook")}
              className={`px-4 py-2 font-mono text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 border font-bold ${
                currentView === "cook"
                  ? "bg-amber-400/10 text-amber-400 border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.1)] font-bold"
                  : "bg-[#0A0A0B]/40 text-stone-400 border-gold/10 hover:border-gold/30 hover:text-stone-200"
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              👨‍🍳 Cuisiniers
            </button>

            <button
              onClick={() => handleAuthorizeView("accountant")}
              className={`px-4 py-2 font-mono text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 border font-bold ${
                currentView === "accountant"
                  ? "bg-blue-400/10 text-blue-400 border-blue-400/30 shadow-[0_0_15px_rgba(96,165,250,0.1)] font-bold"
                  : "bg-[#0A0A0B]/40 text-stone-400 border-gold/10 hover:border-gold/30 hover:text-stone-200"
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              📊 Comptables
            </button>
          </div>
        </div>
      </div>

      {/* CORE VIEWPORT BODY */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 relative z-10">
        
        {/* VIEW 1: CLIENT FOOD CATALOGUE */}
        {currentView === "client-menu" && (
          <>
            {/* HERO TITLE */}
            <section className="pt-10 pb-4 text-center px-4 relative">
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-gold/20 text-[10px] tracking-[0.2em] uppercase bg-gold/5 text-gold font-sans font-medium">
                  <Sparkles className="w-3 h-3 text-gold" />
                  Gastronomie généreuse & produits d'exception
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif italic text-[#E2E2E2] tracking-tight leading-tight">
                  Chez <span className="text-gold font-serif italic font-medium">Chef Dogbe Komla Jean Claude</span>
                </h1>
                <p className="text-[#E2E2E2]/65 text-xs sm:text-sm tracking-[0.1em] uppercase max-w-xl mx-auto leading-relaxed">
                  Parcourez notre collection du jour accompagnée de nos vins d'exception. <strong className="text-gold font-medium">Survolez</strong> pour étaler l'éventail d'ardoise, <strong className="text-gold font-medium">cliquez</strong> sur un plat pour commander.
                </p>
              </div>
            </section>

            {/* GSAP CAROUSEL PORTAL */}
            <section className="relative overflow-hidden mb-8" id="gsap-fan-carousel-section">
              <SocialCards cards={carouselCards} />
            </section>

            {/* CATEGORIZED MENU SECTION */}
            <section className="py-16 border-t border-gold/10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4 mb-12">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-mono block font-bold">La Table du Chef</span>
                  <h2 className="text-2xl md:text-3xl font-serif italic text-[#E2E2E2] mt-1">Notre Ardoise Secrète</h2>
                </div>

                {/* Filter pills */}
                <div className="flex flex-wrap gap-2">
                  {["Tous", "Entrée", "Plat", "Dessert", "Boisson"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-5 py-2.5 text-[10px] uppercase tracking-widest font-mono font-medium transition-all cursor-pointer border ${
                        activeCategory === cat 
                          ? "bg-gold text-royal-dark border-gold font-bold shadow-[0_0_20px_rgba(212,175,55,0.15)]" 
                          : "bg-[#121214] hover:bg-gold/10 text-stone-400 border-gold/10"
                      }`}
                    >
                      {cat === "Tous" ? "Toute la carte" : cat === "Boisson" ? "Vins & Boissons" : `${cat}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Grid Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredMeals.map((meal) => {
                  const isFav = favorites.includes(meal.id);
                  return (
                    <div 
                      key={meal.id} 
                      className="group bg-[#121214] border border-gold/10 hover:border-gold/30 rounded-xl overflow-hidden shadow-lg hover:shadow-[0_0_35px_rgba(212,175,55,0.12)] transition-all duration-300 flex flex-col justify-between cursor-pointer"
                      onClick={() => setSelectedMeal(meal)}
                      id={`meal-card-${meal.id}`}
                    >
                      <div>
                        {/* Portrait photo */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#0A0A0B]">
                          <img 
                            src={meal.imgUrl} 
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            alt={meal.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent" />
                          
                          {/* Time Counter Badge */}
                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-mono font-bold bg-[#0A0A0B]/80 backdrop-blur-md text-gold border border-gold/20">
                            <Clock className="w-3 h-3 text-gold" />
                            {meal.preparationTime} Min
                          </span>

                          {/* Favorite floating toggler */}
                          <button 
                            onClick={(e) => toggleFavorite(meal.id, e)}
                            className="absolute top-3 right-3 p-1.5 bg-[#0A0A0B]/80 backdrop-blur-md text-stone-400 hover:text-gold hover:bg-gold/10 rounded-full border border-gold/10 transition-all cursor-pointer"
                            id={`fav-btn-${meal.id}`}
                            aria-label="Add to favorites"
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-gold text-gold" : ""}`} />
                          </button>

                          {/* Chef Special ribbon/badge */}
                          {meal.isChefSpecial && (
                            <span className="absolute top-3 left-3 bg-gold text-[#0A0A0B] text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 shadow-md font-sans">
                              Maison
                            </span>
                          )}
                        </div>

                        {/* Body textuals */}
                        <div className="p-5">
                          <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-gold font-bold">{meal.category}</span>
                          <h3 className="text-sm font-semibold text-stone-100 transition-colors group-hover:text-gold mt-1 font-serif italic line-clamp-1">{meal.name}</h3>
                          <p className="text-[11px] text-stone-400 mt-2 line-clamp-2 leading-relaxed h-8">{meal.description}</p>
                          
                          <div className="flex gap-1.5 mt-3 pt-3 border-t border-gold/5">
                            {meal.tags.map((tag, idx) => (
                              <span key={idx} className="text-[9px] font-mono text-stone-350 bg-[#0A0A0B] px-2 py-0.5 border border-gold/5">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Footer price control formatted correctly in Franc CFA with Table Order capacity */}
                      <div className="p-5 pt-0 mt-3 text-xs space-y-3 border-t border-gold/5 pt-4">
                        <div className="flex justify-between items-center bg-transparent">
                          <span className="font-mono font-extrabold text-gold text-sm">{formatPrice(meal.price)}</span>
                          <span className="text-[10px] tracking-widest uppercase text-[#E2E2E2]/60 font-sans font-medium">
                            La Carte d'Exception
                          </span>
                        </div>

                        {/* Interactive Direct Table ordering block */}
                        <div className="flex gap-2 items-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex-1 flex items-center gap-1.5 bg-[#0A0A0B] border border-gold/15 rounded px-2 py-1.5 focus-within:border-gold transition-colors">
                            <span className="text-[9px] text-stone-500 font-mono font-bold shrink-0">TABLE:</span>
                            <input 
                              type="text"
                              value={cardTableNumbers[meal.id] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCardTableNumbers(prev => ({ ...prev, [meal.id]: val }));
                              }}
                              placeholder="ex: 5"
                              className="w-full text-xs font-mono bg-transparent text-gold outline-none border-none text-center font-bold"
                            />
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const tableNum = cardTableNumbers[meal.id];
                              if (!tableNum || !tableNum.trim()) {
                                alert("Veuillez saisir votre Numéro de Table sur la carte avant de commander.");
                                return;
                              }
                              // Trigger direct cart addition + skip to checkout!
                              handleAddToCart({ meal, quantity: 1 }, true, tableNum.trim());
                            }}
                            className="bg-gold hover:bg-gold/90 text-royal-dark font-sans text-[10px] uppercase font-bold tracking-wider px-3 py-2 rounded shrink-0 transition-colors flex items-center gap-1"
                            title="Passer la commande"
                          >
                            <span>Commander</span>
                            <ChevronRight className="w-3.5 h-3.5 text-royal-dark stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* WHY CHOOSE L'ARDOISE FEATURES */}
            <section className="bg-[#121214]/50 border-y border-gold/10 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto mb-14 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-mono block font-bold">L'Excellence de Nos Secrets</span>
                  <h2 className="text-2xl md:text-3xl font-serif italic text-[#E2E2E2]">La promesse d'une Signature Culinaire</h2>
                  <p className="text-stone-400 text-xs leading-relaxed max-w-md mx-auto">
                    Chaque plat du jour est élaboré à la commande avec les arrivages les plus tendres et généreux. Zéro compromis sur la richesse.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="text-center p-8 space-y-4 bg-[#121214] border border-gold/10 hover:border-gold/20 hover:shadow-[0_0_25px_rgba(212,175,55,0.04)] transition-all">
                    <div className="w-12 h-12 bg-gold/10 text-gold rounded-full flex items-center justify-center mx-auto border border-gold/20">
                      <ChefHat className="w-5.5 h-5.5" />
                    </div>
                    <h3 className="text-xs font-semibold text-stone-100 uppercase tracking-widest font-mono">Brigade Souveraine</h3>
                    <p className="text-stone-400 text-xs leading-relaxed max-w-xs mx-auto">
                      Des recettes exclusives élaborées par des chefs passionnés de saveurs onctueuses. Des cuissons maîtrisées au beurre moussant.
                    </p>
                  </div>

                  <div className="text-center p-8 space-y-4 bg-[#121214] border border-gold/10 hover:border-gold/20 hover:shadow-[0_0_25px_rgba(212,175,55,0.04)] transition-all">
                    <div className="w-12 h-12 bg-gold/10 text-gold rounded-full flex items-center justify-center mx-auto border border-gold/20">
                      <Award className="w-5.5 h-5.5" />
                    </div>
                    <h3 className="text-xs font-semibold text-stone-100 uppercase tracking-widest font-mono">Sélection Extra-Riche</h3>
                    <p className="text-stone-400 text-xs leading-relaxed max-w-xs mx-auto">
                      Nous sélectionnons uniquement du fromage de producteurs au lait cru, de la crème double AOC de Bresse et de succulents morceaux de Wagyu.
                    </p>
                  </div>

                  <div className="text-center p-8 space-y-4 bg-[#121214] border border-gold/10 hover:border-gold/20 hover:shadow-[0_0_25px_rgba(212,175,55,0.04)] transition-all">
                    <div className="w-12 h-12 bg-gold/10 text-gold rounded-full flex items-center justify-center mx-auto border border-gold/20">
                      <Clock className="w-5.5 h-5.5" />
                    </div>
                    <h3 className="text-xs font-semibold text-stone-100 uppercase tracking-widest font-mono">Écrin Thermique Doré</h3>
                    <p className="text-stone-400 text-xs leading-relaxed max-w-xs mx-auto">
                      Chaque hamburger et plat gratiné est livré dans un fourreau scellé pour préserver l'onctuosité et le coulant des fromages.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* VIEW 2: CLIENT ORDER TRACKING VISUALIZER */}
        {currentView === "client-tracker" && (
          <ClientOrderTracker 
            orders={orders} 
            lastSubmittedOrderId={lastSubmittedOrderId} 
          />
        )}

        {/* VIEW 3: LIVE COOK KITCHEN DISPATCH */}
        {currentView === "cook" && (
          <CookDashboard 
            orders={orders} 
            onUpdateOrderStatus={handleUpdateOrderStatus} 
          />
        )}

        {/* VIEW 4: ANALYTIC ACCOUNTING OVERVIEW */}
        {currentView === "accountant" && (
          <AccountantDashboard 
            orders={orders} 
          />
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-[#0A0A0B] border-t border-gold/10 text-stone-500 text-xs relative z-10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gold rounded-full flex items-center justify-center text-[#0A0A0B] font-bold">
                <span className="font-serif italic text-xs">D</span>
              </div>
              <span className="text-base font-serif italic tracking-widest text-gold text-bold">CHEZ CHEF DOGBE</span>
            </div>
            <p className="text-stone-400 leading-relaxed text-[11px]">
              Chez Chef Dogbe Komla Jean Claude — Votre rendez-vous quotidien de gastronomie riche d'exception. Commandez les plus succulents secrets de la cuisine confort en Franc CFA.
            </p>
          </div>

          <div>
            <h4 className="text-gold uppercase tracking-[0.2em] text-[9px] font-mono mb-4 font-bold">Heures d'ouverture</h4>
            <ul className="space-y-2 text-[11px] text-stone-300">
              <li>Lundi - Vendredi : 12h00 - 15h00</li>
              <li>Samedi - Dimanche : 12h00 - 16h00</li>
              <li className="text-gold font-semibold">• Service Cuisine Grasse Rôtissante Actif</li>
            </ul>
          </div>

          <div>
            <h4 className="text-gold uppercase tracking-[0.2em] text-[9px] font-mono mb-4 font-bold">Contactez la Cuisine</h4>
            <ul className="space-y-2 text-[11px] text-stone-300">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gold" />
                <span>+225 27 22 40 88 11</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-gold" />
                <span>chef-revoltes@gras-sens.ci</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-gold" />
                <span>Zone 4C, Rue Pierre et Marie Curie, Abidjan</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-gold uppercase tracking-[0.2em] text-[9px] font-mono mb-4 font-bold">Arrière-cuisine</h4>
            <p className="text-stone-400 mb-3 text-[11px]">
              Une cuisine de passion animée par de prestigieux chefs cuisiniers et gérée dans la plus grande intégrité financière.
            </p>
            <span className="text-[#A8A29E] font-mono text-[10px] block border border-gold/10 p-2 bg-[#121214] text-center">
              👑 Label Excellence 2026
            </span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gold/10 pt-8 text-center text-[10px] text-stone-600">
          <p>© 2026 GRAS S.A. Tous droits réservés. Gastronomie saine de graisse noble, de cœur de crème d'amour.</p>
        </div>
      </footer>

      {/* DYNAMIC BACKDROP MODALS */}

      {/* 1. MEAL ACTION SPECIFICS DIALOG */}
      <MealDetailModal 
        meal={selectedMeal}
        onClose={() => setSelectedMeal(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 2. BASKET DRAWER WITH SEAMLESS PAYMENTS */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderSubmitted={handleOrderSubmitted}
        initialTableNumber={globalTableNumber}
        initialStep={cartInitialStep}
      />

      {/* 3. TECHNICAL DOCUMENTATION SYSTEM OVERVIEW (SHADCN REQUIREMENTS) */}
      <DeveloperDocModal 
        isOpen={isDocOpen}
        onClose={() => setIsDocOpen(false)}
      />

      {/* 4. STAFF ROLE AUTHENTICATION GATES LOCK BOX SECURITY MODAL */}
      {securityModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-sans">
          <div className="bg-[#121214] border border-gold/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center mx-auto border border-gold/30">
                <Lock className="w-5 h-5 text-gold" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold">Contrôle de Sécurité</h3>
                <p className="text-stone-400 text-xs mt-1.5 leading-relaxed">
                  Vous essayez d'accéder à l'espace {securityModal.targetRole === "cook" ? "cuisinier" : "comptabilité"}. Identifiez-vous :
                </p>
              </div>

              <form onSubmit={handleVerifyAccessCode} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#A8A29E] uppercase tracking-widest font-mono font-bold block text-left">Code d'accès secret</label>
                  <input 
                    type="password"
                    required
                    autoFocus
                    placeholder={securityModal.targetRole === "cook" ? "Astuce: chef ou 1234" : "Astuce: comptable ou 7777"}
                    value={securityModal.pinInput}
                    onChange={(e) => setSecurityModal(prev => ({ ...prev, pinInput: e.target.value, errorMessage: "" }))}
                    className="w-full text-center text-xs font-mono bg-[#0A0A0B] border border-gold/15 rounded-lg py-3 text-gold tracking-widest outline-none focus:border-gold"
                  />
                </div>

                {securityModal.errorMessage && (
                  <div className="p-2 bg-red-400/5 border border-red-400/10 text-[10px] rounded text-red-425 flex items-center gap-1.5 text-left text-red-300">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{securityModal.errorMessage}</span>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <button 
                    type="button"
                    onClick={() => setSecurityModal({ isOpen: false, targetRole: null, pinInput: "", errorMessage: "" })}
                    className="w-1/2 py-2.5 text-xs bg-stone-900 border border-gold/5 text-stone-400 font-mono tracking-widest uppercase rounded hover:text-stone-150 transition-colors cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="w-1/2 py-2.5 text-xs bg-gold hover:bg-gold-hover text-royal-dark font-mono font-extrabold tracking-widest uppercase rounded transition-colors cursor-pointer"
                  >
                    S'identifier
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Floating minimalistic cart indicator when header button is removed but cart has items */}
      {totalCartCount > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-4 bg-gold hover:bg-gold-hover text-royal-dark rounded-full shadow-2xl flex items-center justify-center transition-all animate-bounce cursor-pointer group"
          id="floating-cart-anchor"
        >
          <ShoppingBag className="w-5 h-5 text-royal-dark" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white font-mono text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border border-white">
            {totalCartCount}
          </span>
        </button>
      )}

    </div>
  );
}
