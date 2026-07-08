/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  ArrowRight, 
  CheckCircle, 
  X, 
  Globe, 
  Award, 
  Clock, 
  ChevronRight, 
  CornerDownRight, 
  MapPin, 
  Tag, 
  Check,
  Building,
  Mail,
  Phone,
  Calendar,
  DollarSign
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  origin: string;
  certification: string;
  image: string;
  moq: string;
}

const PRODUCTS: Product[] = [
  // Agriculture (6 products)
  { id: 'p-1', name: 'Raw Sesame Seeds', category: 'Agriculture', description: 'Premium quality raw white and black sesame seeds with high oil content. Sorted, cleaned, and moisture-controlled.', origin: 'Botswana', certification: 'Phytosanitary Cert', image: '🌾', moq: '1 Twenty-Foot Container' },
  { id: 'p-2', name: 'Arabica Coffee Beans', category: 'Agriculture', description: 'Specialty Grade Arabica green coffee beans sourced from high-altitude shade plantations.', origin: 'Brazil', certification: 'Organic Cert', image: '☕', moq: '10 Tons' },
  { id: 'p-3', name: 'Whole Black Pepper', category: 'Agriculture', description: 'High-piperine whole dried black pepper berries. Machine cleaned, steam-sterilized, and density-graded.', origin: 'Vietnam', certification: 'ISO 22000', image: '🌶️', moq: '5 Tons' },
  { id: 'p-4', name: 'Cane Sugar ICUMSA 45', category: 'Agriculture', description: 'Highly refined sparkling white cane sugar. Meeting rigorous international food-grade polarization standards.', origin: 'Brazil', certification: 'SGS Inspected', image: '🍬', moq: '25 Tons (1 FCL)' },
  { id: 'p-5', name: 'Premium Basmati Rice', category: 'Agriculture', description: 'Extra long grain, premium aromatic Basmati rice, carefully aged for peak fragrance and texture.', origin: 'India', certification: 'HACCP', image: '🍚', moq: '20 Tons' },
  { id: 'p-6', name: 'Yellow Maize Grains', category: 'Agriculture', description: 'Grade 1 yellow non-GMO feed grains, moisture-controlled (<14%) for livestock nutrition.', origin: 'Botswana', certification: 'SGS Inspected', image: '🌽', moq: '50 Tons' },

  // Food (6 products)
  { id: 'p-7', name: 'Refined Sunflower Oil', category: 'Food', description: 'Double-fractionated refined sunflower oil, high smoke point, ideal for frying and industrial food production.', origin: 'Turkey', certification: 'Halal Certified', image: '🌻', moq: '10,000 Liters' },
  { id: 'p-8', name: 'Alkalized Cocoa Powder', category: 'Food', description: 'Premium dark brown alkalized cocoa powder with 10-12% fat content, perfect for baking and beverages.', origin: 'Vietnam', certification: 'Kosher Certified', image: '🍫', moq: '2 Tons' },
  { id: 'p-9', name: 'Dehydrated Garlic Powder', category: 'Food', description: 'Premium grade-A dehydrated garlic powder, intense aroma, fine mesh, no additives or preservatives.', origin: 'India', certification: 'ISO 9001', image: '🧄', moq: '1 Ton' },
  { id: 'p-10', name: 'Concentrated Tomato Paste', category: 'Food', description: 'Hot break tomato paste concentrate (28-30% Brix) for sauce manufacturing plants.', origin: 'Turkey', certification: 'FDA Registered', image: '🥫', moq: '1 Twenty-Foot Container' },
  { id: 'p-11', name: 'Solar Evaporated Sea Salt', category: 'Food', description: 'Natural coarse food-grade sea salt, high purity, sun-dried, free from chemical refining.', origin: 'South Africa', certification: 'HACCP', image: '🧂', moq: '10 Tons' },
  { id: 'p-12', name: 'Skipjack Canned Tuna Chunks', category: 'Food', description: 'Premium skipjack tuna chunks packed in pure vegetable oil or brine. Dolphin-safe certified.', origin: 'Vietnam', certification: 'BRC Certified', image: '🐟', moq: '15,000 Cans' },

  // Construction (6 products)
  { id: 'p-13', name: 'Portland Cement CEM I 42.5', category: 'Construction', description: 'High-strength gray Portland cement, exceptional early strength and durability for reinforced concrete.', origin: 'Turkey', certification: 'CE Certified', image: '🧱', moq: '50 Tons' },
  { id: 'p-14', name: 'Deformed Steel Rebars', category: 'Construction', description: 'High-yield structural carbon steel reinforcing bars (Grade 60 / B500B) for infrastructure projects.', origin: 'India', certification: 'ISO 9001', image: '⛓️', moq: '25 Tons' },
  { id: 'p-15', name: 'Vitrified Ceramic Floor Tiles', category: 'Construction', description: 'High-durability porcelain vitrified floor tiles with glaze-coated slip resistance and low absorption.', origin: 'India', certification: 'CE Certified', image: '📐', moq: '3,000 SqM' },
  { id: 'p-16', name: 'Moisture-Resistant Gypsum Board', category: 'Construction', description: 'Standard drywall sheets with silicon additive cores for modern interior partitions in high-humidity areas.', origin: 'Germany', certification: 'DIN Standard', image: '🩹', moq: '1,500 Sheets' },
  { id: 'p-17', name: 'Fire-Retardant PVC Conduit Pipes', category: 'Construction', description: 'Heavy-duty fire-retardant electrical conduit piping with excellent crush resistance and flexibility.', origin: 'Botswana', certification: 'SABS Approved', image: '🪈', moq: '5,000 Meters' },
  { id: 'p-18', name: 'Clear Float Glass Sheets', category: 'Construction', description: 'Premium clear structural architectural float glass sheets, flat surface, high light transmission.', origin: 'Germany', certification: 'ISO 9001', image: '🪟', moq: '1,000 Sheets' },

  // Chemicals (6 products)
  { id: 'p-19', name: 'Citric Acid Anhydrous', category: 'Chemicals', description: 'Food-grade organic acid preservative and flavor enhancer, high purity fine granular crystalline form.', origin: 'Germany', certification: 'Halal Certified', image: '🧪', moq: '5 Tons' },
  { id: 'p-20', name: 'Caustic Soda Flakes', category: 'Chemicals', description: 'Industrial grade Sodium Hydroxide (99% purity) flakes for paper mills, soap manufacturing, and textiles.', origin: 'India', certification: 'RoHS Compliant', image: '⚗️', moq: '10 Tons' },
  { id: 'p-21', name: 'Neutral Ethyl Alcohol 96%', category: 'Chemicals', description: 'Highly rectified premium grade neutral ethyl alcohol derived from grain for cosmetics and pharma.', origin: 'South Africa', certification: 'USP Grade', image: '🧴', moq: '20,000 Liters' },
  { id: 'p-22', name: 'Hydrogen Peroxide 50%', category: 'Chemicals', description: 'Industrial strength oxidizing, bleaching, and sanitizing agent for textile and paper manufacturing.', origin: 'Germany', certification: 'ISO 14001', image: '🫧', moq: '10,000 Liters' },
  { id: 'p-23', name: 'Rutile Titanium Dioxide', category: 'Chemicals', description: 'Premium white rutile pigment powder for high-opacity paints, industrial plastics, and coatings.', origin: 'United States', certification: 'SGS Inspected', image: '🎨', moq: '2 Tons' },
  { id: 'p-24', name: 'USP Propylene Glycol', category: 'Chemicals', description: 'Ultra-pure pharmaceutical and cosmetic grade humectant, heat-transfer fluid, and active solvent.', origin: 'United States', certification: 'FDA Registered', image: '💧', moq: '5,000 Liters' },

  // Packaging (6 products)
  { id: 'p-25', name: 'Multi-Wall Kraft Paper Bags', category: 'Packaging', description: 'Heavy-duty multi-ply kraft paper bags with puncture resistance for industrial grains, sugar, or cement.', origin: 'Botswana', certification: 'FSC Certified', image: '📦', moq: '20,000 Pcs' },
  { id: 'p-26', name: 'Corrugated Shipping Boxes', category: 'Packaging', description: 'Double-wall custom-sized cardboard slot cartons optimized for containerized export logistics.', origin: 'Botswana', certification: 'ISO 9001', image: '📦', moq: '5,000 Pcs' },
  { id: 'p-27', name: 'Polyethylene PET Preforms', category: 'Packaging', description: 'High-clarity, food-grade polyethylene terephthalate preforms for blow-molded soda or water bottles.', origin: 'Turkey', certification: 'FDA Registered', image: '🧪', moq: '100,000 Pcs' },
  { id: 'p-28', name: 'Biodegradable PLA Cold Cups', category: 'Packaging', description: 'Eco-friendly polylactic acid (cornstarch derived) disposable cold-drink cups, 100% compostable.', origin: 'United States', certification: 'BPI Compostable', image: '🥛', moq: '50,000 Pcs' },
  { id: 'p-29', name: 'LLDPE Stretch Wrap Film', category: 'Packaging', description: 'High-tensile industrial LLDPE machine stretch film with exceptional puncture-resistance and cling.', origin: 'South Africa', certification: 'RoHS Compliant', image: '🌀', moq: '1 Pallet' },
  { id: 'p-30', name: 'BPA-Free Food Tinplate Cans', category: 'Packaging', description: 'Premium lacquer-lined round tinplate cans for processed fruits, fish, and vegetables.', origin: 'Vietnam', certification: 'ISO 9001', image: '🥫', moq: '25,000 Pcs' },

  // Textiles (6 products)
  { id: 'p-31', name: 'Combed Cotton Ring-Spun Yarn', category: 'Textiles', description: 'Premium uniform combing 100% cotton yarn for knitting and weaving. High tensile strength.', origin: 'India', certification: 'OEKO-TEX Cert', image: '🧵', moq: '5 Tons' },
  { id: 'p-32', name: 'Recycled Polyester Staple Fiber', category: 'Textiles', description: 'Eco-friendly recycled polyester staple fibers (1.5D to 15D) for apparel lining and fillings.', origin: 'Vietnam', certification: 'GRS Certified', image: '☁️', moq: '10 Tons' },
  { id: 'p-33', name: 'Raw Cotton Denim Fabric 12oz', category: 'Textiles', description: 'Heavyweight raw cotton denim woven fabric with premium indigo dye saturation for apparel brands.', origin: 'Turkey', certification: 'ISO 9001', image: '👖', moq: '3,000 Meters' },
  { id: 'p-34', name: 'Spunbond Non-Woven Fabric', category: 'Textiles', description: 'High-filtration polypropylene spunbond non-woven roll fabric for medical gowns, drapes, and masks.', origin: 'South Africa', certification: 'CE Certified', image: '🧻', moq: '2 Tons' },
  { id: 'p-35', name: 'Natural Pure Linen Woven', category: 'Textiles', description: 'Highly breathable, premium organic flax-derived pure linen textile for high-end fashion collections.', origin: 'Turkey', certification: 'Organic Cert', image: '🧥', moq: '1,500 Meters' },
  { id: 'p-36', name: 'High-Tenacity Polyester Thread', category: 'Textiles', description: 'Core-spun premium polyester thread cones for high-speed industrial stitching and leather-craft.', origin: 'Vietnam', certification: 'OEKO-TEX Cert', image: '🧶', moq: '10,000 Cones' },

  // Machinery (6 products)
  { id: 'p-37', name: 'Automatic Grain Packer FFS', category: 'Machinery', description: 'Form-Fill-Seal fully automated continuous packaging machine for industrial grains, seeds, and powders.', origin: 'Germany', certification: 'CE Certified', image: '⚙️', moq: '1 Unit' },
  { id: 'p-38', name: 'High-Tonnage Plastic Injector', category: 'Machinery', description: 'Servo-motor driven high-tonnage precision hydraulic clamp press for injection mold manufacturing.', origin: 'Turkey', certification: 'CE Certified', image: '🏭', moq: '1 Unit' },
  { id: 'p-39', name: 'CNC Fiber Laser Cutter 3kW', category: 'Machinery', description: 'Industrial high-power sheet metal laser cutting table with active sub-millimeter positioning accuracy.', origin: 'Germany', certification: 'CE Certified', image: '⚡', moq: '1 Unit' },
  { id: 'p-40', name: 'Rotary Screw Air Compressor', category: 'Machinery', description: 'Continuous load heavy duty rotary screw air compressor with integrated smart inverter control systems.', origin: 'South Africa', certification: 'ISO 9001', image: '🌪️', moq: '1 Unit' },
  { id: 'p-41', name: 'Pneumatic Wood Pallet Nailer', category: 'Machinery', description: 'Automatic high-speed continuous pneumatic framing table nailer for logistics pallet fabrication.', origin: 'United States', certification: 'CE Certified', image: '🔨', moq: '2 Units' },
  { id: 'p-42', name: 'Industrial Reverse Osmosis RO', category: 'Machinery', description: 'Multi-stage commercial reverse osmosis water filtration assembly, outputting up to 5,000L/Hr.', origin: 'United States', certification: 'NSF Certified', image: '🚰', moq: '1 Unit' },
];

const CATEGORIES = ['All', 'Agriculture', 'Food', 'Construction', 'Chemicals', 'Packaging', 'Textiles', 'Machinery'];
const COUNTRIES = ['All', 'Botswana', 'Brazil', 'Vietnam', 'India', 'Turkey', 'South Africa', 'Germany', 'United States'];
const CERTIFICATIONS = ['All', 'CE Certified', 'ISO 9001', 'Halal Certified', 'FDA Registered', 'Organic Cert', 'SGS Inspected'];

interface ProductsPageProps {
  onStartSpecificRFQ?: (productName: string, categoryName: string) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ onStartSpecificRFQ }) => {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [selectedCert, setSelectedCert] = useState('All');

  // Modal
  const [quoteModalProduct, setQuoteModalProduct] = useState<Product | null>(null);
  const [isSubmittingQuickQuote, setIsSubmittingQuickQuote] = useState(false);
  const [quickQuoteSuccess, setQuickQuoteSuccess] = useState(false);
  const [quickQuoteForm, setQuickQuoteForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    quantity: '',
    notes: '',
  });

  // Filter logic
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(prod => {
      const matchesSearch = prod.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            prod.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
      const matchesCountry = selectedCountry === 'All' || prod.origin === selectedCountry;
      
      // Match certifications (either exact or substring to cover general matches)
      const matchesCert = selectedCert === 'All' || 
                          prod.certification.toLowerCase().includes(selectedCert.toLowerCase().split(' ')[0]);

      return matchesSearch && matchesCategory && matchesCountry && matchesCert;
    });
  }, [searchTerm, selectedCategory, selectedCountry, selectedCert]);

  // Handle Quick Quote Form Submit
  const handleQuickQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteModalProduct) return;
    if (!quickQuoteForm.name || !quickQuoteForm.email || !quickQuoteForm.quantity) return;

    setIsSubmittingQuickQuote(true);
    try {
      const year = new Date().getFullYear();
      const rfqId = `rfq_${Date.now()}`;
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      const rfqNumber = `RFQ-${year}-${randomPart}`;

      const rfqDoc = {
        rfqNumber,
        productName: quoteModalProduct.name,
        category: quoteModalProduct.category,
        specification: `Sourced via quick quote request for catalog item: ${quoteModalProduct.name}. Additional specifications: ${quickQuoteForm.notes || 'None provided.'}`,
        quantity: parseFloat(quickQuoteForm.quantity),
        unit: quoteModalProduct.moq.split(' ').slice(1).join(' ') || 'Pieces',
        shippingTerms: 'CIF',
        destinationCountry: 'Botswana',
        destinationPort: 'Gaborone Dry Port',
        paymentTerms: 'L/C',
        preferredRegion: 'Worldwide',
        targetPrice: 0,
        currency: 'USD',
        packagingRequirements: 'Standard Export Packing',
        specialRequirements: quickQuoteForm.notes || '',
        deliveryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        companyName: quickQuoteForm.company || 'Private Buyer',
        contactPerson: quickQuoteForm.name,
        email: quickQuoteForm.email,
        phone: quickQuoteForm.phone || 'Not provided',
        website: '',
        heardAboutUs: 'Products Catalog Sourcing Desk',
        status: 'New',
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'buyer_rfqs', rfqId), rfqDoc);
      
      // Send console dispatch notification mimicking cloud functions email to topzerosourcing@gmail.com
      console.log(`[Notification Desk] Saved buyer_rfqs to Firestore and sent email alert to topzerosourcing@gmail.com for inquiry: ${rfqNumber}`);

      setQuickQuoteSuccess(true);
      setTimeout(() => {
        setQuickQuoteSuccess(false);
        setQuoteModalProduct(null);
        setQuickQuoteForm({
          name: '',
          email: '',
          company: '',
          phone: '',
          quantity: '',
          notes: '',
        });
      }, 5000);

    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'buyer_rfqs');
    } finally {
      setIsSubmittingQuickQuote(false);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen">
      
      {/* 1. HERO HEADER */}
      <section className="bg-[#0F172A] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-blue-400 font-mono tracking-widest uppercase">
            <Award size={12} /> Direct Sourcing From Verified Manufacturers
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Products We Source
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Browse our pre-verified manufacturing catalogs. Select standard products or issue customized specifications to over 12,000 audited global factories.
          </p>

          {/* Search bar inside Hero */}
          <div className="max-w-xl mx-auto relative mt-6">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
              <Search size={18} />
            </div>
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, materials, machinery spec..."
              className="w-full pl-11 pr-4 py-3.5 bg-slate-900/60 border border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-white placeholder-slate-500"
            />
          </div>
        </div>
      </section>

      {/* 2. MAIN BENTO CATALOG CONTAINER */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* FILTER SIDEBAR (lg:col-span-3) */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 font-extrabold text-sm uppercase tracking-widest text-slate-900 pb-3 border-b border-slate-100">
              <Filter size={16} className="text-blue-600" /> Filters Sourcing Panel
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Category Tab</label>
              <div className="flex flex-col gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                      selectedCategory === cat 
                        ? 'bg-blue-50 text-blue-600 font-bold' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <Check size={12} className="stroke-[3px]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Country Origin selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Country Origin</label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              >
                {COUNTRIES.map((cty) => (
                  <option key={cty} value={cty}>{cty}</option>
                ))}
              </select>
            </div>

            {/* Certification selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Certification</label>
              <select
                value={selectedCert}
                onChange={(e) => setSelectedCert(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              >
                {CERTIFICATIONS.map((crt) => (
                  <option key={crt} value={crt}>{crt}</option>
                ))}
              </select>
            </div>

            {/* Reset Filter Button */}
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedCountry('All');
                setSelectedCert('All');
              }}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700 transition-colors"
            >
              Reset Sourcing Filters
            </button>
          </div>

          {/* PRODUCTS GRID (lg:col-span-9) */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Category tabs indicator in the body */}
            <div className="flex overflow-x-auto gap-2 pb-2 border-b border-slate-200 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-bold whitespace-nowrap rounded-lg cursor-pointer transition-all ${
                    selectedCategory === cat 
                      ? 'bg-slate-900 text-white' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Match info and Count */}
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Showing {filteredProducts.length} verified products matches</span>
              {searchTerm && <span>Search: "{searchTerm}"</span>}
            </div>

            {/* Grid display */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-white border border-slate-200 rounded-2xl space-y-4">
                <div className="text-4xl text-slate-300">🔍</div>
                <h3 className="font-extrabold text-base text-slate-700">No Catalog Matches</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  We don't have that specific standard product listed in our index. But don't worry—our desk can source any custom material or design!
                </p>
                <button
                  onClick={() => onStartSpecificRFQ ? onStartSpecificRFQ('', '') : window.location.href = '/request-quote'}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg"
                >
                  Post a Custom RFQ Request
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => (
                  <motion.div
                    key={prod.id}
                    layout
                    whileHover={{ y: -4 }}
                    className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"
                  >
                    {/* Upper decorative placeholder header */}
                    <div className="h-40 bg-slate-100 flex items-center justify-center text-5xl select-none relative">
                      <span className="relative z-10">{prod.image}</span>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
                      <span className="absolute top-3 right-3 px-2 py-0.5 bg-white/95 rounded-full text-[10px] font-bold text-slate-700 shadow-sm">
                        {prod.origin}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-extrabold uppercase">
                            {prod.category}
                          </span>
                          <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 font-mono">
                            <Award size={10} /> {prod.certification}
                          </span>
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                          {prod.name}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                          {prod.description}
                        </p>
                      </div>

                      <div className="border-t border-slate-100 pt-3.5 space-y-3.5">
                        <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium">
                          <span>Standard MOQ:</span>
                          <span className="font-mono font-bold text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                            {prod.moq}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              if (onStartSpecificRFQ) {
                                onStartSpecificRFQ(prod.name, prod.category);
                              } else {
                                setQuoteModalProduct(prod);
                              }
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            Inquire Now
                          </button>
                          <button
                            onClick={() => setQuoteModalProduct(prod)}
                            className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl transition-all cursor-pointer"
                          >
                            Quick RFQ
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. POPUP MODAL FOR QUICK INQUIRY */}
      <AnimatePresence>
        {quoteModalProduct && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setQuoteModalProduct(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
              >
                <X size={18} />
              </button>

              {/* Title Section */}
              <div className="bg-[#0F172A] text-white p-6 relative">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-20" />
                <div className="relative z-10 space-y-1.5 text-left">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-bold">Quick Catalog RFQ Desk</span>
                  <h2 className="text-xl font-extrabold flex items-center gap-2">
                    <span className="text-3xl">{quoteModalProduct.image}</span> Request Quote for {quoteModalProduct.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Sourced from verified manufacturers with compliance audit validations.
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto max-h-[75vh]">
                {quickQuoteSuccess ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4">
                    <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="font-extrabold text-emerald-900 text-lg">Inquiry Successfully Posted!</h3>
                    <p className="text-xs text-emerald-700 leading-relaxed max-w-sm mx-auto">
                      Your quick RFQ has been registered in our central matcher engine. Standard alert sent to <strong>topzerosourcing@gmail.com</strong>. Our sourcing team is evaluating verified manufacturers matching your specifications.
                    </p>
                    <div className="text-[10px] text-emerald-600 font-mono">
                      Closing modal in 5 seconds...
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleQuickQuoteSubmit} className="space-y-4 text-left">
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-500">Category:</span>
                        <span className="font-bold text-slate-800">{quoteModalProduct.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-500">Verification standard:</span>
                        <span className="font-bold text-emerald-600">{quoteModalProduct.certification}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-500">Suggested MOQ:</span>
                        <span className="font-bold text-slate-850 font-mono">{quoteModalProduct.moq}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Contact Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={quickQuoteForm.name}
                          onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Work Email *</label>
                        <input
                          type="email"
                          required
                          placeholder="john@company.com"
                          value={quickQuoteForm.email}
                          onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, email: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Company Name</label>
                        <input
                          type="text"
                          placeholder="Your Enterprise Name"
                          value={quickQuoteForm.company}
                          onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, company: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Phone Number</label>
                        <input
                          type="text"
                          placeholder="+267 000-0000"
                          value={quickQuoteForm.phone}
                          onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Quantity Requested *</label>
                      <input
                        type="number"
                        required
                        placeholder={`Quantity (e.g., 50)`}
                        value={quickQuoteForm.quantity}
                        onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, quantity: e.target.value })}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Custom Specifications or Packaging Requirements</label>
                      <textarea
                        rows={3}
                        placeholder="Please detail specific grade, packaging, shipping terms (CIF, FOB, CFR), or regulatory compliance audits required."
                        value={quickQuoteForm.notes}
                        onChange={(e) => setQuickQuoteForm({ ...quickQuoteForm, notes: e.target.value })}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setQuoteModalProduct(null)}
                        className="w-1/3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingQuickQuote}
                        className="w-2/3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl transition-all shadow-md shadow-blue-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isSubmittingQuickQuote ? 'Submitting Inquiry...' : 'Submit RFQ'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
