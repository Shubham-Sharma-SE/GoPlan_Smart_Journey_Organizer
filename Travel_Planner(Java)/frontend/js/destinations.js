/**
 * Master Tourist Destination Database (22 Iconic Indian Attractions)
 * GoPlan – Smart Journey Organizer
 * Across all 7 project categories with authentic images and verified metadata.
 *
 * All images are served locally from the project directory (frontend/images/destinations/)
 * to guarantee 100% offline reliability, instant loading, and zero rate-limiting / CORS issues.
 */
const INDIAN_DESTINATIONS = [
  {
    id: 1,
    name: "Taj Mahal",
    state: "Uttar Pradesh",
    city: "Agra",
    category: "Historical Places",
    ticketPrice: 50.00,
    visitingDuration: "3-4 hours",
    rating: 4.9,
    reviewsCount: 3840,
    bestSeason: "Oct - Mar",
    image: "images/destinations/taj_mahal.jpg",
    description: "An ivory-white marble mausoleum on the south bank of the Yamuna river, a UNESCO World Heritage site and one of the Seven Wonders of the World, commissioned by Mughal Emperor Shah Jahan in 1632."
  },
  {
    id: 2,
    name: "Red Fort",
    state: "Delhi",
    city: "New Delhi",
    category: "Historical Places",
    ticketPrice: 35.00,
    visitingDuration: "2-3 hours",
    rating: 4.7,
    reviewsCount: 2950,
    bestSeason: "Oct - Mar",
    image: "images/destinations/red_fort.jpg",
    description: "Historic Mughal fortress constructed with red sandstone, representing the pinnacle of Mughal architectural genius, housing imperial pavilions, Diwan-i-Aam, and historic museums."
  },
  {
    id: 3,
    name: "Hawa Mahal",
    state: "Rajasthan",
    city: "Jaipur",
    category: "Historical Places",
    ticketPrice: 50.00,
    visitingDuration: "1-2 hours",
    rating: 4.8,
    reviewsCount: 3120,
    bestSeason: "Oct - Mar",
    image: "images/destinations/hawa_mahal.jpg",
    description: "The iconic Palace of Winds constructed with red and pink sandstone in 1799, featuring 953 intricate jharokhas (casements) designed for royal women to witness street life."
  },
  {
    id: 4,
    name: "Amer Fort",
    state: "Rajasthan",
    city: "Jaipur",
    category: "Historical Places",
    ticketPrice: 100.00,
    visitingDuration: "3-4 hours",
    rating: 4.8,
    reviewsCount: 2680,
    bestSeason: "Oct - Mar",
    image: "images/destinations/amer_fort.jpg",
    description: "Majestic hilltop fort overlooking Maota Lake, famous for Rajput architecture, the glittering Sheesh Mahal (Mirror Palace), Ganesh Pol gate, and grand courtyards."
  },
  {
    id: 5,
    name: "Gateway of India",
    state: "Maharashtra",
    city: "Mumbai",
    category: "Historical Places",
    ticketPrice: 0.00,
    visitingDuration: "1-2 hours",
    rating: 4.6,
    reviewsCount: 4200,
    bestSeason: "Nov - Feb",
    image: "images/destinations/gateway_of_india.jpg",
    description: "An iconic 20th-century Indo-Saracenic basalt arch monument standing gracefully on Mumbai's waterfront facing the Arabian Sea, serving as Mumbai's principal historical landmark."
  },
  {
    id: 6,
    name: "Ajanta Caves",
    state: "Maharashtra",
    city: "Aurangabad",
    category: "Cultural Attractions",
    ticketPrice: 40.00,
    visitingDuration: "Full day",
    rating: 4.9,
    reviewsCount: 2150,
    bestSeason: "Nov - Mar",
    image: "images/destinations/ajanta_caves.jpg",
    description: "Ancient rock-cut Buddhist cave monuments dating from 2nd century BCE to 480 CE, globally renowned for expressive frescoes, painted murals, and religious masterpieces."
  },
  {
    id: 7,
    name: "Ellora Caves",
    state: "Maharashtra",
    city: "Aurangabad",
    category: "Cultural Attractions",
    ticketPrice: 40.00,
    visitingDuration: "Full day",
    rating: 4.9,
    reviewsCount: 2430,
    bestSeason: "Nov - Mar",
    image: "images/destinations/ellora_caves.jpg",
    description: "One of the largest rock-cut Hindu, Buddhist, and Jain cave temple complexes in the world, featuring the breathtaking Kailash Temple carved top-down from a single volcanic cliff."
  },
  {
    id: 8,
    name: "Calangute & Baga Beaches",
    state: "Goa",
    city: "North Goa",
    category: "Beaches",
    ticketPrice: 0.00,
    visitingDuration: "Half day",
    rating: 4.7,
    reviewsCount: 5120,
    bestSeason: "Nov - Apr",
    image: "images/destinations/calangute_beach.jpg",
    description: "Famous golden sand coastline of Goa featuring beach shacks, exciting water sports including parasailing and jet-skiing, evening nightlife, and serene Arabian Sea sunsets."
  },
  {
    id: 9,
    name: "Kerala Backwaters",
    state: "Kerala",
    city: "Alleppey",
    category: "Wildlife and Nature",
    ticketPrice: 150.00,
    visitingDuration: "Full day",
    rating: 4.9,
    reviewsCount: 3340,
    bestSeason: "Sep - Mar",
    image: "images/destinations/kerala_backwaters.jpg",
    description: "A tranquil labyrinth of palm-fringed canals, lagoons, and lakes parallel to the Arabian Sea, famous for traditional eco-friendly thatched houseboats (Kettuvallam)."
  },
  {
    id: 10,
    name: "Munnar Tea Gardens",
    state: "Kerala",
    city: "Munnar",
    category: "Hill Stations",
    ticketPrice: 30.00,
    visitingDuration: "3-4 hours",
    rating: 4.8,
    reviewsCount: 2890,
    bestSeason: "Sep - May",
    image: "images/destinations/munnar_tea_gardens.jpg",
    description: "Picturesque hill station situated at 1,600m in the Western Ghats, renowned for rolling emerald tea plantations, mist-covered valleys, cool climate, and cascading waterfalls."
  },
  {
    id: 11,
    name: "Mysore Palace",
    state: "Karnataka",
    city: "Mysuru",
    category: "Historical Places",
    ticketPrice: 100.00,
    visitingDuration: "2-3 hours",
    rating: 4.8,
    reviewsCount: 3780,
    bestSeason: "Oct - Mar",
    image: "images/destinations/mysore_palace.jpg",
    description: "The historic royal seat of the Kingdom of Mysore, celebrated for Indo-Saracenic grandeur, stained glass ceilings, ornate durbar halls, and breathtaking weekend illumination of 100,000 bulbs."
  },
  {
    id: 12,
    name: "Hampi Monuments",
    state: "Karnataka",
    city: "Vijayanagara",
    category: "Historical Places",
    ticketPrice: 40.00,
    visitingDuration: "Full day",
    rating: 4.9,
    reviewsCount: 2980,
    bestSeason: "Oct - Mar",
    image: "images/destinations/hampi_monuments.jpg",
    description: "UNESCO World Heritage site comprising ruins of the capital of the Vijayanagara Empire, featuring monolithic sculptures, the Stone Chariot at Vijaya Vittala, and surreal boulder hills."
  },
  {
    id: 13,
    name: "Charminar",
    state: "Telangana",
    city: "Hyderabad",
    category: "Historical Places",
    ticketPrice: 25.00,
    visitingDuration: "1-2 hours",
    rating: 4.6,
    reviewsCount: 3410,
    bestSeason: "Oct - Mar",
    image: "images/destinations/charminar.jpg",
    description: "A 16th-century square monument and mosque with four soaring minarets situated in the vibrant heart of Hyderabad, surrounded by bustling bangle markets and Irani chai cafes."
  },
  {
    id: 14,
    name: "Ramoji Film City",
    state: "Telangana",
    city: "Hyderabad",
    category: "Cultural Attractions",
    ticketPrice: 1350.00,
    visitingDuration: "Full day",
    rating: 4.7,
    reviewsCount: 2210,
    bestSeason: "Oct - Mar",
    image: "images/destinations/ramoji_film_city.jpg",
    description: "Guinness World Record holder for the world's largest integrated film studio complex covering 2,000 acres, offering thematic cinematic sets, live stunt shows, and adventure parks."
  },
  {
    id: 15,
    name: "Varanasi Ghats & Ganga Aarti",
    state: "Uttar Pradesh",
    city: "Varanasi",
    category: "Religious Places",
    ticketPrice: 0.00,
    visitingDuration: "2-3 hours",
    rating: 4.9,
    reviewsCount: 4120,
    bestSeason: "Oct - Mar",
    image: "images/destinations/varanasi_ghats.jpg",
    description: "One of the oldest continuously inhabited cities in the world; experience sunrise boat rides along Dashashwamedh Ghat and mesmerizing evening Maha Aarti fire rituals."
  },
  {
    id: 16,
    name: "Golden Temple",
    state: "Punjab",
    city: "Amritsar",
    category: "Religious Places",
    ticketPrice: 0.00,
    visitingDuration: "2-3 hours",
    rating: 5.0,
    reviewsCount: 5600,
    bestSeason: "Oct - Mar",
    image: "images/destinations/golden_temple.jpg",
    description: "Harmandir Sahib, the holiest spiritual sanctuary of Sikhism, gilded with real gold leaf, surrounded by the sacred Amrit Sarovar pond, and offering 24/7 free community langar."
  },
  {
    id: 17,
    name: "Dal Lake & Shikara",
    state: "Jammu and Kashmir",
    city: "Srinagar",
    category: "Hill Stations",
    ticketPrice: 200.00,
    visitingDuration: "2-3 hours",
    rating: 4.8,
    reviewsCount: 3190,
    bestSeason: "Apr - Oct",
    image: "images/destinations/dal_lake.jpg",
    description: "The 'Jewel in the Crown of Kashmir', famous for carved wooden cedar houseboats, colorful floating vegetable and flower markets, and serene Shikara boat rides against snow peaks."
  },
  {
    id: 18,
    name: "Solang Valley",
    state: "Himachal Pradesh",
    city: "Manali",
    category: "Adventure Tourism",
    ticketPrice: 100.00,
    visitingDuration: "Full day",
    rating: 4.7,
    reviewsCount: 2840,
    bestSeason: "Dec - Jun",
    image: "images/destinations/solang_valley.jpg",
    description: "Spectacular alpine adventure valley located 14 km from Manali, offering paragliding, zorbing, winter skiing, snowmobile rides, and the scenic Solang ropeway cable car."
  },
  {
    id: 19,
    name: "Kaziranga National Park",
    state: "Assam",
    city: "Golaghat",
    category: "Wildlife and Nature",
    ticketPrice: 100.00,
    visitingDuration: "4-5 hours",
    rating: 4.8,
    reviewsCount: 1980,
    bestSeason: "Nov - Apr",
    image: "images/destinations/kaziranga.jpg",
    description: "UNESCO World Heritage wildlife sanctuary hosting two-thirds of the world's Great Indian One-Horned Rhinoceros population amidst tall elephant grass and Brahmaputra wetlands."
  },
  {
    id: 20,
    name: "Konark Sun Temple",
    state: "Odisha",
    city: "Puri",
    category: "Historical Places",
    ticketPrice: 40.00,
    visitingDuration: "2-3 hours",
    rating: 4.8,
    reviewsCount: 2340,
    bestSeason: "Oct - Mar",
    image: "images/destinations/konark_sun_temple.jpg",
    description: "A 13th-century Kalinga architectural triumph shaped like a colossal 24-wheeled chariot of Sun God Surya, adorned with intricate stone sundial wheels and erotic carvings."
  },
  {
    id: 21,
    name: "Rishikesh River Rafting",
    state: "Uttarakhand",
    city: "Rishikesh",
    category: "Adventure Tourism",
    ticketPrice: 600.00,
    visitingDuration: "3-4 hours",
    rating: 4.9,
    reviewsCount: 3670,
    bestSeason: "Sep - Jun",
    image: "images/destinations/rishikesh_rafting.jpg",
    description: "The Yoga Capital of the World and India's premier rafting destination, famed for Grade III and IV rapids along the Holy Ganga, cliff jumping, bungee drops, and riverside camps."
  },
  {
    id: 22,
    name: "Meenakshi Amman Temple",
    state: "Tamil Nadu",
    city: "Madurai",
    category: "Religious Places",
    ticketPrice: 0.00,
    visitingDuration: "2-3 hours",
    rating: 4.9,
    reviewsCount: 4520,
    bestSeason: "Oct - Mar",
    image: "images/destinations/meenakshi_temple.jpg",
    description: "Ancient Dravidian temple complex dedicated to Goddess Meenakshi, featuring 14 monumental gopurams (gateway towers) encrusted with thousands of vividly painted stucco deities."
  }
];

// Helper functions for categories and states
function getAllCategories() {
  const cats = new Set(INDIAN_DESTINATIONS.map(d => d.category));
  return Array.from(cats).sort();
}

function getAllStates() {
  const states = new Set(INDIAN_DESTINATIONS.map(d => d.state));
  return Array.from(states).sort();
}
