export interface Meal {
  id: string;
  name: string;
  description: string;
  fullDescription: string;
  price: number;
  preparationTime: number; // in minutes
  calories: number;
  rating: number;
  category: "Entrée" | "Plat" | "Dessert" | "Boisson";
  imgUrl: string;
  ingredients: string[];
  allergens: string[];
  tags: string[];
  isChefSpecial?: boolean;
  winePairing?: {
    name: string;
    description: string;
    price: number; // Wine price in Euros (to be formatted consistently with standard rates)
  };
}

export interface CartItem {
  meal: Meal;
  quantity: number;
  customNotes?: string;
  includeWine?: boolean; // user opted for pairing
}

export type PaymentMethod = "Card" | "OrangeMoney" | "Wave" | "MobileMoney" | "Cash";

export interface DeliveryDetails {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  serviceType: "table" | "delivery";
  tableNumber?: string;
}

export type OrderStatus = "received" | "preparing" | "ready";

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  delivery: DeliveryDetails;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  total: number;
  assignedCook?: string;
}
