
import React, { useState } from 'react';
import { ArrowLeft, Search, ShoppingBag, Plus, Minus, MapPin, Clock, Star, Check, Users, Calendar, Package, Truck } from 'lucide-react';
import { Task, TaskType } from '../types';

// Shared Header
const ServiceHeader = ({ title, onBack }: { title: string, onBack: () => void }) => (
  <div className="p-4 border-b border-gray-100 flex items-center space-x-3 bg-white sticky top-0 z-10 shadow-sm">
    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
      <ArrowLeft className="text-gray-600" />
    </button>
    <h2 className="font-bold text-lg text-gray-800">{title}</h2>
  </div>
);

interface ServiceProps {
  onBack: () => void;
  onOrderPlaced: (task: Task) => void;
}

// --- FOOD MODULE ---
export const FoodView = ({ onBack, onOrderPlaced }: ServiceProps) => {
  const [selectedRestaurant, setSelectedRestaurant] = useState<any>(null);
  const [cart, setCart] = useState<{ name: string; price: number; qty: number }[]>([]);

  const restaurants = [
    { id: 1, name: 'Spice Garden', rating: 4.5, time: '30 min', type: 'North Indian', img: 'https://picsum.photos/id/42/100/100', menu: [
        { name: 'Butter Chicken', price: 280 },
        { name: 'Naan', price: 40 },
        { name: 'Paneer Tikka', price: 220 }
    ]},
    { id: 2, name: 'Burger Bistro', rating: 4.2, time: '25 min', type: 'American', img: 'https://picsum.photos/id/163/100/100', menu: [
        { name: 'Cheeseburger', price: 180 },
        { name: 'Fries', price: 90 },
        { name: 'Coke', price: 60 }
    ]},
    { id: 3, name: 'Pizza Paradise', rating: 4.7, time: '40 min', type: 'Italian', img: 'https://picsum.photos/id/292/100/100', menu: [
        { name: 'Margherita', price: 250 },
        { name: 'Pepperoni', price: 350 },
        { name: 'Garlic Bread', price: 120 }
    ]},
  ];

  const addToCart = (item: { name: string; price: number }) => {
    setCart(prev => {
        const existing = prev.find(i => i.name === item.name);
        if (existing) {
            return prev.map(i => i.name === item.name ? { ...i, qty: i.qty + 1 } : i);
        }
        return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (itemName: string) => {
    setCart(prev => prev.map(i => i.name === itemName ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0));
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  const handleCheckout = () => {
    const description = `Food Order from ${selectedRestaurant.name}: ${cart.map(i => `${i.qty}x ${i.name}`).join(', ')}`;
    onOrderPlaced({
        id: `food_${Date.now()}`,
        type: 'FOOD',
        description,
        location: 'Current Location',
        status: 'Queued',
        finalFare: total + 40, // Adding delivery fee
        items: cart.map(c => ({ name: c.name, quantity: c.qty, price: c.price }))
    });
  };

  if (selectedRestaurant) {
      return (
        <div className="flex flex-col h-screen bg-gray-50">
             <ServiceHeader title={selectedRestaurant.name} onBack={() => setSelectedRestaurant(null)} />
             <div className="flex-1 overflow-y-auto p-4 pb-32">
                <div className="bg-white p-4 rounded-xl shadow-sm mb-4 flex gap-4">
                    <img src={selectedRestaurant.img} className="w-20 h-20 rounded-lg object-cover" alt="Res" />
                    <div>
                        <h2 className="font-bold text-xl">{selectedRestaurant.name}</h2>
                        <p className="text-gray-500">{selectedRestaurant.type}</p>
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2 inline-block">{selectedRestaurant.rating} ★ Rating</span>
                    </div>
                </div>
                <h3 className="font-bold text-lg mb-3">Menu</h3>
                <div className="space-y-3">
                    {selectedRestaurant.menu.map((item: any) => {
                        const inCart = cart.find(c => c.name === item.name);
                        return (
                            <div key={item.name} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                                <div>
                                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                                    <p className="text-gray-500">₹{item.price}</p>
                                </div>
                                {inCart ? (
                                    <div className="flex items-center bg-orange-50 rounded-lg border border-orange-200">
                                        <button onClick={() => removeFromCart(item.name)} className="p-2 text-orange-600"><Minus size={16} /></button>
                                        <span className="font-bold text-orange-700 px-2">{inCart.qty}</span>
                                        <button onClick={() => addToCart(item)} className="p-2 text-orange-600"><Plus size={16} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => addToCart(item)} className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg font-bold text-sm hover:bg-orange-200">ADD</button>
                                )}
                            </div>
                        );
                    })}
                </div>
             </div>
             {cart.length > 0 && (
                 <div className="absolute bottom-0 w-full p-4 bg-white border-t border-gray-100 shadow-lg">
                     <button onClick={handleCheckout} className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold shadow-md flex justify-between px-6 hover:bg-orange-700">
                         <span>{cart.reduce((a,b) => a + b.qty, 0)} Items</span>
                         <span>Checkout ₹{total}</span>
                     </button>
                 </div>
             )}
        </div>
      );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <ServiceHeader title="Order Food" onBack={onBack} />
      <div className="p-4 space-y-4 overflow-y-auto">
        <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input className="w-full pl-10 p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Search for dishes or restaurants" />
        </div>
        
        <h3 className="font-bold text-gray-800">Popular Near You</h3>
        {restaurants.map(r => (
          <div key={r.id} onClick={() => setSelectedRestaurant(r)} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex space-x-4 cursor-pointer hover:shadow-md transition-shadow">
             <img src={r.img} className="w-20 h-20 rounded-lg object-cover" alt={r.name} />
             <div className="flex-1">
                <h4 className="font-bold text-gray-900">{r.name}</h4>
                <p className="text-sm text-gray-500">{r.type}</p>
                <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                    <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">{r.rating} ★</span>
                    <span>{r.time}</span>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- GROCERY MODULE ---
export const GroceryView = ({ onBack, onOrderPlaced }: ServiceProps) => {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [cart, setCart] = useState<{ name: string; price: number; qty: number }[]>([]);

    const categories = [
        { name: 'Vegetables', items: [{name: 'Tomato (1kg)', price: 40}, {name: 'Potato (1kg)', price: 30}, {name: 'Onion (1kg)', price: 35}] },
        { name: 'Fruits', items: [{name: 'Apple (1kg)', price: 180}, {name: 'Banana (1 Dozen)', price: 60}] },
        { name: 'Dairy', items: [{name: 'Milk (1L)', price: 50}, {name: 'Curd (500g)', price: 35}, {name: 'Paneer (200g)', price: 90}] },
        { name: 'Bakery', items: [{name: 'Bread', price: 40}, {name: 'Eggs (6pcs)', price: 45}] },
    ];

    const activeItems = selectedCategory ? categories.find(c => c.name === selectedCategory)?.items || [] : [];

    const updateCart = (item: { name: string; price: number }, delta: number) => {
        setCart(prev => {
            const existing = prev.find(i => i.name === item.name);
            if (existing) {
                const newQty = existing.qty + delta;
                if (newQty <= 0) return prev.filter(i => i.name !== item.name);
                return prev.map(i => i.name === item.name ? { ...i, qty: newQty } : i);
            }
            return delta > 0 ? [...prev, { ...item, qty: 1 }] : prev;
        });
    };

    const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const handleCheckout = () => {
        const description = `Grocery Order: ${cart.map(i => `${i.qty}x ${i.name}`).join(', ')}`;
        onOrderPlaced({
            id: `groc_${Date.now()}`,
            type: 'GROCERY',
            description,
            location: 'Home Address',
            status: 'Queued',
            finalFare: total + 20, // Delivery fee
            items: cart.map(c => ({ name: c.name, quantity: c.qty, price: c.price }))
        });
    };

    if (selectedCategory) {
        return (
            <div className="flex flex-col h-screen bg-gray-50">
                 <ServiceHeader title={selectedCategory} onBack={() => setSelectedCategory(null)} />
                 <div className="p-4 grid grid-cols-1 gap-3 overflow-y-auto pb-32">
                     {activeItems.map((item) => {
                         const inCart = cart.find(c => c.name === item.name);
                         return (
                             <div key={item.name} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                                 <div>
                                     <p className="font-bold text-gray-800">{item.name}</p>
                                     <p className="text-sm text-gray-500">₹{item.price}</p>
                                 </div>
                                 <div className="flex items-center gap-3">
                                    {inCart ? (
                                        <>
                                            <button onClick={() => updateCart(item, -1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">-</button>
                                            <span className="font-bold w-4 text-center">{inCart.qty}</span>
                                            <button onClick={() => updateCart(item, 1)} className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700">+</button>
                                        </>
                                    ) : (
                                        <button onClick={() => updateCart(item, 1)} className="px-4 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-sm font-bold">ADD</button>
                                    )}
                                 </div>
                             </div>
                         );
                     })}
                 </div>
                 {cart.length > 0 && (
                     <div className="absolute bottom-0 w-full p-4 bg-white border-t border-gray-100 shadow-lg z-20">
                         <button onClick={handleCheckout} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold shadow-md flex justify-between px-6 hover:bg-green-700">
                             <span>{cart.length} Items</span>
                             <span>Pay ₹{total}</span>
                         </button>
                     </div>
                 )}
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <ServiceHeader title="Fresh Grocery" onBack={onBack} />
            <div className="p-4 grid grid-cols-2 gap-4 overflow-y-auto pb-24">
                {categories.map((cat, i) => (
                    <div key={i} onClick={() => setSelectedCategory(cat.name)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 h-32 cursor-pointer hover:border-green-500 hover:shadow-md transition-all">
                        <ShoppingBag className="text-green-500" size={24} />
                        <span className="font-medium text-gray-700">{cat.name}</span>
                    </div>
                ))}
            </div>
             {cart.length > 0 && (
                <div className="absolute bottom-0 w-full p-4 bg-white border-t border-gray-100">
                    <div onClick={() => setSelectedCategory(categories[0].name)} className="bg-green-600 text-white p-4 rounded-xl flex justify-between items-center shadow-lg cursor-pointer hover:bg-green-700 transition-colors">
                        <span className="font-bold">{cart.reduce((a,b) => a+b.qty,0)} items • ₹{total}</span>
                        <span className="font-bold">View Cart &gt;</span>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- RIDE MODULE ---
export const RideView = ({ onBack, onOrderPlaced }: ServiceProps) => {
    const [destination, setDestination] = useState('');
    const [selectedRide, setSelectedRide] = useState<number | null>(null);
    const [isBooking, setIsBooking] = useState(false);

    const rides = [
        { id: 1, name: 'Auto', price: 140, time: '3 min' },
        { id: 2, name: 'Mini', price: 220, time: '5 min' },
        { id: 3, name: 'Prime', price: 280, time: '8 min' }
    ];

    const handleBooking = () => {
        if (!destination || selectedRide === null) return;
        setIsBooking(true);
        
        setTimeout(() => {
            const ride = rides.find(r => r.id === selectedRide);
            onOrderPlaced({
                id: `ride_${Date.now()}`,
                type: 'RIDE',
                description: `Ride to ${destination} (${ride?.name})`,
                location: `To: ${destination}`,
                status: 'InProgress',
                finalFare: ride?.price || 0,
                estimation: { estimatedDurationMinutes: 25 } as any // Mock
            });
        }, 1500);
    };

    return (
        <div className="flex flex-col h-screen bg-white">
            <ServiceHeader title="Book a Ride" onBack={onBack} />
            <div className="p-4 space-y-4">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <input className="bg-transparent w-full text-gray-900 font-medium focus:outline-none" defaultValue="Current Location" readOnly />
                    </div>
                    <div className="h-px bg-gray-200 ml-5"></div>
                    <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-red-500 rounded-square"></div>
                        <input 
                            className="bg-transparent w-full text-gray-900 font-medium focus:outline-none" 
                            placeholder="Where to?" 
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            autoFocus
                        />
                    </div>
                </div>

                {destination && (
                    <div className="space-y-2 animate-in slide-in-from-bottom-4">
                        <h3 className="font-bold text-gray-800 mt-4">Choose Ride</h3>
                        {rides.map((ride) => (
                            <div 
                                key={ride.id} 
                                onClick={() => setSelectedRide(ride.id)}
                                className={`flex justify-between items-center p-3 border rounded-xl cursor-pointer transition-all ${selectedRide === ride.id ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-100 hover:border-gray-300'}`}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="bg-gray-200 w-12 h-12 rounded-lg flex items-center justify-center">
                                        <span className="text-xs font-bold text-gray-500">IMG</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800">{ride.name}</p>
                                        <p className="text-xs text-gray-500">{ride.time} away</p>
                                    </div>
                                </div>
                                <span className="font-bold text-gray-900">₹{ride.price}</span>
                            </div>
                        ))}

                        <button 
                            onClick={handleBooking}
                            disabled={isBooking || selectedRide === null}
                            className="w-full bg-black text-white py-4 rounded-xl font-bold shadow-lg mt-6 hover:bg-gray-800 transition-colors disabled:opacity-50 flex justify-center"
                        >
                            {isBooking ? 'Finding Driver...' : 'Confirm Booking'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- CATERING MODULE ---
export const CateringView = ({ onBack, onOrderPlaced }: ServiceProps) => {
    const [pax, setPax] = useState<number>(20);
    const [date, setDate] = useState<string>('');
    const [selectedPackage, setSelectedPackage] = useState<number | null>(null);

    const packages = [
        { id: 1, name: 'Office Lunch Box', pricePerPlate: 250, desc: 'North Indian Combo (Roti, 2 Sabzi, Dal, Rice, Sweet)', color: 'bg-orange-50 border-orange-200 text-orange-900' },
        { id: 2, name: 'Birthday Bash', pricePerPlate: 450, desc: 'Snacks + Main Course + Dessert. Includes Cake Table setup.', color: 'bg-purple-50 border-purple-200 text-purple-900' },
        { id: 3, name: 'Premium Buffet', pricePerPlate: 850, desc: 'Full Spread: 3 Starters, 4 Mains, Breads, Biryani, 3 Desserts.', color: 'bg-yellow-50 border-yellow-200 text-yellow-900' }
    ];

    const handleBooking = () => {
        if (!selectedPackage || !date) return;
        const pkg = packages.find(p => p.id === selectedPackage);
        const total = (pkg?.pricePerPlate || 0) * pax;

        onOrderPlaced({
            id: `cat_${Date.now()}`,
            type: 'CATERING',
            description: `Catering: ${pkg?.name} for ${pax} people`,
            location: 'Event Venue',
            scheduledTime: date,
            status: 'Assigned', // Catering usually confirms faster or is pre-verified
            finalFare: total,
            estimation: { estimatedDurationMinutes: 120 } as any // Duration of event
        });
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <ServiceHeader title="Catering Services" onBack={onBack} />
            <div className="p-4 space-y-6 overflow-y-auto pb-24">
                
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Users size={18} className="text-gray-500"/> Event Details
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-500 font-bold uppercase">Guests</label>
                            <input 
                                type="number" 
                                value={pax} 
                                onChange={(e) => setPax(parseInt(e.target.value) || 0)}
                                className="w-full p-2 border border-gray-300 rounded-lg mt-1"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 font-bold uppercase">Date</label>
                            <input 
                                type="datetime-local" 
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-lg mt-1 text-sm"
                            />
                        </div>
                    </div>
                </div>

                <h3 className="font-bold text-gray-800">Select Package</h3>
                <div className="space-y-3">
                    {packages.map(pkg => (
                        <div 
                            key={pkg.id} 
                            onClick={() => setSelectedPackage(pkg.id)}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPackage === pkg.id ? 'border-gray-800 ring-1 ring-gray-800 shadow-md' : 'border-transparent shadow-sm'} ${pkg.color}`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-lg">{pkg.name}</h4>
                                <span className="bg-white/50 px-2 py-1 rounded text-sm font-bold">₹{pkg.pricePerPlate}/plate</span>
                            </div>
                            <p className="text-sm opacity-90">{pkg.desc}</p>
                        </div>
                    ))}
                </div>

                {selectedPackage && (
                     <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-gray-600">Total Estimation</span>
                            <span className="text-2xl font-bold text-gray-900">₹{(packages.find(p => p.id === selectedPackage)?.pricePerPlate || 0) * pax}</span>
                        </div>
                        <button 
                            onClick={handleBooking}
                            disabled={!date}
                            className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-colors disabled:opacity-50"
                        >
                            Request Catering Quote
                        </button>
                     </div>
                )}
            </div>
        </div>
    );
};

// --- PACKAGE DELIVERY MODULE ---
export const PackageView = ({ onBack, onOrderPlaced }: ServiceProps) => {
    const [step, setStep] = useState<1 | 2>(1);
    const [pickup, setPickup] = useState('');
    const [drop, setDrop] = useState('');
    const [itemType, setItemType] = useState('');

    const itemTypes = [
        { id: 'docs', name: 'Documents', icon: <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center text-blue-600">📄</div> },
        { id: 'food', name: 'Food/Tiffin', icon: <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center text-orange-600">🍱</div> },
        { id: 'clothes', name: 'Clothes', icon: <div className="w-8 h-8 bg-pink-100 rounded flex items-center justify-center text-pink-600">👕</div> },
        { id: 'elec', name: 'Electronics', icon: <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center text-gray-600">🔌</div> },
        { id: 'meds', name: 'Medicines', icon: <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center text-green-600">💊</div> },
        { id: 'other', name: 'Other', icon: <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center text-purple-600">📦</div> },
    ];

    const handleBooking = () => {
        onOrderPlaced({
            id: `pkg_${Date.now()}`,
            type: 'PACKAGE',
            description: `Deliver ${itemTypes.find(i => i.id === itemType)?.name || 'Package'}`,
            location: `From: ${pickup} To: ${drop}`,
            status: 'Queued',
            finalFare: 85, // Mock fare
            estimation: { estimatedDurationMinutes: 45 } as any
        });
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <ServiceHeader title="Send Package" onBack={onBack} />
            
            <div className="p-4 flex-1 space-y-6">
                {/* Progress Bar */}
                <div className="flex items-center space-x-2 mb-4">
                    <div className={`h-1 flex-1 rounded ${step >= 1 ? 'bg-indigo-600' : 'bg-gray-200'}`}></div>
                    <div className={`h-1 flex-1 rounded ${step >= 2 ? 'bg-indigo-600' : 'bg-gray-200'}`}></div>
                </div>

                {step === 1 && (
                    <div className="space-y-6 animate-in slide-in-from-right">
                         <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
                            <h3 className="font-bold text-gray-800">Locations</h3>
                            <div className="flex items-center space-x-3">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                <input 
                                    className="bg-transparent w-full text-gray-900 border-b border-gray-100 pb-2 focus:outline-none focus:border-indigo-500 transition-colors" 
                                    placeholder="Pickup Address" 
                                    value={pickup}
                                    onChange={e => setPickup(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-2 h-2 bg-red-500 rounded-square"></div>
                                <input 
                                    className="bg-transparent w-full text-gray-900 border-b border-gray-100 pb-2 focus:outline-none focus:border-indigo-500 transition-colors" 
                                    placeholder="Drop Address" 
                                    value={drop}
                                    onChange={e => setDrop(e.target.value)}
                                />
                            </div>
                        </div>
                        <button 
                            onClick={() => setStep(2)}
                            disabled={!pickup || !drop}
                            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Next: Package Details
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in slide-in-from-right">
                        <h3 className="font-bold text-gray-800">What are you sending?</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {itemTypes.map(item => (
                                <div 
                                    key={item.id}
                                    onClick={() => setItemType(item.id)}
                                    className={`bg-white p-4 rounded-xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${itemType === item.id ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50' : 'border-gray-100 hover:shadow-sm'}`}
                                >
                                    {item.icon}
                                    <span className="font-medium text-gray-700 text-sm">{item.name}</span>
                                </div>
                            ))}
                        </div>

                        {itemType && (
                            <div className="bg-white p-4 rounded-xl shadow border border-gray-100 mt-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-gray-500">Estimated Fare</span>
                                    <span className="text-xl font-bold text-gray-900">₹85</span>
                                </div>
                                <button 
                                    onClick={handleBooking}
                                    className="w-full bg-black text-white py-3 rounded-xl font-bold shadow-md hover:bg-gray-800"
                                >
                                    Confirm Delivery
                                </button>
                            </div>
                        )}
                        
                        <button onClick={() => setStep(1)} className="w-full text-gray-500 text-sm font-medium py-2">
                            Back
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
