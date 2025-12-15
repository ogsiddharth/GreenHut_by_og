const menuItems = [
    // --- STARTERS ---
    { 
        id: 1, 
        name: "Paneer Tikka", 
        category: "starters", 
        price: 299, 
        image: "https://images.unsplash.com/photo-1599487488170-da8444dc7dc2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Spiced paneer chunks grilled to perfection.",
        type: "veg" 
    },
    { 
        id: 2, 
        name: "Aloo Tikki Chaat", 
        category: "starters", 
        price: 149, 
        image: "https://images.unsplash.com/photo-1599487488170-da8444dc7dc2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Crispy potato patties with yoghurt and chutneys.",
        type: "veg" 
    },
    { 
        id: 3, 
        name: "Hara Bhara Kabab", 
        category: "starters", 
        price: 249, 
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Healthy spinach and green pea patties.",
        type: "veg" 
    },
    { 
        id: 4, 
        name: "Veg Seekh Kabab", 
        category: "starters", 
        price: 279, 
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Minced vegetables skewered and grilled.",
        type: "veg" 
    },
    { 
        id: 5, 
        name: "Dahi Ke Sholey", 
        category: "starters", 
        price: 229, 
        image: "https://images.unsplash.com/photo-1599487488170-da8444dc7dc2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Bread pockets filled with hung curd and spices.",
        type: "veg" 
    },

    // --- MAIN COURSE ---
    { 
        id: 6, 
        name: "Dal Makhani", 
        category: "main-course", 
        price: 299, 
        image: "https://images.unsplash.com/photo-1585937421612-70a008356f36?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Slow-cooked black lentils with cream and butter.",
        type: "veg" 
    },
    { 
        id: 7, 
        name: "Paneer Butter Masala", 
        category: "main-course", 
        price: 349, 
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Paneer cubes in rich tomato gravy.",
        type: "veg" 
    },
    { 
        id: 8, 
        name: "Kadai Paneer", 
        category: "main-course", 
        price: 349, 
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Paneer cooked with bell peppers and whole spices.",
        type: "veg" 
    },
    { 
        id: 9, 
        name: "Malai Kofta", 
        category: "main-course", 
        price: 329, 
        image: "https://images.unsplash.com/photo-1585937421612-70a008356f36?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Deep fried dumplings in creamy cashew gravy.",
        type: "veg" 
    },
    { 
        id: 10, 
        name: "Mixed Veg Curry", 
        category: "main-course", 
        price: 299, 
        image: "https://images.unsplash.com/photo-1585937421612-70a008356f36?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Seasonal vegetables in spiced curry.",
        type: "veg" 
    },
    { 
        id: 11, 
        name: "Chana Masala", 
        category: "main-course", 
        price: 279, 
        image: "https://images.unsplash.com/photo-1585937421612-70a008356f36?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Spiced chickpea curry, Punjabi style.",
        type: "veg" 
    },

    // --- BREADS ---
    { 
        id: 12, 
        name: "Butter Naan", 
        category: "breads", 
        price: 60, 
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Soft tandoori bread topped with butter.",
        type: "veg" 
    },
    { 
        id: 13, 
        name: "Garlic Naan", 
        category: "breads", 
        price: 75, 
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Naan bread infused with garlic flavor.",
        type: "veg" 
    },
    { 
        id: 14, 
        name: "Tandoori Roti", 
        category: "breads", 
        price: 30, 
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Whole wheat bread baked in clay oven.",
        type: "veg" 
    },
    { 
        id: 15, 
        name: "Lachha Paratha", 
        category: "breads", 
        price: 65, 
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Layered whole wheat bread.",
        type: "veg" 
    },

    // --- DESSERTS ---
    { 
        id: 16, 
        name: "Gulab Jamun", 
        category: "desserts", 
        price: 129, 
        image: "https://images.unsplash.com/photo-1593701478530-bfde71d2a340?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Soft milk solids dumplings in sugar syrup.",
        type: "veg" 
    },
    { 
        id: 17, 
        name: "Rasmalai", 
        category: "desserts", 
        price: 149, 
        image: "https://images.unsplash.com/photo-1593701478530-bfde71d2a340?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Cottage cheese balls in thickened milk.",
        type: "veg" 
    },
    { 
        id: 18, 
        name: "Moong Dal Halwa", 
        category: "desserts", 
        price: 159, 
        image: "https://images.unsplash.com/photo-1593701478530-bfde71d2a340?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Rich lentil pudding with ghee and nuts.",
        type: "veg" 
    },

    // --- BEVERAGES ---
    { 
        id: 19, 
        name: "Masala Chai", 
        category: "beverages", 
        price: 40, 
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Indian spiced tea.",
        type: "veg" 
    },
    { 
        id: 20, 
        name: "Sweet Lassi", 
        category: "beverages", 
        price: 90, 
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Yoghurt based sweet drink.",
        type: "veg" 
    },
    { 
        id: 21, 
        name: "Mango Lassi", 
        category: "beverages", 
        price: 110, 
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", 
        description: "Yoghurt drink with mango pulp.",
        type: "veg" 
    },

    // --- NON-VEG ITEMS (ADDED FOR TESTING) ---
    {
        id: 22,
        name: "Chicken Tikka",
        category: "starters",
        price: 349,
        image: "https://images.unsplash.com/photo-1599487488170-da8444dc7dc2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Spicy grilled chicken chunks.",
        type: "non-veg"
    },
    {
        id: 23,
        name: "Butter Chicken",
        category: "main-course",
        price: 499,
        image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Classic chicken in rich tomato butter gravy.",
        type: "non-veg"
    },
    {
        id: 24,
        name: "Mutton Rogan Josh",
        category: "main-course",
        price: 599,
        image: "https://images.unsplash.com/photo-1585937421612-70a008356f36?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Aromatic Kashmiri mutton curry.",
        type: "non-veg"
    },
    { 
        id: 101, 
        name: "Mushroom Masala", 
        category: "main-course", 
        price: 280, 
        image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=500&q=60", 
        description: "Fresh mushrooms cooked in spicy onion tomato gravy.", 
        type: "veg" 
    }
];