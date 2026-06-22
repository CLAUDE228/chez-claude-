import React, { useState } from "react";
import { 
  X, ShoppingBag, Trash2, MapPin, CreditCard, Smartphone, Check, 
  Minus, Plus, Loader2, ArrowLeft, Clock, Receipt, Download, RefreshCw 
} from "lucide-react";
import { CartItem, PaymentMethod, DeliveryDetails, Order } from "../types";
import { formatPrice } from "../utils";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOrderSubmitted: (order: Order) => void;
  initialTableNumber?: string;
  initialStep?: "basket" | "delivery" | "payment" | "processing" | "success";
}

type CheckoutStep = "basket" | "delivery" | "payment" | "processing" | "success";

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSubmitted,
  initialTableNumber,
  initialStep
}: CartDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>("basket");
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("Card");
  const [loadingStep, setLoadingStep] = useState("");
  const [authSmsToken, setAuthSmsToken] = useState("");
  const [smsSent, setSmsSent] = useState(false);
  const [enteredSmsCode, setEnteredSmsCode] = useState("");
  const [orderId, setOrderId] = useState("");

  // Form states
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    fullName: "",
    phone: "",
    address: "Table d'Honneur",
    city: "Restaurant (Sur Place)",
    notes: "",
    serviceType: "table", // table by default for in-restaurant clients
    tableNumber: ""
  });

  // Credit Card mock inputs
  const [cardNum, setCardNum] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [countryCode, setCountryCode] = useState("+228");
  const [rawPhoneOnly, setRawPhoneOnly] = useState("");

  // Keep delivery.phone in sync with selected countryCode + local phone number
  React.useEffect(() => {
    const cleanRaw = rawPhoneOnly.replace(/^\+?[0-9\s]+/, "").trim(); // filter out redundant input prefix if pasted
    const localPart = cleanRaw || rawPhoneOnly.trim();
    if (localPart) {
      setDelivery(prev => ({ 
        ...prev, 
        phone: `${countryCode} ${localPart}` 
      }));
    } else {
      setDelivery(prev => ({ ...prev, phone: "" }));
    }
  }, [countryCode, rawPhoneOnly]);

  // Synchronize on open
  React.useEffect(() => {
    if (isOpen) {
      if (initialStep) {
        setStep(initialStep);
      } else {
        setStep("basket");
      }
      if (initialTableNumber) {
        setDelivery(prev => ({
          ...prev,
          tableNumber: initialTableNumber,
          address: `Table N° ${initialTableNumber}`
        }));
      }
    }
  }, [isOpen, initialStep, initialTableNumber]);

  if (!isOpen) return null;

  // Subtotal includes price of suggested wine if selected
  const subtotal = cartItems.reduce((acc, item) => {
    const mealPrice = item.meal.price;
    const winePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
    return acc + (mealPrice + winePrice) * item.quantity;
  }, 0);

  const deliveryFee = (delivery.serviceType === "delivery" && subtotal > 0) ? 3.50 : 0;
  const total = subtotal + deliveryFee;

  const handleNextStep = () => {
    if (step === "basket") {
      if (cartItems.length === 0) return;
      setStep("delivery");
    } else if (step === "delivery") {
      if (delivery.serviceType === "table") {
        if (!delivery.fullName || !delivery.phone || !delivery.tableNumber) {
          alert("Veuillez renseigner votre Nom, Téléphone et votre Numéro de Table.");
          return;
        }
      } else {
        if (!delivery.fullName || !delivery.phone || !delivery.address || !delivery.city) {
          alert("Veuillez remplir tous les champs obligatoires (Nom, Téléphone, Adresse et Ville).");
          return;
        }
      }
      setStep("payment");
    }
  };

  const handleBackStep = () => {
    if (step === "delivery") setStep("basket");
    if (step === "payment") setStep("delivery");
  };

  const handleMockSmsSend = () => {
    if (!delivery.phone) return;
    setSmsSent(true);
    // Generate a random 4-digit verification code
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setAuthSmsToken(code);
    alert(`[Simulateur SMS] Code d'autorisation envoyé au ${delivery.phone} : ${code}`);
  };

  const handleProcessPayment = () => {
    // Basic validations
    if (selectedPayment === "Card") {
      if (!cardNum || !cardExpiry || !cardCvv) {
        alert("Veuillez remplir toutes les informations bancaires.");
        return;
      }
    } else if (selectedPayment === "Wave" || selectedPayment === "OrangeMoney" || selectedPayment === "MobileMoney") {
      if (!smsSent) {
        alert("Veuillez envoyer le code de confirmation SMS pour valider le prélèvement.");
        return;
      }
      if (enteredSmsCode !== authSmsToken) {
        alert("Le code SMS saisi est invalide.");
        return;
      }
    }

    setStep("processing");
    
    // Simulate multi-step secure payment server connection
    const steps = [
      "Initialisation de la transaction sécurisée...",
      selectedPayment === "Card" 
        ? "Interrogation du réseau bancaire Visa/Mastercard (3D Secure)..." 
        : `Tentative de prélèvement sur votre portefeuille ${selectedPayment}...`,
      "Vérification des fonds disponibles...",
      "Génération du reçu de facture numérique...",
      "Commande enregistrée avec succès !"
    ];

    let currentSubStepIdx = 0;
    setLoadingStep(steps[0]);

    const interval = setInterval(() => {
      currentSubStepIdx++;
      if (currentSubStepIdx < steps.length) {
        setLoadingStep(steps[currentSubStepIdx]);
      } else {
        clearInterval(interval);
        // Generate a gourmet order ID
        const generatedOrderId = "L-ARD-" + Math.floor(100000 + Math.random() * 900000);
        setOrderId(generatedOrderId);

        // Assemble precise Order schema for Cook/Accountant dashboards
        const orderRecord: Order = {
          id: generatedOrderId,
          createdAt: new Date().toISOString(),
          status: "received",
          items: cartItems.map(it => ({
            ...it,
            meal: { ...it.meal }
          })),
          delivery: { ...delivery },
          paymentMethod: selectedPayment,
          subtotal,
          deliveryFee,
          total
        };

        // Notify App to add this to the active list
        onOrderSubmitted(orderRecord);
        setStep("success");
      }
    }, 1200);
  };

  const handleDownloadInvoice = () => {
    // Generate simple readable print block in FCFA
    const invoiceContent = `
========================================
             L'ÉVEIL DES SENS - GRAS
         REÇU DE COMMANDE ET FACTURE LÉGALE
========================================
ID de Commande : ${orderId}
Date : ${new Date().toLocaleDateString("fr-FR")}
Service : ${delivery.serviceType === "table" ? `Table N° ${delivery.tableNumber} (Sur Place)` : "Livraison à Domicile"}
Client : ${delivery.fullName}
Téléphone : ${delivery.phone}
${delivery.serviceType === "table" ? `Table : ${delivery.tableNumber}` : `Adresse : ${delivery.address}, ${delivery.city}`}

DÉTAILS DES REPAS :
${cartItems.map(item => {
  const itemWinePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
  const itemTotal = (item.meal.price + itemWinePrice) * item.quantity;
  return `- ${item.meal.name} x${item.quantity} ${item.includeWine ? `(comprenant l'accord vin ${item.meal.winePairing?.name})` : ""} : ${formatPrice(itemTotal)} (Notes: ${item.customNotes || "aucune"})`;
}).join("\n")}

----------------------------------------
Sous-total : ${formatPrice(subtotal)}
Frais : ${delivery.serviceType === "table" ? "Gratuit (Service en Table)" : formatPrice(deliveryFee)}
TOTAL RÉGLÉ : ${formatPrice(total)} (${selectedPayment === "Cash" ? "À régler au serveur/livreur" : "Réglé en ligne"})
----------------------------------------
Mode de Règlement : ${selectedPayment}
Service géré par : Brigade Culinaires d'Exception

Merci de votre confiance et Bon Appétit !
========================================
    `;
    const blob = new Blob([invoiceContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Facture_L_Ardoise_${orderId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetOrder = () => {
    onClearCart();
    setStep("basket");
    setCardNum("");
    setCardExpiry("");
    setCardCvv("");
    setSmsSent(false);
    setEnteredSmsCode("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/85 backdrop-blur-sm animate-fade-in" id="cart-drawer-backdrop" onClick={onClose}>
      <div 
        className="w-full max-w-lg h-full bg-[#121214] border-l border-gold/20 shadow-2xl flex flex-col justify-between text-[#E2E2E2] font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-gold/10 flex justify-between items-center bg-[#0A0A0B]/80">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4.5 h-4.5 text-gold" />
            <h3 className="text-base font-serif italic text-gold font-semibold">
              {step === "basket" && `Mon Panier (${cartItems.length})`}
              {step === "delivery" && "Adresse de Livraison"}
              {step === "payment" && "Moyens de Paiement"}
              {step === "processing" && "Validation Bancaire..."}
              {step === "success" && "Commande Validée !"}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-gold hover:bg-gold/10 rounded-full transition-colors"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body (Content-specific steps) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* STEP 1: BASKET ITEMS REVIEW */}
          {step === "basket" && (
            <>
              {cartItems.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-stone-600 gap-3">
                  <ShoppingBag className="w-12 h-12 stroke-[1.2] text-stone-700" />
                  <p className="text-xs font-mono tracking-wide text-center">Votre panier est encore vide.<br/>Découvrez notre carte éphémère.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item, index) => {
                    const winePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
                    const itemPrice = item.meal.price + winePrice;
                    return (
                      <div key={index} className="flex gap-4 bg-[#0A0A0B] p-4 rounded-xl border border-gold/5 relative group" id={`cart-item-${item.meal.id}`}>
                        <img 
                          src={item.meal.imgUrl} 
                          referrerPolicy="no-referrer"
                          alt={item.meal.name} 
                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0 border border-gold/10" 
                        />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <div>
                              <h4 className="text-xs font-serif italic font-bold text-stone-150">{item.meal.name}</h4>
                              {item.includeWine && item.meal.winePairing && (
                                <span className="block text-[10px] text-gold/90 font-serif italic mt-0.5">
                                  🍷 Avec {item.meal.winePairing.name}
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-bold font-mono text-gold">{formatPrice(itemPrice * item.quantity)}</span>
                          </div>
                          {item.customNotes && (
                            <p className="text-[10px] text-stone-500 italic mt-1 font-sans">
                              « {item.customNotes} »
                            </p>
                          )}
                          <div className="flex justify-between items-center mt-2.5">
                            {/* edit counter stepper */}
                            <div className="flex items-center bg-[#121214] border border-gold/10 rounded-md py-0.5 px-1.5">
                              <button 
                                onClick={() => onUpdateQuantity(item.meal.id, item.quantity - 1)}
                                className="text-stone-400 hover:text-gold px-1 text-xs"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold font-mono px-2 text-gold">{item.quantity}</span>
                              <button 
                                onClick={() => onUpdateQuantity(item.meal.id, item.quantity + 1)}
                                className="text-stone-400 hover:text-gold px-1 text-xs"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            
                            <button 
                              onClick={() => onRemoveItem(item.meal.id)}
                              className="text-stone-500 hover:text-gold p-1 rounded transition-colors"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* STEP 2: DELIVERY DETAILS */}
          {step === "delivery" && (
            <div className="space-y-4 font-sans">
              <p className="text-stone-400 text-xs leading-relaxed">
                Renseignez vos coordonnées de table ou d'adresse de livraison pour la préparation culinaire.
              </p>

              {/* Service Type Tab Selector */}
              <div className="flex gap-2 p-1 bg-[#0A0A0B] border border-gold/15 rounded-lg mb-2">
                <button
                  type="button"
                  onClick={() => setDelivery(prev => ({ 
                    ...prev, 
                    serviceType: "table",
                    address: "Table d'Honneur",
                    city: "Restaurant (Sur Place)"
                  }))}
                  className={`flex-1 py-2 text-center text-xs font-mono font-bold uppercase rounded-md transition-all ${
                    delivery.serviceType === "table" 
                      ? "bg-gold text-[#0A0A0B] shadow" 
                      : "text-stone-400 hover:text-gold"
                  }`}
                >
                  🍽️ Sur Place (Table)
                </button>
                <button
                  type="button"
                  onClick={() => setDelivery(prev => ({ 
                    ...prev, 
                    serviceType: "delivery",
                    address: prev.address === "Table d'Honneur" ? "" : prev.address,
                    city: prev.city === "Restaurant (Sur Place)" ? "" : prev.city
                  }))}
                  className={`flex-1 py-2 text-center text-xs font-mono font-bold uppercase rounded-md transition-all ${
                    delivery.serviceType === "delivery" 
                      ? "bg-gold text-[#0A0A0B] shadow" 
                      : "text-stone-400 hover:text-gold"
                  }`}
                >
                  🛵 En Livraison
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">Votre Nom Complet <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    required
                    value={delivery.fullName}
                    onChange={(e) => setDelivery(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Ex: Jean-Baptiste Koné"
                    className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-3 text-stone-100 placeholder-stone-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1.5 font-mono">Numéro de Téléphone <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-[#0A0A0B] border border-gold/15 focus:border-gold rounded-lg px-2.5 py-3 text-xs text-gold font-mono font-bold outline-none cursor-pointer transition-colors hover:border-gold/30"
                    >
                      <option value="+228">🇹🇬 Togo (+228)</option>
                      <option value="+225">🇨🇮 RCI (+225)</option>
                      <option value="+229">🇧🇯 Bénin (+229)</option>
                      <option value="+221">🇸🇳 Sénégal (+221)</option>
                      <option value="+226">🇧🇫 Burkina (+226)</option>
                      <option value="+223">🇲🇱 Mali (+223)</option>
                      <option value="+227">🇳🇪 Niger (+227)</option>
                      <option value="+237">🇨🇲 Cameroun (+237)</option>
                      <option value="+241">🇬🇦 Gabon (+241)</option>
                      <option value="+33">🇫🇷 France (+33)</option>
                    </select>
                    <input 
                      type="tel"
                      required
                      value={rawPhoneOnly}
                      onChange={(e) => setRawPhoneOnly(e.target.value)}
                      placeholder="Ex: 90 01 02 03"
                      className="flex-1 text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-3 text-stone-100 placeholder-stone-600 outline-none transition-colors"
                    />
                  </div>
                </div>

                {delivery.serviceType === "table" ? (
                  <div>
                    <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">Numéro de Table <span className="text-red-500">*</span></label>
                    <input 
                      type="text"
                      required
                      value={delivery.tableNumber || ""}
                      onChange={(e) => setDelivery(prev => ({ 
                        ...prev, 
                        tableNumber: e.target.value,
                        address: `Table N° ${e.target.value}`
                      }))}
                      placeholder="Saisissez votre numéro de table (ex: 4, 12, Salon Prestige)"
                      className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-3 text-stone-100 placeholder-stone-600 outline-none font-bold font-mono text-gold"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">Adresse de livraison <span className="text-red-500">*</span></label>
                      <input 
                        type="text"
                        required
                        value={delivery.address === "Table d'Honneur" ? "" : delivery.address}
                        onChange={(e) => setDelivery(prev => ({ ...prev, address: e.target.value }))}
                        placeholder="Ex: Rue des Jardins, Immeuble Horizon"
                        className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-3 text-stone-100 placeholder-stone-600 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">Ville <span className="text-red-500">*</span></label>
                        <input 
                          type="text"
                          required
                          value={delivery.city === "Restaurant (Sur Place)" ? "" : delivery.city}
                          onChange={(e) => setDelivery(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="Ex: Abidjan, Dakar..."
                          className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-3 text-[#E2E2E2] outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">Délai estimé</label>
                        <div className="w-full text-xs bg-[#0A0A0B] border border-gold/15 rounded-lg p-3 text-gold font-mono font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-gold animate-pulse" />
                          20 - 30 Min
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-gold uppercase tracking-widest block mb-1 font-mono">{delivery.serviceType === "table" ? "Notes pour le Chef" : "Instructions complémentaires"}</label>
                  <textarea 
                    value={delivery.notes}
                    onChange={(e) => setDelivery(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder={delivery.serviceType === "table" ? "Ex: steak bien cuit, allergie au piment..." : "Ex: maison blanche à portail marron..."}
                    className="w-full text-xs bg-[#0A0A0B] border border-gold/10 focus:border-gold rounded-lg p-2.5 text-stone-100 placeholder-stone-600 h-20 resize-none outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: MOYENS DE PAIEMENT SELECTION */}
          {step === "payment" && (
            <div className="space-y-5 font-sans">
              <div className="bg-[#0A0A0B] p-4 rounded-xl border border-gold/10">
                <div className="flex justify-between text-xs text-stone-400">
                  <span>Destinataire</span>
                  <span className="font-bold text-gold">Chez Chef Dogbe - La Carte d'Exception</span>
                </div>
                <div className="flex justify-between text-xs text-stone-400 mt-1.5">
                  <span>Service</span>
                  <span className="font-bold text-stone-200">
                    {delivery.serviceType === "table" ? `Table N° ${delivery.tableNumber || "Non spécifiée"}` : "Livraison à Domicile"}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-stone-300 font-medium border-t border-gold/5 pt-3 mt-3">
                  <span>Total à régler</span>
                  <span className="font-bold font-mono text-gold">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Informations Client & Table pour Paiement Direct */}
              <div className="bg-[#0A0A0B]/80 p-4 rounded-xl border border-gold/15 space-y-3">
                <h4 className="text-gold text-[10px] font-bold uppercase tracking-wider font-mono">Coordonnées de Commande</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] text-stone-400 uppercase tracking-widest block mb-1 font-mono font-bold">Nom Complet <span className="text-gold">*</span></label>
                    <input 
                      type="text"
                      required
                      value={delivery.fullName}
                      onChange={(e) => setDelivery(prev => ({ ...prev, fullName: e.target.value }))}
                      placeholder="Nom du Client"
                      className="w-full text-xs bg-[#121214] border border-gold/10 focus:border-gold rounded p-2 text-stone-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-stone-400 uppercase tracking-widest block mb-1 font-mono font-bold">Téléphone <span className="text-gold">*</span></label>
                    <div className="flex gap-1.5">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="bg-[#121214] border border-gold/15 focus:border-gold rounded text-[10px] text-gold font-mono font-bold px-1.5 py-2 outline-none cursor-pointer"
                      >
                        <option value="+228">🇹🇬 +228</option>
                        <option value="+225">🇨🇮 +225</option>
                        <option value="+229">🇧🇯 +229</option>
                        <option value="+221">🇸🇳 +221</option>
                        <option value="+226">🇧🇫 +226</option>
                        <option value="+223">🇲🇱 +223</option>
                        <option value="+227">🇳🇪 +227</option>
                        <option value="+237">🇨🇲 +237</option>
                        <option value="+241">🇬🇦 +241</option>
                        <option value="+33">🇫🇷 +33</option>
                      </select>
                      <input 
                        type="tel"
                        required
                        value={rawPhoneOnly}
                        onChange={(e) => setRawPhoneOnly(e.target.value)}
                        placeholder="90 01 02 03"
                        className="w-full text-xs bg-[#121214] border border-gold/10 focus:border-gold rounded p-2 text-stone-100 placeholder-stone-600 outline-none"
                      />
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="text-[9px] text-[#A8A29E] uppercase tracking-widest block mb-1 font-mono font-bold font-mono">Votre Numéro de Table <span className="text-gold">*</span></label>
                  <input 
                    type="text"
                    required
                    value={delivery.tableNumber || ""}
                    onChange={(e) => setDelivery(prev => ({ 
                      ...prev, 
                      tableNumber: e.target.value,
                      address: `Table N° ${e.target.value}`
                    }))}
                    placeholder="Saisissez votre numéro de table (ex: 4)"
                    className="w-full text-xs bg-[#121214] border border-gold/15 focus:border-gold rounded p-2 text-gold font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-semibold text-gold uppercase tracking-[0.15em] mb-3.5 font-mono">Sélectionner un mode de règlement</h4>
                <div className="grid grid-cols-2 gap-2.5">
                  <button 
                    onClick={() => { setSelectedPayment("Card"); setSmsSent(false); }}
                    className={`p-3.5 rounded border flex flex-col items-center gap-1.5 text-center transition-all ${
                      selectedPayment === "Card" 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/15 bg-[#0A0A0B]/45 text-stone-400 hover:border-gold/30"
                    }`}
                  >
                    <CreditCard className="w-4.5 h-4.5 text-gold" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Carte Sûre</span>
                  </button>

                  <button 
                    onClick={() => { setSelectedPayment("Wave"); setSmsSent(false); }}
                    className={`p-3.5 rounded border flex flex-col items-center gap-1.5 text-center transition-all ${
                      selectedPayment === "Wave" 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/15 bg-[#0A0A0B]/45 text-stone-400 hover:border-gold/30"
                    }`}
                  >
                    <Smartphone className="w-4.5 h-4.5 text-blue-400" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Pay via Wave</span>
                  </button>

                  <button 
                    onClick={() => { setSelectedPayment("OrangeMoney"); setSmsSent(false); }}
                    className={`p-3.5 rounded border flex flex-col items-center gap-1.5 text-center transition-all ${
                      selectedPayment === "OrangeMoney" 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/15 bg-[#0A0A0B]/45 text-stone-400 hover:border-gold/30"
                    }`}
                  >
                    <Smartphone className="w-4.5 h-4.5 text-orange-400" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Orange Money</span>
                  </button>

                  <button 
                    onClick={() => { setSelectedPayment("MobileMoney"); setSmsSent(false); }}
                    className={`p-3.5 rounded border flex flex-col items-center gap-1.5 text-center transition-all ${
                      selectedPayment === "MobileMoney" 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/15 bg-[#0A0A0B]/45 text-stone-400 hover:border-gold/30"
                    }`}
                  >
                    <Smartphone className="w-4.5 h-4.5 text-yellow-500" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Mobile Money</span>
                  </button>

                  <button 
                    onClick={() => { setSelectedPayment("Cash"); setSmsSent(false); }}
                    className={`p-3.5 rounded border flex flex-col items-center gap-1.5 text-center col-span-2 transition-all ${
                      selectedPayment === "Cash" 
                        ? "border-gold bg-gold/5 text-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]" 
                        : "border-gold/15 bg-[#0A0A0B]/45 text-stone-400 hover:border-gold/30"
                    }`}
                  >
                    <span className="text-[10px] font-bold font-mono uppercase tracking-widest flex items-center gap-2">
                      💵 Espèces (À la livraison gastronomique)
                    </span>
                  </button>
                </div>
              </div>

              {/* Dynamic Interactive Input form per payment method */}
              <div className="border-t border-gold/5 pt-4 mt-2">
                {selectedPayment === "Card" && (
                  <div className="space-y-3 p-4 bg-[#0A0A0B] rounded border border-gold/10">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-gold text-[10px] font-bold uppercase tracking-wider font-mono">Chiffrement SSL 256 bits</span>
                      <div className="flex gap-1">
                        <span className="w-6 h-4 bg-white/10 rounded-sm" />
                        <span className="w-6 h-4 bg-white/20 rounded-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] text-stone-500 uppercase tracking-widest block mb-1 font-mono">Numéro de carte</label>
                      <input 
                        type="text"
                        maxLength={19}
                        value={cardNum}
                        onChange={(e) => setCardNum(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                        placeholder="4242 4242 4242 4242"
                        className="w-full text-xs font-mono bg-[#121214] border border-gold/10 rounded-lg p-2.5 text-stone-100 outline-none focus:border-gold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] text-stone-500 uppercase tracking-widest block mb-0.5 font-mono">Date d'expiration</label>
                        <input 
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          placeholder="MM/AA"
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full text-xs font-mono bg-[#121214] border border-gold/10 rounded-lg p-2.5 text-stone-100 outline-none focus:border-gold text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-500 uppercase tracking-widest block mb-0.5 font-mono">Code CVV</label>
                        <input 
                          type="password"
                          maxLength={3}
                          value={cardCvv}
                          placeholder="123"
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          className="w-full text-xs font-mono bg-[#121214] border border-gold/10 rounded-lg p-2.5 text-stone-100 outline-none focus:border-gold text-center"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {(selectedPayment === "Wave" || selectedPayment === "OrangeMoney" || selectedPayment === "MobileMoney") && (
                  <div className="space-y-4 p-4 bg-[#0A0A0B] rounded border border-gold/10">
                    <div className="flex justify-between items-center">
                      <span className="text-gold text-[10px] font-bold uppercase tracking-wider font-mono">Portefeuille Mobile {selectedPayment}</span>
                      <span className="text-[8px] tracking-widest bg-red-400/10 text-red-400 px-1.5 py-0.5 rounded font-mono">SIMULATION LIVE</span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs text-stone-400 block leading-relaxed">
                        Pour valider le débit de <span className="text-gold font-mono font-bold">{formatPrice(total)}</span> sur votre compte, nous allons envoyer une demande sur votre téléphone :
                      </span>
                      <div className="flex gap-2">
                        <span className="text-xs bg-[#121214] px-3 py-2.5 rounded border border-gold/5 font-mono text-stone-300 flex-grow">
                          {delivery.phone || "(Renseignez votre téléphone à l'étape précédente)"}
                        </span>
                        <button 
                          onClick={handleMockSmsSend}
                          disabled={!delivery.phone}
                          className="px-3 bg-gold hover:bg-gold/95 font-medium text-xs text-[#0A0A0B] font-mono tracking-widest rounded transition-colors flex-shrink-0 disabled:opacity-50"
                        >
                          {smsSent ? "Renvoyer" : "Déclencher"}
                        </button>
                      </div>
                    </div>

                    {smsSent && (
                      <div className="space-y-2 border-t border-gold/5 pt-3 animate-fade-in">
                        <label className="text-[9px] text-stone-500 uppercase tracking-widest block font-mono">Saisir le Code d'autorisation OTP reçu</label>
                        <div className="flex gap-2">
                          <input 
                            type="text"
                            maxLength={4}
                            value={enteredSmsCode}
                            onChange={(e) => setEnteredSmsCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="Ex: 5741"
                            className="w-full text-center text-sm font-mono bg-[#121214] border border-gold/15 rounded-lg p-2 text-gold tracking-widest font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {selectedPayment === "Cash" && (
                  <div className="p-4 bg-[#0A0A0B] rounded border border-gold/10 text-xs text-stone-400 leading-relaxed space-y-2">
                    <p>
                      🍽️ <strong className="text-stone-200">Règlement au Serveur/Livreur :</strong> Préparez la somme de <span className="text-gold font-mono font-bold">{formatPrice(total)}</span> en espèces ou par transfert d'argent lors de la réception de votre commande.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: PROCESSING TRANSACTION */}
          {step === "processing" && (
            <div className="h-96 flex flex-col items-center justify-center text-center space-y-6 px-4">
              <div className="relative flex items-center justify-center">
                <Loader2 className="w-16 h-16 text-gold animate-spin stroke-[1.5]" />
                <Smartphone className="w-6 h-6 text-gold absolute animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-base font-serif font-bold text-gold animate-pulse">Symphonie sécurisée...</h4>
                <p className="text-stone-400 text-xs max-w-sm tracking-wide font-mono leading-relaxed bg-[#0A0A0B] p-3 rounded-lg border border-gold/10">
                  {loadingStep}
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: ORDER SUCCESS VOUCHER PRINT */}
          {step === "success" && (
            <div className="space-y-6 font-sans py-4">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                  <Check className="w-8 h-8 stroke-[2.5]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-serif italic text-emerald-400 font-bold">Ardoise Enregistrée. Chef en Action !</h4>
                  <p className="text-xs text-stone-400">La brigade s'active sur vos recettes.</p>
                </div>
              </div>

              {/* Simulated Printable Voucher Card */}
              <div className="bg-[#0A0A0B] rounded-xl border border-gold/15 text-stone-300 p-5 shadow-inner relative overflow-hidden font-mono text-xs">
                {/* Visual tear edges */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-repeat-x bg-[linear-gradient(to_right,#000_4px,transparent_4px)] bg-[length:8px_4px]" />
                
                <div className="text-center pb-4 border-b border-gold/5 space-y-1">
                  <h5 className="font-serif italic font-bold text-[13px] text-gold tracking-widest">GRAS - ÉVEIL DES SENS</h5>
                  <p className="text-[9px] text-stone-500">REÇU LUXE - TICKET #{orderId}</p>
                </div>

                <div className="py-4 space-y-2 border-b border-gold/5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-stone-500">DATE :</span>
                    <span className="text-stone-300">{new Date().toLocaleDateString("fr-FR")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">CLIENT :</span>
                    <span className="text-stone-300 truncate max-w-[170px] uppercase">{delivery.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">ADRESSE :</span>
                    <span className="text-stone-300 truncate max-w-[170px]">{delivery.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">REGLEMENT :</span>
                    <span className="text-gold font-bold">{selectedPayment.toUpperCase()}</span>
                  </div>
                </div>

                {/* Items list details */}
                <div className="py-4 space-y-2.5 border-b border-gold/5 text-[11px]">
                  {cartItems.map((item, id) => {
                    const itemWinePrice = (item.meal.winePairing && item.includeWine) ? item.meal.winePairing.price : 0;
                    const itemTotalPrice = (item.meal.price + itemWinePrice) * item.quantity;
                    return (
                      <div key={id} className="space-y-0.5">
                        <div className="flex justify-between items-start">
                          <span className="text-stone-300 max-w-[200px]">
                            {item.meal.name} <span className="text-stone-500">x{item.quantity}</span>
                          </span>
                          <span className="text-[#E2E2E2] font-bold">{formatPrice(itemTotalPrice)}</span>
                        </div>
                        {item.includeWine && item.meal.winePairing && (
                          <div className="text-[9px] text-[#A8A29E] italic pl-2">
                             🍷 Accompagnement : {item.meal.winePairing.name}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 space-y-1.5 text-xs text-right">
                  <div className="flex justify-between">
                    <span className="text-stone-500">SOUS-TOTAL :</span>
                    <span className="text-stone-300">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">SERVICE CULINAIRE :</span>
                    <span className="text-stone-300">{delivery.serviceType === "table" ? "Gratuit (Service en Table)" : formatPrice(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-gold/15 pt-2 text-gold">
                    <span>SOMME TOUTE :</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-1 bg-repeat-x bg-[linear-gradient(to_right,#000_4px,transparent_4px)] bg-[length:8px_4px]" />
              </div>

              {/* Delivery ETA banner */}
              <div className="bg-gold/5 border border-gold/20 rounded-xl p-4 flex gap-3 items-center text-xs">
                <Clock className="w-5 h-5 text-gold shrink-0 animate-pulse" />
                <div>
                  <span className="text-gold font-bold block text-[11px] tracking-widest">EXPÉDITION EN PRESTIGE</span>
                  <span className="text-stone-305">Arrivée estimée dans <strong className="text-gold">35-45 minutes</strong>.</span>
                </div>
              </div>

              {/* Voucher Action Tools */}
              <div className="flex gap-2.5">
                <button 
                  onClick={handleDownloadInvoice}
                  className="w-1/2 py-2.5 text-xs bg-[#121214] hover:bg-gold/10 text-stone-250 border border-gold/20 rounded font-mono tracking-widest uppercase transition-all flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Facture TXT
                </button>
                <button 
                  onClick={handleResetOrder}
                  className="w-1/2 py-2.5 text-xs bg-gold hover:bg-gold/90 text-royal-dark rounded font-mono tracking-widest uppercase transition-all flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  RÉINITIALISER
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Billing breakdown (Only shown in basket/delivery/payment steps) */}
        {step !== "processing" && step !== "success" && (
          <div className="p-5 border-t border-gold/10 bg-[#0A0A0B]/80 space-y-4">
            <div className="space-y-1.5 text-xs font-sans text-stone-400">
              <div className="flex justify-between">
                <span>Détail des plats</span>
                <span className="font-mono text-stone-200">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Frais de service (Livraison / Table)</span>
                <span className="font-mono text-stone-200 font-bold">
                  {deliveryFee === 0 ? "Gratuit" : formatPrice(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-stone-100 border-t border-gold/5 pt-2.5 mt-2">
                <span className="text-stone-300 font-serif">Total de l'Ardoise</span>
                <span className="font-mono text-gold text-lg font-bold">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Stepper buttons */}
            <div className="flex gap-2.5">
              {step !== "basket" && (
                <button 
                  onClick={handleBackStep}
                  className="py-3 px-4 rounded border border-gold/20 hover:bg-gold/10 text-gold transition-colors"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              
              <button 
                onClick={step === "payment" ? handleProcessPayment : handleNextStep}
                disabled={cartItems.length === 0}
                className="flex-grow py-3 px-6 bg-gold hover:bg-gold/95 active:bg-gold-hover disabled:opacity-50 text-royal-dark uppercase tracking-widest text-[11px] font-mono font-extrabold rounded transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                {step === "basket" && "Renseigner la livraison"}
                {step === "delivery" && "Procéder au paiement"}
                {step === "payment" && `Régler ${formatPrice(total)}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
