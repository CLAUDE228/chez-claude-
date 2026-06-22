import { Order } from "./types";

/**
 * Converts Euro pricing to Franc CFA (FCFA) using the standard pegged conversion rate of 655.957
 */
export const formatPrice = (euros: number): string => {
  const fcfa = Math.round(euros * 655.957);
  return `${fcfa.toLocaleString("fr-FR")} FCFA`;
};

/**
 * Converts a price from Euro to FCFA as a raw number for analytical operations
 */
export const getPriceInFCFA = (euros: number): number => {
  return Math.round(euros * 655.957);
};

// High-fidelity pre-populated list of gourmet logs for cooks & accountancies (exactly 10 orders)
export const INITIAL_ORDERS: Order[] = [
  {
    id: "AC-1925",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    status: "ready",
    items: [
      {
        meal: {
          id: "m4",
          name: "Filet de Bœuf Rossini d'Exception",
          description: "Tendre cœur de filet de bœuf Angus",
          fullDescription: "Rossini",
          price: 36.00,
          preparationTime: 22,
          calories: 890,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: [],
          winePairing: {
            name: "Châteauneuf-du-Pape Réserve des Célestins",
            description: "Châteauneuf-du-Pape",
            price: 29.00
          }
        },
        quantity: 1,
        includeWine: true
      }
    ],
    delivery: {
      fullName: "Marc-Aurèle Touré",
      phone: "+225 07 45 88 12 00",
      address: "Table d'Honneur N° 5",
      city: "Abidjan Plateau (Sur Place)",
      serviceType: "table",
      tableNumber: "5"
    },
    paymentMethod: "Card",
    subtotal: 65.00, // Rossini (36.00) + Wine (29.00) = 65.00 €
    deliveryFee: 0,
    total: 65.00,
    assignedCook: "Chef Amadou"
  },
  {
    id: "AC-3104",
    createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(), // 1.5 hours ago
    status: "preparing",
    items: [
      {
        meal: {
          id: "m3",
          name: "Le Wagyu Royal Double",
          description: "Bœuf Wagyu d'exception",
          fullDescription: "Wagyu Double",
          price: 28.00,
          preparationTime: 18,
          calories: 1100,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: [],
          isChefSpecial: true
        },
        quantity: 2,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Mata Sylla",
      phone: "+225 07 12 45 99 01",
      address: "Rue 10, Zone Industrielle",
      city: "Abidjan Zone 4",
      serviceType: "delivery"
    },
    paymentMethod: "OrangeMoney",
    subtotal: 56.00, // 28.00 * 2 = 56.00 €
    deliveryFee: 3.50,
    total: 59.50,
    assignedCook: "Chef Brigitte"
  },
  {
    id: "AC-7402",
    createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
    status: "received",
    items: [
      {
        meal: {
          id: "m1",
          name: "L'Os à Moelle Rôti & Truffe",
          description: "Os à moelle grillé au sel de Guérande",
          fullDescription: "Os moelle",
          price: 16.50,
          preparationTime: 14,
          calories: 520,
          rating: 4.9,
          category: "Entrée",
          imgUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: [],
          winePairing: {
            name: "Château Margaux Grand Cru 2015",
            description: "Château Margaux",
            price: 24.50
          }
        },
        quantity: 1,
        includeWine: true
      },
      {
        meal: {
          id: "m7",
          name: "La Brioche Perdue Giga & Caramel",
          description: "Épaisse brioche vanillée rôtie au beurre",
          fullDescription: "Brioche",
          price: 12.50,
          preparationTime: 10,
          calories: 640,
          rating: 4.9,
          category: "Dessert",
          imgUrl: "https://images.unsplash.com/photo-1511018556340-d16986a1c194?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Kofi Amenyo",
      phone: "+225 90 42 15 33",
      address: "Table Club N° 2",
      city: "Abidjan (Sur Place)",
      serviceType: "table",
      tableNumber: "2"
    },
    paymentMethod: "Wave",
    subtotal: 53.50, // Moelle (16.50) + Wine (24.50) + Brioche (12.5) = 53.50 € (prices synchronized properly)
    deliveryFee: 0,
    total: 53.50
  },
  {
    id: "AC-8812",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
    status: "ready",
    items: [
      {
        meal: {
          id: "m3",
          name: "Le Wagyu Royal Double",
          description: "Bœuf Wagyu d'exception",
          fullDescription: "Wagyu Double",
          price: 28.00,
          preparationTime: 18,
          calories: 1100,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 2,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Jean-Eudes Kouassi",
      phone: "+225 07 08 22 11 99",
      address: "Maison 24, Boulevard de la République",
      city: "Abidjan Cocody",
      serviceType: "delivery"
    },
    paymentMethod: "OrangeMoney",
    subtotal: 56.00,
    deliveryFee: 3.50,
    total: 59.50,
    assignedCook: "Chef Brigitte"
  },
  {
    id: "AC-5061",
    createdAt: new Date(Date.now() - 4500000).toISOString(), // ~1 hour 15m ago
    status: "preparing",
    items: [
      {
        meal: {
          id: "m5",
          name: "Crozets Gratinés au Reblochon",
          description: "Pâtes crozets savoyardes au Reblochon",
          fullDescription: "Savoyard Crozets",
          price: 24.50,
          preparationTime: 20,
          calories: 950,
          rating: 4.8,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: [],
          winePairing: {
            name: "Roussette de Savoie Marestel Roussin 2020",
            description: "Chardonnay",
            price: 13.00
          }
        },
        quantity: 1,
        includeWine: true
      }
    ],
    delivery: {
      fullName: "Sona Diop",
      phone: "+225 05 55 90 12 34",
      address: "Table des Gourmands N° 8",
      city: "Abidjan (Sur Place)",
      serviceType: "table",
      tableNumber: "8"
    },
    paymentMethod: "Wave",
    subtotal: 37.50, // 24.50 + 13.00 = 37.50 €
    deliveryFee: 0,
    total: 37.50,
    assignedCook: "Chef Amadou"
  },
  {
    id: "AC-2219",
    createdAt: new Date(Date.now() - 900000).toISOString(), // 15 mins ago
    status: "received",
    items: [
      {
        meal: {
          id: "m6",
          name: "Mac & Cheese au Foie Gras & Cheddar",
          description: "Macaroni crémeux vacherin et foie gras",
          fullDescription: "Mac and cheese",
          price: 31.00,
          preparationTime: 16,
          calories: 820,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      },
      {
        meal: {
          id: "m8",
          name: "Le Mi-Cuit Chocolat Fondant & Sel",
          description: "Cœur coulant chocolat noir intense",
          fullDescription: "Mi-Cuit Chocolat",
          price: 11.50,
          preparationTime: 12,
          calories: 540,
          rating: 4.8,
          category: "Dessert",
          imgUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Dogbe Akouété",
      phone: "+225 07 48 11 25 36",
      address: "Villa 14, Rue des Jardins",
      city: "Abidjan Cocody",
      serviceType: "delivery"
    },
    paymentMethod: "Cash",
    subtotal: 42.50, // 31.00 + 11.50 = 42.50 €
    deliveryFee: 3.50,
    total: 46.00
  },
  {
    id: "AC-9904",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    status: "ready",
    items: [
      {
        meal: {
          id: "m4",
          name: "Filet de Bœuf Rossini d'Exception",
          description: "Tendre cœur de filet de bœuf Angus",
          fullDescription: "Rossini",
          price: 36.00,
          preparationTime: 22,
          calories: 890,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Amadou Gon",
      phone: "+225 01 02 03 04 05",
      address: "Table Présidentielle 11",
      city: "Abidjan (Sur Place)",
      serviceType: "table",
      tableNumber: "11"
    },
    paymentMethod: "Card",
    subtotal: 36.00,
    deliveryFee: 0,
    total: 36.00,
    assignedCook: "Chef Brigitte"
  },
  {
    id: "AC-1120",
    createdAt: new Date(Date.now() - 1200000).toISOString(), // 20 mins ago
    status: "received",
    items: [
      {
        meal: {
          id: "m1",
          name: "L'Os à Moelle Rôti & Truffe",
          description: "Os à moelle grillé au sel de Guérande",
          fullDescription: "Os moelle",
          price: 16.50,
          preparationTime: 14,
          calories: 520,
          rating: 4.9,
          category: "Entrée",
          imgUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 2,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Clarisse Mensah",
      phone: "+225 07 88 44 22 11",
      address: "Table Buffet N° 3",
      city: "Abidjan (Sur Place)",
      serviceType: "table",
      tableNumber: "3"
    },
    paymentMethod: "MobileMoney",
    subtotal: 33.00, // 16.50 * 2 = 33.00 €
    deliveryFee: 0,
    total: 33.00
  },
  {
    id: "AC-4217",
    createdAt: new Date(Date.now() - 3600000 * 2.5).toISOString(), // 2.5 hours ago
    status: "ready",
    items: [
      {
        meal: {
          id: "m3",
          name: "Le Wagyu Royal Double",
          description: "Bœuf Wagyu d'exception",
          fullDescription: "Wagyu Double",
          price: 28.00,
          preparationTime: 18,
          calories: 1100,
          rating: 4.9,
          category: "Plat",
          imgUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 3,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Ibrahim Sanogo",
      phone: "+225 05 60 70 80 90",
      address: "Résidence des Ambassadeurs, Appt 4B",
      city: "Abidjan Cocody",
      serviceType: "delivery"
    },
    paymentMethod: "OrangeMoney",
    subtotal: 84.00, // 28.00 * 3 = 84.00 e
    deliveryFee: 3.50,
    total: 87.50,
    assignedCook: "Chef Amadou"
  },
  {
    id: "AC-6631",
    createdAt: new Date(Date.now() - 2400000).toISOString(), // 40 mins ago
    status: "preparing",
    items: [
      {
        meal: {
          id: "m7",
          name: "La Brioche Perdue Giga & Caramel",
          description: "Épaisse brioche vanillée rôtie au beurre",
          fullDescription: "Brioche",
          price: 12.50,
          preparationTime: 10,
          calories: 640,
          rating: 4.9,
          category: "Dessert",
          imgUrl: "https://images.unsplash.com/photo-1511018556340-d16986a1c194?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      },
      {
        meal: {
          id: "m8",
          name: "Le Mi-Cuit Chocolat Fondant & Sel",
          description: "Cœur coulant chocolat noir intense",
          fullDescription: "Mi-Cuit Chocolat",
          price: 11.50,
          preparationTime: 12,
          calories: 540,
          rating: 4.8,
          category: "Dessert",
          imgUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=800&fit=crop",
          ingredients: [],
          allergens: [],
          tags: []
        },
        quantity: 1,
        includeWine: false
      }
    ],
    delivery: {
      fullName: "Elodie N'Guessan",
      phone: "+225 07 55 66 77 88",
      address: "Table d'Honneur N° 1",
      city: "Abidjan (Sur Place)",
      serviceType: "table",
      tableNumber: "1"
    },
    paymentMethod: "Wave",
    subtotal: 24.00,
    deliveryFee: 0,
    total: 24.00,
    assignedCook: "Chef Marie"
  }
];
