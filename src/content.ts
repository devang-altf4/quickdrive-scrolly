export const whatsappBase = 'https://wa.me/971505259245';
export const whatsappQuote = whatsappBase + '?text=Hi%2C%20I%20need%20a%20quote';
export const reservations = '+971 50 525 9245';
export const dial = (phone: string) => 'tel:' + phone.replaceAll(' ', '');

export const chapters = [
  { id: 'land', label: 'Land', title: 'Land in Dubai.', accent: "Your car's already there.", copy: 'Pick up at DXB T1, T2, T3 or DWC. No kiosk, no counter, no upsell.' },
  { id: 'pick-up', label: 'Pick up', title: 'Delivered to', accent: 'your door.', copy: 'Homes, hotels, offices, airports. Free delivery across Dubai, Abu Dhabi, Sharjah, Ajman, UAQ and RAK.' },
  { id: 'drive', label: 'Drive', title: '1,000+ cars.', accent: 'One fair price.', copy: 'Economy from AED 74/day. Insurance included. Pay online, save 10%.' },
  { id: 'anywhere', label: 'Anywhere', title: 'Every emirate.', accent: 'Every hour.', copy: 'Cleared for all seven emirates. 24/7 roadside assistance — a real person answers.' },
  { id: 'arrive', label: 'Arrive', title: 'Rent smart.', accent: 'Drive easy.', copy: '' },
] as const;

export const periods = ['Daily', 'Weekly', 'Monthly'] as const;
export const plans = [...periods, 'Lease-to-own'] as const;
export const categories = ['All cars', 'Small', 'Medium', 'Large Car', 'Standard SUV', 'Van'] as const;
export const cars = [
  { name: 'MG ZS', image: 'mg-zs', category: 'Standard SUV', rates: [88, 532, 2280] },
  { name: 'Mitsubishi ASX', image: 'mitsubishi-asx', category: 'Standard SUV', rates: [89, 539, 2130] },
  { name: 'JAC J7', image: 'jac-j7', category: 'Large Car', rates: [100, 602, 2340] },
  { name: 'Mitsubishi Xpander Prime', image: 'mitsubishi-xpander', category: 'Van', rates: [176, 1057, 2670] },
  { name: 'Citroen C5', image: 'citroen-c5', category: 'Standard SUV', rates: [104, 623, 2400] },
  { name: 'Mitsubishi Eclipse Cross', image: 'mitsubishi-eclipse-cross', category: 'Standard SUV', rates: [104, 672, 2460] },
  { name: 'Citroen C3', image: 'citroen-c3', category: 'Standard SUV', rates: [85, 539, 1800] },
  { name: 'MG3', image: 'mg3', category: 'Small', rates: [77, 455, 1500] },
  { name: 'Mitsubishi Attrage Prime', image: 'mitsubishi-attrage', category: 'Small', rates: [74, 448, 1470] },
  { name: 'MG5 Plus', image: 'mg5-plus', category: 'Medium', rates: [81, 483, 1680] },
  { name: 'Hyundai Accent', image: 'hyundai-accent', category: 'Medium', rates: [93, 553, 1950] },
  { name: 'Hyundai Tucson', image: 'hyundai-tucson', category: 'Standard SUV', rates: [119, 714, 2670] },
] as const;

export const planDetails = [
  ['From AED 74', 'Pick your car, tell us where and when, and we deliver it.'],
  ['From AED 448', 'Lower your effective daily rate by 15–25%.'],
  ['From AED 1,470', 'Insurance, maintenance and roadside assistance included. Extend as needed with no penalty.'],
  ['1–5 year terms', 'Economy, SUV, luxury, bus and commercial vehicles. Monthly, quarterly or yearly terms.'],
] as const;

export const reasons = [
  ['Free doorstep delivery', 'Homes, hotels, offices and airports across Dubai, Abu Dhabi, Sharjah, Ajman, UAQ and RAK.'],
  ['Refundable security deposit', 'Deposits from AED 500.'],
  ['Real people answer', 'Our team lives in the same traffic as you. Call and speak with a real person.'],
  ['Transparent pricing', 'No processing fees. Salik is AED 5 per gate.'],
  ['24/7 roadside assistance', 'Call us around the clock for help across the UAE.'],
  ['Airport pickup that works', 'Meet your car at DXB T1, T2, T3 or DWC. Pickup is also available at AUH and SHJ.'],
] as const;

export const branches = [
  ['Dubai', 'Al Jaddaf', 'Shop 1, Jaddaf Heights Building, Al Jaddaf'],
  ['Abu Dhabi', 'Capital Mall', 'Shop RC044, Capital Mall, Mohamed Bin Zayed City'],
  ['Sharjah', 'Al Yarmook', 'Al Estiqal Street, Halwan Suburb, Al Yarmook'],
  ['Ajman', 'Al Rashidiya', 'Shop 3, Al Rashidiya 3'],
  ['Ras Al Khaimah', 'Al Hamra Mall', 'Shop 125, Ground Floor, Al Hamra Mall'],
] as const;
export const emirates = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Umm Al Quwain', 'Fujairah'];
export const hours = 'Mon–Sun, 7:30 AM – 11:00 PM GST';
export const phoneLines = [
  ['Reservations', reservations],
  ['Pickup & delivery', '+971 50 104 4862'],
  ['Head office', '+971 4 338 0051'],
  ['Lease reservations', '+971 52 775 7973'],
] as const;

export const reviews = [
  ['Bablu Rahaman', 'Outstanding Car Rental Experience! Highly Recommended!'],
  ['MD SAIFAN', 'Really appreciate the excellent service from Said. He was easy to coordinate with, very responsive, and handled the car delivery with great p…'],
  ['Monir Ahammed', 'Quick Drive Rent a Car delivered a great experience. Said anowar was knowledgeable, polite, and very helpful.'],
] as const;

export const faqs = [
  ['How much does it cost to rent a car in Dubai?', 'Economy rentals start from AED 74 per day, AED 448 per week or AED 1,470 per month. Standard insurance is included. Pay online when booking to save 10%.'],
  ['Can tourists rent a car in Dubai?', 'Yes. Visitors need a valid passport, visit visa with entry stamp, a home-country driving licence and an International Driving Permit if the licence isn’t in English or Arabic.'],
  ['Do I need to pay a security deposit?', 'Most Quick Drive vehicles require a refundable deposit from AED 500, depending on the car and rental duration.'],
  ['Is insurance included in the rental price?', 'Standard insurance is included. Super CDW is available for AED 25 per day or AED 250 per month and covers excess, windows, mirrors, wheels and tyres.'],
  ['Can I rent a car in Dubai and drive to other emirates?', 'Yes. All cars are cleared for travel across the seven emirates. Salik and Darb tolls apply.'],
  ['What happens if the car breaks down?', 'Call our roadside team for 24/7 assistance across the UAE. The team can repair the car on the spot or deliver a replacement.'],
  ['Do I get charged for Salik tolls?', 'Each Salik gate costs AED 5. The total is deducted from your security deposit at the end of the rental with no admin fee.'],
  ['Can someone else drive my rental car?', 'Additional drivers cost AED 15 per day or AED 150 per month. They need to submit the same documents as the primary renter.'],
  ['Is monthly car rental cheaper than buying?', 'For stays under two years, monthly rental can cost less than buying. Monthly rentals start from AED 1,470 and cover insurance, maintenance, registration and roadside support.'],
  ['How do I book a car with Quick Drive?', 'Book online through the Quick Drive fleet or contact us on +971 50 525 9245 by call or WhatsApp to confirm availability.'],
] as const;
