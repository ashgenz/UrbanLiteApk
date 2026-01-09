// src/priceConfig.js

export const UNIT_PRICES = {
  // Cleaning Prices (Standard)
  Monthly: { 
    room: 13, kitchen: 15, hall: 15, toilet: 35, bartan: 1.5,
  },

  // 1. BASE COOKING (Lunch + Dinner)
  Cook_Monthly: {
    p1: 2400,
    p2: 3600,
    p3: 4600,
    per_head_bulk: 1400, // 4+ people = ₹1400/head
  },
  
  // 2. BREAKFAST ADD-ON
  Cook_Breakfast: {
    p1: 800,
    p2: 1050,
    p3: 1300,
    p4: 1700,
    per_head_bulk: 425,
  },

  // 3. BARTAN ADD-ON
  Cook_Bartan: {
    p1: 270,
    p2: 400,
    p3: 540,
    p4: 670,
    per_head_bulk: 170,
  },

  // --- FLAT PACKAGES (Jhadu Pocha) ---
  Cleaning_Monthly: {
    bhk1: 1300,  // 1 BHK / 1 RK
    bhk2: 1700,  // 2 BHK
    bhk3: 2100,  // 3 BHK
    bhk4: 2300,  // 4 BHK
  },
};