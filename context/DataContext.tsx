

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Package, Destination, Testimonial, Service, Car, SiteSettings, Booking, DataContextType, FAQ, Post, Subscriber, GeneratedPlan, TripPlanRequest, AIItineraryResponse } from '../types';
import { PACKAGES, DESTINATIONS, TESTIMONIALS, CARS, CONTACT_INFO, INITIAL_FAQS, INITIAL_POSTS } from '../constants';
import apiClient from '../lib/apiClient';
import { useNotification } from '../App';

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

const INITIAL_SETTINGS: SiteSettings = {
  siteName: 'Harob Adventures',
  logo: 'https://i.ibb.co/vxL3wvSj/Screenshot-2025-11-21-at-6-34-08-PM-removebg-preview.png',
  favicon: 'https://i.ibb.co/vxL3wvSj/Screenshot-2025-11-21-at-6-34-08-PM-removebg-preview.png',
  phone: CONTACT_INFO.phone,
  email: CONTACT_INFO.email,
  address: CONTACT_INFO.address,
  whatsapp: CONTACT_INFO.whatsapp,
  socials: { facebook: '#', instagram: '#', twitter: '#' },
  hero: {
    videoUrl: 'https://cdn.pixabay.com/video/2022/03/10/110362-687206285_large.mp4', 
    fallbackImage: 'https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?q=80&w=2067&auto=format&fit=crop',
    title: 'Discover. Explore.',
    subtitle: ''
  },
  about: {
    title: "Who We Are",
    subtitle: "Leading the way in travel excellence",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    paragraph1: "Harob Adventures was founded with a simple mission: to make local and international travel accessible, affordable, and unforgettable. With over 10 years of experience in the Kenyan tourism industry, we have built a reputation for reliability and professionalism.",
    paragraph2: "We believe in personalized experiences. Whether it's a corporate retreat, a family holiday, or a solo backpacking adventure, our team is dedicated to crafting the perfect itinerary for you.",
    stat1_value: "5k+",
    stat1_label: "Happy Clients",
    stat2_value: "50+",
    stat2_label: "Destinations"
  },
  seo: {
    title: 'Harob Adventures | Discover. Explore. Experience.',
    description: 'A premium travel agency featuring AI-powered trip planning and safaris.',
    keywords: 'safari, kenya, travel, tours, car hire'
  },
  scripts: { header: '', body: '' },
  aiProvider: 'gemini',
  storageProvider: 'supabase',
  wasabi: {
    accessKeyId: '',
    secretAccessKey: '',
    region: '',
    bucket: ''
  },
  smtp: {
    server: '',
    port: 587,
    user: '',
    pass: ''
  },
  adminEmail: 'admin@example.com'
};

const INITIAL_SERVICES: Service[] = [
    { 
        id: 'flight-booking', 
        title: 'Flight Bookings', 
        iconName: 'Flights', 
        description: 'Global airline partnerships with real-time fare comparison for domestic and international travel.', 
        fullDescription: `# Flight Bookings

Book your flights with confidence through Harob Adventures. We offer comprehensive flight booking services for both **domestic and international** destinations.

## Our Services

### Domestic Flights
- **Local Airlines**: Book flights with Kenya Airways, Jambojet, Safarilink, and other local carriers
- **Inter-city Travel**: Quick and convenient connections between major Kenyan cities
- **Best Prices**: Exclusive deals and competitive rates on domestic routes
- **Flexible Schedules**: Multiple daily flights to choose from

### International Flights
- **Global Network**: Access to over 200 airlines worldwide
- **Major Destinations**: Dubai, London, New York, Bangkok, Zanzibar, and more
- **Multi-city Bookings**: Plan complex itineraries with multiple stops
- **Business & Economy**: Options for every budget and travel style

## Why Book With Us?

✅ **Real-time Fare Comparison**: We compare prices across multiple airlines to find you the best deals  
✅ **24/7 Support**: Our team is available to assist with changes, cancellations, and rebookings  
✅ **Visa Assistance**: We provide guidance on visa requirements for international travel  
✅ **Travel Insurance**: Optional travel insurance for peace of mind  
✅ **Loyalty Points**: Earn and redeem points with partner airlines  
✅ **Group Bookings**: Special rates for group travel (10+ passengers)

## Booking Process

1. **Consultation**: Contact us with your travel dates and destination preferences
2. **Quote**: Receive competitive quotes within 24 hours
3. **Confirmation**: Secure your booking with a deposit
4. **Travel Documents**: Receive e-tickets and travel information
5. **Support**: Ongoing assistance before, during, and after your trip

## Additional Services

- **Airport Transfers**: Seamless ground transportation to and from airports
- **Lounge Access**: Priority pass and lounge bookings
- **Baggage Assistance**: Help with excess baggage and special items
- **Flight Changes**: Flexible change and cancellation policies

Contact us today to find the best flight deals for your next adventure!`, 
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109a33e?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'hotel-booking', 
        title: 'Hotel Reservations', 
        iconName: 'Hotels', 
        description: 'Exclusive deals on local and international hotels, resorts, and lodges.', 
        fullDescription: `# Hotel Reservations

Find your perfect accommodation anywhere in the world with Harob Adventures. We offer exclusive deals on **local and international** hotels, resorts, lodges, and boutique properties.

## Our Hotel Network

### Local Hotels & Lodges
- **Safari Lodges**: Luxury tented camps and lodges in national parks
- **Beach Resorts**: Premium beachfront properties in Diani, Mombasa, and Watamu
- **City Hotels**: Business and leisure hotels in Nairobi, Mombasa, and Kisumu
- **Boutique Properties**: Unique, character-filled accommodations

### International Hotels
- **Global Chains**: Access to major hotel brands worldwide
- **Boutique Hotels**: Curated selection of unique properties
- **Resorts & Spas**: Luxury resorts for relaxation and rejuvenation
- **Budget Options**: Affordable accommodations without compromising quality

## Accommodation Types

🏨 **Luxury Hotels**: 5-star properties with world-class amenities  
🏨 **Boutique Hotels**: Intimate, design-focused properties  
🏨 **Resorts**: All-inclusive beach and mountain resorts  
🏨 **Safari Lodges**: Authentic African experiences in the wild  
🏨 **Budget Hotels**: Clean, comfortable, and affordable options  
🏨 **Apartments & Villas**: Self-catering options for extended stays

## Special Deals & Packages

- **Early Bird Discounts**: Save up to 25% on advance bookings
- **Last Minute Deals**: Special rates for spontaneous travelers
- **Extended Stay Discounts**: Reduced rates for longer stays
- **Group Bookings**: Exclusive rates for corporate and group travel
- **Honeymoon Packages**: Romantic packages with special amenities
- **Family Packages**: Family-friendly accommodations with connecting rooms

## Our Services

✅ **Best Price Guarantee**: We match or beat any published rate  
✅ **Free Cancellation**: Flexible cancellation policies on most bookings  
✅ **24/7 Support**: Assistance with any hotel-related queries  
✅ **Room Upgrades**: Complimentary upgrades when available  
✅ **Special Requests**: Dietary requirements, accessibility needs, and more  
✅ **Loyalty Benefits**: Earn points and enjoy member benefits

## Booking Benefits

- **No Hidden Fees**: Transparent pricing with all taxes included
- **Instant Confirmation**: Receive booking confirmation immediately
- **Mobile Check-in**: Skip the front desk with digital check-in
- **Exclusive Amenities**: Access to special perks and amenities
- **Price Alerts**: Get notified when prices drop for your preferred dates

## Additional Services

- **Airport Shuttles**: Complimentary or discounted transfers
- **Dining Reservations**: Restaurant bookings and special meal arrangements
- **Spa & Wellness**: Spa treatments and wellness packages
- **Activity Bookings**: Tours, excursions, and experiences

Let us help you find the perfect place to stay for your next trip!`, 
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'local-tours', 
        title: 'Local Tours', 
        iconName: 'Tours', 
        description: 'Discover Kenya\'s hidden gems with expertly curated local tours and experiences.', 
        fullDescription: `# Local Tours

Explore the beauty and diversity of Kenya with our expertly curated local tours. From wildlife safaris to cultural experiences, we offer unforgettable journeys within Kenya.

## Safari Experiences

### Maasai Mara National Reserve
- **Great Migration**: Witness the annual wildebeest migration (July-October)
- **Big Five Game Drives**: Spot lions, elephants, buffalo, leopards, and rhinos
- **Hot Air Balloon Safaris**: Sunrise flights over the savannah
- **Cultural Visits**: Authentic Maasai village experiences

### Amboseli National Park
- **Elephant Viewing**: Large herds with Mount Kilimanjaro backdrop
- **Bird Watching**: Over 400 bird species
- **Photography Tours**: Professional photography experiences

### Tsavo East & West
- **Red Elephants**: Unique red-dusted elephant herds
- **Mzima Springs**: Crystal-clear springs with hippos and crocodiles
- **Diverse Landscapes**: From savannah to volcanic hills

### Lake Nakuru
- **Flamingo Spectacle**: Millions of pink flamingos
- **Rhino Sanctuary**: Black and white rhino conservation
- **Bird Paradise**: Over 450 bird species

## Beach & Coastal Tours

### Diani Beach
- **White Sand Beaches**: 17km of pristine coastline
- **Water Sports**: Diving, snorkeling, kite surfing
- **Marine Parks**: Protected coral reefs and marine life

### Mombasa
- **Historic Old Town**: Swahili architecture and culture
- **Fort Jesus**: UNESCO World Heritage Site
- **Beach Resorts**: Luxury and budget options

### Watamu
- **Marine National Park**: Snorkeling and diving paradise
- **Turtle Conservation**: Visit turtle hatcheries
- **Gedi Ruins**: Ancient Swahili archaeological site

## Mountain & Adventure Tours

### Mount Kenya
- **Mountain Climbing**: Summit Point Lenana (4,985m)
- **Hiking Trails**: Various routes for all fitness levels
- **Alpine Flora & Fauna**: Unique high-altitude ecosystems

### Aberdare National Park
- **Mountain Forests**: Dense forests and waterfalls
- **Tree Hotels**: Unique accommodation in the trees
- **Rare Species**: Bongo antelope and mountain elephants

## Cultural & Heritage Tours

### Nairobi City Tours
- **Karen Blixen Museum**: Out of Africa experience
- **Giraffe Centre**: Feed endangered Rothschild giraffes
- **Elephant Orphanage**: Visit the David Sheldrick Wildlife Trust
- **Bomas of Kenya**: Traditional village and cultural performances

### Rift Valley Tours
- **Great Rift Valley**: Scenic viewpoints and lakes
- **Lake Naivasha**: Boat rides and bird watching
- **Hell's Gate**: Cycling and hiking in the gorge
- **Lake Elementaita**: Flamingo and pelican viewing

## Day Trips & Excursions

- **Nairobi National Park**: Safari just outside the city
- **Ol Pejeta Conservancy**: Rhino and chimpanzee sanctuary
- **Sweetwaters**: Game drives and luxury tented camps
- **Lake Bogoria**: Hot springs and flamingos

## Tour Packages Include

✅ Professional English-speaking guides  
✅ Comfortable transportation (4x4 vehicles)  
✅ Park entry fees and permits  
✅ Accommodation (various standards)  
✅ Meals (full board or half board)  
✅ Game drives and activities  
✅ Airport transfers

## Customization Options

- **Private Tours**: Exclusive experiences for your group
- **Group Tours**: Join other travelers for shared adventures
- **Family-Friendly**: Special itineraries for families with children
- **Photography Focus**: Tours designed for photographers
- **Luxury Experiences**: Premium accommodation and services
- **Budget Options**: Affordable tours without compromising quality

Book your local adventure today and discover why Kenya is the ultimate safari destination!`, 
        image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'international-tours', 
        title: 'International Tours', 
        iconName: 'Tours', 
        description: 'Explore the world with our carefully selected international tour packages.', 
        fullDescription: `# International Tours

Embark on unforgettable journeys to destinations around the world with Harob Adventures. We offer carefully curated international tour packages to some of the most exciting destinations on the planet.

## Popular Destinations

### Dubai, UAE
- **Modern Marvels**: Burj Khalifa, Palm Jumeirah, Dubai Mall
- **Desert Adventures**: Dune bashing, camel rides, BBQ dinners
- **Luxury Shopping**: World-class shopping and dining
- **Theme Parks**: IMG Worlds, Dubai Parks and Resorts
- **Cultural Experiences**: Dubai Museum, Gold Souk, Spice Souk

### Zanzibar, Tanzania
- **Historic Stone Town**: UNESCO World Heritage Site
- **Pristine Beaches**: White sand beaches and turquoise waters
- **Spice Tours**: Visit working spice farms
- **Marine Activities**: Snorkeling, diving, dolphin watching
- **Cultural Immersion**: Swahili culture and traditions

### South Africa
- **Cape Town**: Table Mountain, Robben Island, wine regions
- **Kruger National Park**: Big Five safaris
- **Garden Route**: Scenic coastal drive
- **Johannesburg**: Apartheid Museum, Soweto tours

### Egypt
- **Pyramids of Giza**: Ancient wonders of the world
- **Nile Cruises**: Luxor to Aswan river journeys
- **Valley of the Kings**: Ancient tombs and temples
- **Red Sea Resorts**: Diving and beach relaxation

### Thailand
- **Bangkok**: Temples, markets, and vibrant nightlife
- **Phuket**: Beautiful beaches and island hopping
- **Chiang Mai**: Northern culture and elephant sanctuaries
- **Cultural Experiences**: Thai cooking classes, traditional shows

### Turkey
- **Istanbul**: Where Europe meets Asia
- **Cappadocia**: Hot air balloon rides over fairy chimneys
- **Pamukkale**: Natural thermal pools
- **Historical Sites**: Ancient ruins and Ottoman architecture

## Tour Types

### City Breaks
- **Short Getaways**: 3-5 day city exploration packages
- **Cultural Immersion**: Museums, galleries, and local experiences
- **Shopping Tours**: Retail therapy in world-famous shopping destinations
- **Food Tours**: Culinary adventures and local cuisine

### Beach Holidays
- **Tropical Paradise**: Pristine beaches and crystal-clear waters
- **All-Inclusive Resorts**: Everything included for relaxation
- **Water Sports**: Diving, snorkeling, and water activities
- **Island Hopping**: Explore multiple islands and beaches

### Adventure Tours
- **Mountain Climbing**: Kilimanjaro, Mount Kenya, and more
- **Safari Adventures**: Wildlife experiences across Africa
- **Desert Expeditions**: Camel treks and desert camping
- **Extreme Sports**: Bungee jumping, skydiving, and more

### Cultural Tours
- **Historical Sites**: Ancient civilizations and monuments
- **Religious Pilgrimages**: Sacred sites and spiritual journeys
- **Festival Tours**: Experience local celebrations and events
- **Art & Architecture**: Museums, galleries, and iconic buildings

## Package Inclusions

✅ **International Flights**: Return economy or business class  
✅ **Accommodation**: Hotels, resorts, or lodges  
✅ **Airport Transfers**: To and from airports  
✅ **Local Transportation**: Buses, trains, or private vehicles  
✅ **Meals**: Breakfast, half board, or full board options  
✅ **Guided Tours**: Professional local guides  
✅ **Entrance Fees**: Monuments, parks, and attractions  
✅ **Travel Insurance**: Comprehensive coverage options

## Additional Services

- **Visa Assistance**: Help with visa applications and requirements
- **Travel Documents**: Passport and visa guidance
- **Currency Exchange**: Information and assistance
- **Travel Insurance**: Comprehensive coverage options
- **Pre-Departure Briefings**: Important information sessions
- **24/7 Support**: Assistance during your trip

## Why Choose Our International Tours?

✅ **Expert Planning**: Years of experience in international travel  
✅ **Best Prices**: Competitive rates and exclusive deals  
✅ **Quality Accommodation**: Carefully selected hotels and resorts  
✅ **Local Expertise**: Knowledgeable guides and partners  
✅ **Safety First**: All tours prioritize traveler safety  
✅ **Flexible Itineraries**: Customizable to your preferences  
✅ **Group & Private Options**: Travel your way

## Special Packages

- **Honeymoon Packages**: Romantic getaways for couples
- **Family Tours**: Family-friendly itineraries and activities
- **Group Tours**: Special rates for groups of 10+
- **Corporate Travel**: Business travel and team building
- **Educational Tours**: Learning experiences for students
- **Senior Tours**: Comfortable travel for mature travelers

Start planning your international adventure today!`, 
        image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'safari-tours', 
        title: 'Tours & Safaris', 
        iconName: 'Tours', 
        description: 'Curated safari packages to Maasai Mara, Tsavo, and beyond.', 
        fullDescription: `# Tours & Safaris

Embark on the adventure of a lifetime with Harob Adventures. Our safari packages are designed to give you the most immersive experience of Africa's wildlife and natural beauty.

## Featured Safari Destinations

### Maasai Mara National Reserve
Experience the world-famous Maasai Mara, home to the Great Migration and the Big Five. Witness millions of wildebeest, zebras, and gazelles crossing the Mara River in one of nature's greatest spectacles.

### Amboseli National Park
Marvel at Mount Kilimanjaro's snow-capped peak while watching elephants roam the plains. Amboseli offers some of the best elephant viewing in Africa.

### Tsavo East & West National Parks
Explore Kenya's largest national park complex covering over 20,000 square kilometers. Known for red elephants, diverse landscapes, and rich history.

### Lake Nakuru National Park
Witness the spectacular pink flamingo flocks at Lake Nakuru, a UNESCO World Heritage Site. The park is also a rhino sanctuary.

### Samburu National Reserve
Discover the unique wildlife of northern Kenya, including the Samburu Special Five: Grevy's zebra, Somali ostrich, reticulated giraffe, gerenuk, and Beisa oryx.

## Safari Packages

- **Budget Safaris**: Affordable camping and basic accommodation
- **Mid-Range Safaris**: Comfortable lodges and tented camps
- **Luxury Safaris**: Premium accommodation and exclusive experiences
- **Family Safaris**: Child-friendly itineraries and activities
- **Photography Safaris**: Specialized tours for photographers
- **Honeymoon Safaris**: Romantic experiences for couples

## What's Included

✅ Professional guides  
✅ Comfortable 4x4 vehicles  
✅ Park entry fees  
✅ Accommodation  
✅ Meals  
✅ Game drives  
✅ Airport transfers

Contact us to plan your perfect safari adventure!`, 
        image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'car-hire', 
        title: 'Car Hire', 
        iconName: 'CarHire', 
        description: 'Reliable self-drive and chauffeur-driven vehicles for all your travel needs.', 
        fullDescription: `# Car Hire

Explore at your own pace with Harob Adventures' premium car hire service. Whether you need a vehicle for a day trip, a week-long safari, or an extended journey, we have the perfect solution for you.

## Vehicle Fleet

### SUVs & 4x4 Vehicles
- **Toyota Land Cruiser V8**: Luxury safari vehicle, perfect for game drives
- **Toyota Prado TX**: Comfortable and reliable for long journeys
- **Safari Land Cruiser**: Specially modified for off-road adventures
- **Toyota RAV4**: Compact SUV for city and light off-road use

### Sedans
- **Toyota Camry**: Comfortable and fuel-efficient for city travel
- **Toyota Corolla**: Economical option for budget-conscious travelers
- **Honda Accord**: Spacious and reliable for longer trips

### Vans & Buses
- **Toyota Noah**: 7-seater van for small groups
- **Toyota Hiace**: 14-seater minibus for larger groups
- **Coaster Bus**: 25-33 seater for corporate and group travel

### Luxury Vehicles
- **Mercedes-Benz**: Premium comfort and style
- **BMW**: Luxury sedans and SUVs
- **Range Rover**: Ultimate luxury for special occasions

## Rental Options

### Self-Drive
- **Freedom & Flexibility**: Drive at your own pace
- **Valid License**: International or local driving license required
- **Insurance Included**: Comprehensive coverage for peace of mind
- **24/7 Roadside Assistance**: Support whenever you need it

### Chauffeur-Driven
- **Professional Drivers**: Experienced and knowledgeable local drivers
- **Stress-Free Travel**: Sit back and enjoy the journey
- **Local Knowledge**: Drivers know the best routes and destinations
- **Multilingual**: English and Swahili speaking drivers

## Rental Packages

### Daily Rental
- **Flexible Duration**: Rent for as little as one day
- **Perfect for**: City tours, airport transfers, short trips
- **Mileage**: Unlimited or limited options available

### Weekly Rental
- **Best Value**: Discounted rates for weekly rentals
- **Perfect for**: Extended stays, road trips, safari adventures
- **Special Rates**: Additional discounts for longer periods

### Monthly Rental
- **Long-Term Solutions**: Ideal for extended stays
- **Corporate Rates**: Special rates for business travelers
- **Maintenance Included**: Regular servicing and support

## Additional Services

✅ **Airport Pickup/Drop-off**: Convenient airport transfers  
✅ **GPS Navigation**: Never get lost with GPS systems  
✅ **Child Seats**: Safety seats for young travelers  
✅ **Roof Racks**: Extra storage for luggage and equipment  
✅ **Camping Equipment**: Tents, sleeping bags, and camping gear  
✅ **Insurance Options**: Comprehensive coverage options  
✅ **Fuel Options**: Pre-paid fuel or pay-as-you-go

## Coverage Areas

- **Nairobi & Surroundings**: City and nearby destinations
- **National Parks**: All major game reserves and parks
- **Coastal Regions**: Mombasa, Diani, Watamu, and Malindi
- **Northern Kenya**: Samburu, Laikipia, and beyond
- **Western Kenya**: Kisumu, Lake Victoria region
- **Cross-Border**: Options for Tanzania and Uganda

## Requirements

- **Valid Driving License**: International or local license
- **Age Requirement**: Minimum 23 years for most vehicles
- **Credit Card**: Security deposit required
- **Identification**: Passport or national ID

## Why Choose Us?

✅ **Well-Maintained Fleet**: All vehicles regularly serviced  
✅ **Competitive Rates**: Best prices in the market  
✅ **Flexible Terms**: Customizable rental agreements  
✅ **24/7 Support**: Round-the-clock assistance  
✅ **No Hidden Fees**: Transparent pricing  
✅ **Quick Booking**: Easy online and phone booking

## Special Offers

- **Long-Term Discounts**: Save on extended rentals
- **Group Rates**: Special prices for multiple vehicles
- **Corporate Packages**: Tailored solutions for businesses
- **Seasonal Promotions**: Special deals throughout the year

Book your vehicle today and start your adventure!`, 
        image: 'https://images.unsplash.com/photo-1533473359331-0135ef1bcfb0?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'event-planning', 
        title: 'Events Planning & Management', 
        iconName: 'Events', 
        description: 'Complete event planning and management services for corporate events, team building, and destination weddings.', 
        fullDescription: `# Events Planning & Management

Let Harob Adventures handle the stress of planning your next big event. We offer comprehensive event planning and management services for corporate events, team building, destination weddings, and special celebrations.

## Corporate Events

### Conferences & Seminars
- **Venue Selection**: Find the perfect location for your event
- **Catering Services**: Professional catering for all dietary requirements
- **Audio-Visual Equipment**: Sound systems, projectors, and technical support
- **Registration Management**: Streamlined check-in and attendee management
- **Networking Events**: Organize cocktail hours and networking sessions

### Team Building Activities
- **Adventure Activities**: Safari experiences, hiking, and outdoor challenges
- **Problem-Solving Games**: Team challenges and collaborative exercises
- **Cultural Experiences**: Local cultural activities and workshops
- **Sports Activities**: Group sports and competitive events
- **Wellness Programs**: Yoga, meditation, and relaxation activities

### Corporate Retreats
- **Destination Selection**: Choose from safari lodges, beach resorts, or mountain retreats
- **Accommodation**: Group bookings with special rates
- **Transportation**: Coordinated travel for all participants
- **Activities Planning**: Customized itineraries for team bonding
- **Meeting Facilities**: Conference rooms and business centers

## Destination Weddings

### Wedding Planning
- **Venue Selection**: Beachfront, safari lodges, or luxury hotels
- **Ceremony Coordination**: Officiants, decorations, and setup
- **Reception Planning**: Dining, entertainment, and celebration
- **Photography & Videography**: Capture every special moment
- **Guest Accommodation**: Group bookings and transportation

### Honeymoon Packages
- **Romantic Getaways**: Tailored experiences for newlyweds
- **Luxury Accommodation**: Intimate and exclusive properties
- **Special Experiences**: Private dinners, spa treatments, and activities
- **Extended Stays**: Combine wedding with honeymoon

## Special Events

### Birthday Celebrations
- **Milestone Birthdays**: Special celebrations for significant ages
- **Theme Parties**: Themed decorations and activities
- **Venue Selection**: From intimate gatherings to large parties
- **Entertainment**: DJs, live music, and performers

### Anniversaries
- **Romantic Celebrations**: Renewal of vows and special dinners
- **Family Gatherings**: Multi-generational celebrations
- **Destination Anniversaries**: Celebrate in special locations

### Product Launches
- **Event Venues**: Unique and memorable locations
- **Branding & Marketing**: Event promotion and media coverage
- **Guest Management**: VIP treatment and coordination
- **Media Coverage**: Photography, videography, and press

## Event Services

### Planning & Coordination
✅ **Event Design**: Concept development and theme creation  
✅ **Timeline Management**: Detailed schedules and coordination  
✅ **Vendor Management**: Reliable suppliers and service providers  
✅ **Budget Management**: Cost-effective planning and execution  
✅ **Risk Management**: Contingency planning and safety measures

### On-Site Management
✅ **Day-of Coordination**: Full event day management  
✅ **Staff Management**: Professional event staff and support  
✅ **Technical Support**: Audio-visual and technical assistance  
✅ **Guest Services**: Registration, information, and assistance  
✅ **Problem Solving**: Quick response to any issues

### Post-Event Services
✅ **Follow-up**: Thank you notes and feedback collection  
✅ **Media Delivery**: Photos, videos, and event documentation  
✅ **Reporting**: Detailed event reports and analytics  
✅ **Future Planning**: Recommendations for future events

## Event Types

- **Corporate Events**: Conferences, seminars, AGMs, product launches
- **Team Building**: Adventure activities, workshops, retreats
- **Social Events**: Weddings, birthdays, anniversaries, graduations
- **Cultural Events**: Festivals, exhibitions, cultural celebrations
- **Sports Events**: Tournaments, marathons, and competitions
- **Charity Events**: Fundraisers, galas, and awareness campaigns

## Why Choose Us?

✅ **Experience**: Years of successful event planning  
✅ **Network**: Extensive vendor and venue relationships  
✅ **Attention to Detail**: Meticulous planning and execution  
✅ **Flexibility**: Customized solutions for every event  
✅ **Budget-Friendly**: Cost-effective without compromising quality  
✅ **Stress-Free**: We handle everything so you can enjoy

## Our Process

1. **Consultation**: Understand your vision and requirements
2. **Proposal**: Detailed plan and budget proposal
3. **Planning**: Comprehensive event planning and coordination
4. **Execution**: Flawless event day management
5. **Follow-up**: Post-event services and feedback

Let us make your next event unforgettable!`, 
        image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80' 
    },
    { 
        id: 'media-photography', 
        title: 'Videography & Photography', 
        iconName: 'Photo', 
        description: 'Professional photography and videography services for travel, events, and special moments.', 
        fullDescription: `# Videography & Photography

Capture your memories with Harob Adventures' professional media services. We offer expert photography and videography for travel, events, weddings, corporate functions, and special occasions.

## Photography Services

### Travel Photography
- **Safari Photography**: Capture wildlife in their natural habitat
- **Landscape Photography**: Stunning scenery and natural beauty
- **Cultural Documentation**: Local people, traditions, and customs
- **Adventure Photography**: Action shots and outdoor activities
- **Portrait Sessions**: Professional portraits in beautiful locations

### Event Photography
- **Corporate Events**: Conferences, seminars, and business functions
- **Weddings**: Complete wedding day coverage
- **Parties & Celebrations**: Birthdays, anniversaries, and special events
- **Product Launches**: Professional event documentation
- **Team Building**: Group activities and team events

### Commercial Photography
- **Product Photography**: Professional product images
- **Hotel & Resort Photography**: Property and amenity photography
- **Food Photography**: Restaurant and culinary photography
- **Real Estate**: Property and architectural photography
- **Brand Photography**: Corporate and brand imagery

## Videography Services

### Travel Videos
- **Safari Documentaries**: Wildlife and nature documentaries
- **Travel Vlogs**: Personal travel experiences and stories
- **Destination Videos**: Showcase destinations and experiences
- **Adventure Videos**: Action-packed adventure content
- **Cultural Videos**: Document local culture and traditions

### Event Videography
- **Wedding Videos**: Complete wedding day coverage
- **Corporate Videos**: Event documentation and highlights
- **Promotional Videos**: Marketing and promotional content
- **Live Streaming**: Real-time event broadcasting
- **Social Media Content**: Short-form content for platforms

### Commercial Videography
- **Corporate Videos**: Company profiles and presentations
- **Product Videos**: Product demonstrations and reviews
- **Testimonials**: Customer testimonial videos
- **Training Videos**: Educational and instructional content
- **Brand Videos**: Brand storytelling and marketing

## Service Packages

### Basic Package
- **Coverage Duration**: 4-6 hours
- **Deliverables**: 100+ edited photos or 3-5 minute video
- **Equipment**: Professional cameras and basic lighting
- **Delivery**: Digital files via online gallery
- **Timeline**: 2-3 weeks for delivery

### Standard Package
- **Coverage Duration**: Full day (8-10 hours)
- **Deliverables**: 300+ edited photos or 5-10 minute video
- **Equipment**: Professional cameras, lighting, and audio
- **Delivery**: Digital files + USB drive
- **Timeline**: 2-3 weeks for delivery
- **Additional**: Behind-the-scenes content

### Premium Package
- **Coverage Duration**: Multi-day coverage
- **Deliverables**: 500+ edited photos or 10-15 minute video
- **Equipment**: Professional cameras, lighting, audio, and drones
- **Delivery**: Digital files + USB drive + printed album
- **Timeline**: 2-3 weeks for delivery
- **Additional**: Multiple angles, drone footage, highlight reel

## Specialized Services

### Drone Photography & Videography
- **Aerial Shots**: Breathtaking aerial perspectives
- **Property Tours**: Real estate and venue showcases
- **Event Coverage**: Unique overhead event perspectives
- **Landscape Documentation**: Scenic aerial footage
- **Licensed Operators**: Fully licensed and insured

### Photo & Video Editing
- **Color Grading**: Professional color correction
- **Retouching**: Image enhancement and retouching
- **Video Editing**: Professional editing and post-production
- **Motion Graphics**: Animated graphics and titles
- **Music & Sound**: Audio editing and music selection

### Print Services
- **Photo Albums**: Professional printed albums
- **Canvas Prints**: Large format canvas printing
- **Framed Prints**: Custom framing services
- **Digital Files**: High-resolution digital delivery

## Equipment & Technology

✅ **Professional Cameras**: Latest DSLR and mirrorless cameras  
✅ **Lenses**: Wide range of professional lenses  
✅ **Lighting Equipment**: Studio and portable lighting  
✅ **Audio Equipment**: Professional microphones and recorders  
✅ **Stabilization**: Gimbals and stabilizers for smooth footage  
✅ **Drones**: Aerial photography and videography  
✅ **Editing Software**: Professional editing suites

## Why Choose Us?

✅ **Professional Team**: Experienced photographers and videographers  
✅ **Quality Equipment**: Latest professional gear  
✅ **Creative Vision**: Unique and creative approach  
✅ **Reliability**: Punctual and professional service  
✅ **Flexibility**: Customized packages for every need  
✅ **Competitive Pricing**: Affordable professional services  
✅ **Quick Turnaround**: Fast delivery without compromising quality

## Portfolio & Experience

- **Travel Photography**: Featured in travel magazines and websites
- **Event Coverage**: Hundreds of successful events
- **Corporate Clients**: Trusted by major companies
- **Wedding Specialists**: Beautiful wedding memories captured
- **Award-Winning**: Recognized for excellence in photography

## Booking Process

1. **Consultation**: Discuss your vision and requirements
2. **Quote**: Receive detailed package and pricing
3. **Booking**: Secure your date with a deposit
4. **Pre-Event Meeting**: Finalize details and timeline
5. **Event Day**: Professional coverage
6. **Delivery**: Receive your edited photos/videos

Capture your special moments with professional quality!`, 
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80' 
    }
];

const loadingMessages = [
  "Preparing your adventure...",
  "Charting the course...",
  "Packing the essentials...",
  "Scouting the best views...",
];

const LoadingScreen = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessageIndex(prevIndex => (prevIndex + 1) % loadingMessages.length);
    }, 2200); // Cycle message every 2.2 seconds
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div 
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-cover bg-center transition-opacity duration-300 ease-in-out" 
      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80')` }}
    >
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
      
      <div className="relative flex flex-col items-center justify-center text-center p-8 animate-fade-in">
        <img 
          src="https://i.ibb.co/vxL3wvSj/Screenshot-2025-11-21-at-6-34-08-PM-removebg-preview.png" 
          alt="Harob Adventures Logo" 
          className="w-40 md:w-56 h-auto mb-8 animate-pulse-slow" 
        />
        
        {/* Animated Text Container */}
        <div className="relative h-8 w-64 text-center">
          {loadingMessages.map((msg, index) => (
            <p 
              key={index} 
              className={`absolute w-full left-0 transition-opacity duration-1000 ease-in-out text-lg font-semibold text-brand-purple whitespace-nowrap ${messageIndex === index ? 'opacity-100' : 'opacity-0'}`}
            >
              {msg}
            </p>
          ))}
        </div>
        
        {/* Progress bar style indicator */}
        <div className="w-48 h-1.5 bg-brand-purple/20 rounded-full mt-8 overflow-hidden">
          <div className="w-full h-full bg-brand-purple origin-left animate-loader-progress"></div>
        </div>
      </div>
    </div>
  );
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [generatedPlans, setGeneratedPlans] = useState<GeneratedPlan[]>([]);
  const [settings, setSettingsState] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  
  const { addNotification } = useNotification();

  const fetchAllData = async (isBackgroundRefresh = false) => {
    if (!isBackgroundRefresh) setIsLoading(true);
    
    try {
      const data = await apiClient.data.getAllData();

      // Assign data to state
      if (data.packages) setPackages(data.packages);
      if (data.destinations) setDestinations(data.destinations);
      if (data.services) setServices(data.services);
      if (data.cars) setCars(data.cars);
      if (data.testimonials) setTestimonials(data.testimonials);
      if (data.faqs) setFaqs(data.faqs);
      if (data.posts) setPosts(data.posts);
      if (data.settings) setSettingsState({ ...INITIAL_SETTINGS, ...data.settings });

      // Fetch admin data if authenticated
      if (apiClient.auth.isAuthenticated()) {
        try {
          const adminData = await apiClient.data.getAdminData();
          if (adminData.bookings) setBookings(adminData.bookings as Booking[]);
          if (adminData.subscribers) setSubscribers(adminData.subscribers);
          if (adminData.generated_plans) setGeneratedPlans(adminData.generated_plans as GeneratedPlan[]);
        } catch (error) {
          console.error("Error fetching admin data:", error);
        }
      }

      // Auto-Seeding Logic
      if (data.packages && data.packages.length === 0) {
        console.log("Database appears empty. Seeding initial data...");
        try {
          await Promise.all([
            ...PACKAGES.map(pkg => apiClient.crud.create('packages', pkg)),
            ...DESTINATIONS.map(dest => apiClient.crud.create('destinations', dest)),
            ...INITIAL_SERVICES.map(svc => apiClient.crud.create('services', svc)),
            ...CARS.map(car => apiClient.crud.create('cars', car)),
            ...TESTIMONIALS.map(test => apiClient.crud.create('testimonials', test)),
            ...INITIAL_FAQS.map(faq => apiClient.crud.create('faqs', faq)),
            ...INITIAL_POSTS.map(post => apiClient.crud.create('posts', post)),
            apiClient.settings.update(INITIAL_SETTINGS)
          ]);
          console.log("Seeding complete. Refetching data...");
          await fetchAllData(true); // Refetch after seeding
        } catch (error) {
          console.error("Error seeding data:", error);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Fallback to static data on error
      setPackages(PACKAGES); setDestinations(DESTINATIONS); setTestimonials(TESTIMONIALS);
      setFaqs(INITIAL_FAQS); setPosts(INITIAL_POSTS); setCars(CARS);
      setServices(INITIAL_SERVICES);
    } finally {
      if (!isBackgroundRefresh) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();

    // Poll for new bookings/subscribers if authenticated (simpler than realtime)
    const pollInterval = setInterval(async () => {
      if (!apiClient.auth.isAuthenticated()) return;
      try {
        const adminData = await apiClient.data.getAdminData();
        if (adminData.bookings) {
          setBookings(prev => {
            const newBookings = adminData.bookings.filter((b: Booking) => 
              !prev.find(p => p.id === b.id)
            );
            newBookings.forEach((b: Booking) => addNotification('booking', b));
            return adminData.bookings;
          });
        }
        if (adminData.subscribers) {
          setSubscribers(prev => {
            const newSubs = adminData.subscribers.filter((s: Subscriber) => 
              !prev.find(p => p.id === s.id)
            );
            newSubs.forEach((s: Subscriber) => addNotification('subscriber', s));
            return adminData.subscribers;
          });
        }
      } catch (error) {
        // Silently fail polling
      }
    }, 10000); // Poll every 10 seconds

    return () => {
      clearInterval(pollInterval);
    };
  }, []);

  const createCrudActions = <T extends { id: string }>(tableName: string, setter: React.Dispatch<React.SetStateAction<T[]>>) => ({
    add: async (item: Omit<T, 'id'>): Promise<boolean> => {
      try {
        const result = await apiClient.crud.create(tableName, item as any);
        if (result.id) {
          setter(prev => [{ ...item, id: result.id } as T, ...prev]);
        }
        return true;
      } catch(e) { console.error(`Add error: ${tableName}`, e); return false; }
    },
    update: async (item: T): Promise<boolean> => {
      try {
        await apiClient.crud.update(tableName, item.id, item as any);
        setter(prev => prev.map(p => p.id === item.id ? item : p));
        return true;
      } catch(e) { console.error(`Update error: ${tableName}`, e); return false; }
    },
    remove: async (id: string): Promise<boolean> => {
      try {
        await apiClient.crud.delete(tableName, id);
        setter(prev => prev.filter(p => p.id !== id));
        return true;
      } catch(e) { console.error(`Delete error: ${tableName}`, e); return false; }
    }
  });

  const packageActions = createCrudActions<Package>('packages', setPackages);
  const destinationActions = createCrudActions<Destination>('destinations', setDestinations);
  const serviceActions = createCrudActions<Service>('services', setServices);
  const testimonialActions = createCrudActions<Testimonial>('testimonials', setTestimonials);
  const faqActions = createCrudActions<FAQ>('faqs', setFaqs);
  const postActions = createCrudActions<Post>('posts', setPosts);
  const subscriberActions = createCrudActions<Subscriber>('subscribers', setSubscribers);

  const addBooking = async (booking: Omit<Booking, 'id' | 'date'>): Promise<boolean> => {
    try {
        const result = await apiClient.bookings.create(booking);
        if (result.success && result.id) {
          const newBooking: Booking = {
            ...booking,
            id: result.id,
            date: new Date().toISOString()
          };
          setBookings(prev => [newBooking, ...prev]);
        }
        return result.success;
    } catch (error) {
        console.error('Error adding booking:', error);
        return false;
    }
  };

  const updateBookingStatus = async (id: string, status: Booking['status']): Promise<boolean> => {
    try {
      await apiClient.bookings.updateStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      return true;
    } catch (error) { console.error("Error updating status:", error); return false; }
  };

  const addSubscriber = async (email: string): Promise<boolean> => {
    try {
      const result = await apiClient.subscribers.add(email);
      if (result.success) {
        // Refresh subscribers list
        if (apiClient.auth.isAuthenticated()) {
          const adminData = await apiClient.data.getAdminData();
          if (adminData.subscribers) setSubscribers(adminData.subscribers);
        }
      }
      return result.success;
    } catch (error: any) { console.error('Error adding subscriber:', error.message); return false; }
  };

  const saveGeneratedPlan = async (email: string, request: TripPlanRequest, response: AIItineraryResponse): Promise<boolean> => {
    try {
      const result = await apiClient.plans.save(email, request, response);
      if (result.success) {
        // Refresh plans list if authenticated
        if (apiClient.auth.isAuthenticated()) {
          const adminData = await apiClient.data.getAdminData();
          if (adminData.generated_plans) setGeneratedPlans(adminData.generated_plans);
        }
      }
      return result.success;
    } catch(error) { console.error('Error saving plan:', error); return false; }
  };

  const checkAiUsage = async (email: string): Promise<boolean> => {
    try {
      const result = await apiClient.plans.checkUsage(email);
      return result.allowed;
    } catch (error) { console.error('Error checking AI usage:', error); return false; }
  };

  const updateSettings = async (newSettings: SiteSettings): Promise<boolean> => {
    try {
      const result = await apiClient.settings.update(newSettings);
      if (result.success) {
        setSettingsState(newSettings);
      }
      return result.success;
    } catch (error) { console.error("Error updating settings:", error); return false; }
  };

  const resetData = async () => {
    if (!window.confirm('This will delete all data and restore defaults. Are you sure?')) return;
    try {
      // Get all items and delete them
      const data = await apiClient.data.getAllData();
      const adminData = apiClient.auth.isAuthenticated() ? await apiClient.data.getAdminData() : { bookings: [], subscribers: [], generated_plans: [] };
      
      await Promise.all([
        ...(data.packages || []).map((p: Package) => apiClient.crud.delete('packages', p.id)),
        ...(data.destinations || []).map((d: Destination) => apiClient.crud.delete('destinations', d.id)),
        ...(data.services || []).map((s: Service) => apiClient.crud.delete('services', s.id)),
        ...(data.testimonials || []).map((t: Testimonial) => apiClient.crud.delete('testimonials', t.id)),
        ...(data.faqs || []).map((f: FAQ) => apiClient.crud.delete('faqs', f.id)),
        ...(data.posts || []).map((p: Post) => apiClient.crud.delete('posts', p.id)),
        ...(adminData.bookings || []).map((b: Booking) => apiClient.crud.delete('bookings', b.id)),
        ...(adminData.subscribers || []).map((s: Subscriber) => apiClient.crud.delete('subscribers', s.id)),
        ...(adminData.generated_plans || []).map((p: GeneratedPlan) => apiClient.crud.delete('generated_plans', p.id)),
      ]);
      await fetchAllData(true);
      alert("Data reset successfully.");
    } catch (error) { console.error("Error resetting data:", error); alert("Error during data reset."); }
  };

  const value: DataContextType = {
    packages, destinations, testimonials, faqs, posts, cars, services, settings,
    bookings, subscribers, generatedPlans,
    addPackage: packageActions.add as any, updatePackage: packageActions.update, deletePackage: packageActions.remove,
    addDestination: destinationActions.add as any, updateDestination: destinationActions.update, deleteDestination: destinationActions.remove,
    addService: serviceActions.add, updateService: serviceActions.update, deleteService: serviceActions.remove,
    addTestimonial: testimonialActions.add as any, updateTestimonial: testimonialActions.update, deleteTestimonial: testimonialActions.remove,
    addFaq: faqActions.add as any, updateFaq: faqActions.update, deleteFaq: faqActions.remove,
    addPost: postActions.add as any, updatePost: postActions.update, deletePost: postActions.remove,
    addBooking, updateBookingStatus, addSubscriber, deleteSubscriber: subscriberActions.remove, saveGeneratedPlan, checkAiUsage, updateSettings, resetData,
  };

  return (
    <DataContext.Provider value={value}>
      {isLoading ? <LoadingScreen /> : children}
    </DataContext.Provider>
  );
};
