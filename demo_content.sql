-- Demo Content for Harob Adventures (Kenyan Travel Site)
-- Run this SQL file to populate your database with sample Kenyan travel content

USE u130669231_harob;

-- ============================================
-- ADD MISSING COLUMNS TO EXISTING TABLES
-- ============================================
-- If tables were auto-created by PHP backend with only 'id' column,
-- these ALTER statements will add the missing columns.
-- If columns already exist, you'll get an error - just ignore it and continue.

-- Add columns to destinations table (ignore error if columns exist)
ALTER TABLE destinations ADD COLUMN name VARCHAR(255);
ALTER TABLE destinations ADD COLUMN image TEXT;
ALTER TABLE destinations ADD COLUMN description TEXT;
ALTER TABLE destinations ADD COLUMN packageCount INT DEFAULT 0;
ALTER TABLE destinations ADD COLUMN insight TEXT;

-- Add columns to packages table
ALTER TABLE packages ADD COLUMN title VARCHAR(255);
ALTER TABLE packages ADD COLUMN destination VARCHAR(255);
ALTER TABLE packages ADD COLUMN type VARCHAR(50);
ALTER TABLE packages ADD COLUMN price DECIMAL(10,2);
ALTER TABLE packages ADD COLUMN duration VARCHAR(100);
ALTER TABLE packages ADD COLUMN image TEXT;
ALTER TABLE packages ADD COLUMN images TEXT;
ALTER TABLE packages ADD COLUMN description TEXT;
ALTER TABLE packages ADD COLUMN rating DECIMAL(3,1);
ALTER TABLE packages ADD COLUMN inclusions TEXT;
ALTER TABLE packages ADD COLUMN exclusions TEXT;
ALTER TABLE packages ADD COLUMN detailedItinerary TEXT;

-- Add columns to testimonials table
ALTER TABLE testimonials ADD COLUMN name VARCHAR(255);
ALTER TABLE testimonials ADD COLUMN role VARCHAR(255);
ALTER TABLE testimonials ADD COLUMN content TEXT;
ALTER TABLE testimonials ADD COLUMN rating DECIMAL(3,1);

-- Add columns to faqs table
ALTER TABLE faqs ADD COLUMN question TEXT;
ALTER TABLE faqs ADD COLUMN answer TEXT;

-- Add columns to posts table
ALTER TABLE posts ADD COLUMN created_at DATETIME;
ALTER TABLE posts ADD COLUMN title VARCHAR(255);
ALTER TABLE posts ADD COLUMN slug VARCHAR(255);
ALTER TABLE posts ADD COLUMN content TEXT;
ALTER TABLE posts ADD COLUMN excerpt TEXT;
ALTER TABLE posts ADD COLUMN featured_image TEXT;
ALTER TABLE posts ADD COLUMN author_name VARCHAR(255);
ALTER TABLE posts ADD COLUMN tags TEXT;
ALTER TABLE posts ADD COLUMN status VARCHAR(50);

-- ============================================
-- DESTINATIONS
-- ============================================
INSERT INTO destinations (id, name, image, description, packageCount, insight) VALUES
('dest-001', 'Maasai Mara National Reserve', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200', 'Experience the world-famous Maasai Mara, home to the Great Migration and the Big Five. Witness millions of wildebeest, zebras, and gazelles crossing the Mara River in one of nature\'s greatest spectacles.', 8, '{"content": "Maasai Mara is Kenya\'s most famous game reserve, spanning 1,510 square kilometers. It\'s best known for the annual wildebeest migration from July to October. The reserve offers excellent game viewing year-round with over 95 species of mammals and 570 species of birds. Stay in luxury lodges or tented camps for an authentic safari experience.", "sources": [{"title": "Kenya Wildlife Service", "url": "https://www.kws.go.ke"}]}'),

('dest-002', 'Amboseli National Park', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200', 'Marvel at Mount Kilimanjaro\'s snow-capped peak while watching elephants roam the plains. Amboseli offers some of the best elephant viewing in Africa with over 1,500 elephants in the park.', 6, '{"content": "Amboseli National Park, located at the foot of Mount Kilimanjaro, is famous for its large elephant herds and stunning views of Africa\'s highest peak. The park covers 392 square kilometers and is home to over 50 species of mammals. The best time to visit is during the dry season (June-October) when animals gather around the swamps.", "sources": [{"title": "Amboseli National Park Guide", "url": "https://www.amboseli.com"}]}'),

('dest-003', 'Tsavo East & West National Parks', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200', 'Explore Kenya\'s largest national park complex covering over 20,000 square kilometers. Tsavo is known for its red elephants, diverse landscapes, and rich history.', 7, '{"content": "Tsavo National Park is divided into East and West sections, together forming one of the world\'s largest game sanctuaries. Tsavo East is known for its vast open plains and red-dusted elephants, while Tsavo West features more diverse landscapes including springs, swamps, and volcanic hills. The park is home to the Big Five and over 500 bird species.", "sources": [{"title": "Tsavo National Park", "url": "https://www.tsavopark.com"}]}'),

('dest-004', 'Lake Nakuru National Park', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200', 'Witness the spectacular pink flamingo flocks at Lake Nakuru, a UNESCO World Heritage Site. The park is also a rhino sanctuary and home to over 450 bird species.', 5, '{"content": "Lake Nakuru National Park is famous for its millions of pink flamingos that create a stunning pink shoreline. The park is also a successful rhino sanctuary, protecting both black and white rhinos. Located in the Great Rift Valley, it offers diverse wildlife viewing including lions, leopards, and over 450 bird species.", "sources": [{"title": "Lake Nakuru Guide", "url": "https://www.lakenakuru.com"}]}'),

('dest-005', 'Samburu National Reserve', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200', 'Discover the unique wildlife of northern Kenya, including the Samburu Special Five: Grevy\'s zebra, Somali ostrich, reticulated giraffe, gerenuk, and Beisa oryx.', 4, '{"content": "Samburu National Reserve offers a unique safari experience in Kenya\'s northern frontier. The reserve is home to species not found in southern parks, including the Samburu Special Five. The Ewaso Ng\'iro River provides a lifeline for wildlife, making it an excellent game viewing destination year-round.", "sources": [{"title": "Samburu Reserve", "url": "https://www.samburu.com"}]}'),

('dest-006', 'Diani Beach', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200', 'Relax on Kenya\'s most beautiful beach with pristine white sand and turquoise waters. Perfect for water sports, diving, and beach relaxation.', 5, '{"content": "Diani Beach is Kenya\'s premier beach destination, stretching 17 kilometers along the Indian Ocean. The beach offers world-class diving, snorkeling, and water sports. The area features luxury resorts, excellent restaurants, and a vibrant nightlife. It\'s the perfect complement to a safari adventure.", "sources": [{"title": "Diani Beach Guide", "url": "https://www.dianibeach.com"}]}');

-- ============================================
-- PACKAGES
-- ============================================
INSERT INTO packages (id, title, destination, type, price, duration, image, images, description, rating, inclusions, exclusions, detailedItinerary) VALUES
('pkg-001', 'Maasai Mara 3-Day Safari', 'Maasai Mara National Reserve', 'Safari', 45000, '3 Days / 2 Nights', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200', 
'["https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200", "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200", "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200"]',
'Experience the magic of Maasai Mara with daily game drives, witness the Big Five, and stay in comfortable tented camps. Perfect for first-time safari goers.',
4.8,
'["Accommodation in tented camp", "All meals (breakfast, lunch, dinner)", "Game drives in 4x4 vehicle", "Professional guide", "Park entry fees", "Airport transfers"]',
'["International flights", "Travel insurance", "Tips and gratuities", "Alcoholic beverages", "Personal expenses"]',
'[{"day": 1, "title": "Arrival and Evening Game Drive", "description": "Pick up from Nairobi at 7:00 AM. Drive to Maasai Mara with stopover at the Great Rift Valley viewpoint. Arrive at camp for lunch. Evening game drive from 4:00 PM to 6:30 PM. Return to camp for dinner and overnight."}, {"day": 2, "title": "Full Day Game Drive", "description": "Early morning game drive at 6:30 AM to catch predators in action. Return for breakfast. Full day game drive with picnic lunch in the park. Search for the Big Five and witness the Great Migration (seasonal). Return to camp for dinner."}, {"day": 3, "title": "Morning Game Drive and Departure", "description": "Early morning game drive at 6:30 AM. Return for breakfast. Check out and drive back to Nairobi with game viewing en route. Arrive in Nairobi by 5:00 PM."}]'),

('pkg-002', 'Amboseli & Tsavo 4-Day Safari', 'Amboseli National Park', 'Safari', 65000, '4 Days / 3 Nights', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
'["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200", "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Combine Amboseli\'s elephant herds with Tsavo\'s diverse landscapes. Enjoy views of Mount Kilimanjaro and explore Kenya\'s largest national park.',
4.7,
'["3 nights accommodation", "All meals", "Game drives", "Professional guide", "Park fees", "Transport in 4x4 vehicle"]',
'["Flights", "Insurance", "Tips", "Drinks", "Personal items"]',
'[{"day": 1, "title": "Nairobi to Amboseli", "description": "Depart Nairobi at 7:00 AM. Drive to Amboseli National Park with scenic views. Arrive for lunch. Afternoon game drive with Mount Kilimanjaro backdrop. Dinner and overnight at lodge."}, {"day": 2, "title": "Amboseli Full Day", "description": "Early morning game drive focusing on elephant herds. Breakfast at lodge. Full day game viewing with picnic lunch. Afternoon drive to see predators and diverse birdlife."}, {"day": 3, "title": "Amboseli to Tsavo West", "description": "Morning game drive in Amboseli. Drive to Tsavo West National Park. Afternoon game drive including visit to Mzima Springs. Dinner and overnight."}, {"day": 4, "title": "Tsavo West and Return", "description": "Early morning game drive in Tsavo West. Breakfast at lodge. Drive back to Nairobi with game viewing in Tsavo East en route. Arrive Nairobi by 6:00 PM."}]'),

('pkg-003', 'Luxury Maasai Mara 5-Day Experience', 'Maasai Mara National Reserve', 'Luxury', 120000, '5 Days / 4 Nights', 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200',
'["https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200", "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Indulge in luxury accommodation, private game drives, and exclusive experiences in the Maasai Mara. Perfect for honeymooners and special occasions.',
4.9,
'["Luxury tented camp accommodation", "All gourmet meals", "Private game drives", "Hot air balloon safari (optional)", "Sundowner drinks", "Bush breakfast", "Spa treatments", "All park fees"]',
'["International flights", "Travel insurance", "Balloon safari (extra cost)", "Premium drinks", "Personal shopping"]',
'[{"day": 1, "title": "Luxury Arrival", "description": "Private transfer from Nairobi to Maasai Mara. Arrive at luxury camp for welcome drinks. Afternoon game drive followed by sundowner. Gourmet dinner under the stars."}, {"day": 2, "title": "Full Day Safari Experience", "description": "Early morning game drive with bush breakfast in the wild. Return to camp for relaxation. Afternoon game drive with sundowner. Evening spa treatment. Fine dining experience."}, {"day": 3, "title": "Hot Air Balloon Safari", "description": "Early morning hot air balloon safari over the Mara (optional). Champagne breakfast in the bush. Afternoon game drive. Cultural visit to Maasai village. Luxury dinner."}, {"day": 4, "title": "Private Game Viewing", "description": "Full day private game drive with picnic lunch. Focus on photography and wildlife behavior. Return to camp for relaxation. Evening game drive. Gourmet dinner."}, {"day": 5, "title": "Final Game Drive and Departure", "description": "Early morning game drive. Return for breakfast. Check out and private transfer back to Nairobi. Arrive by 3:00 PM."}]'),

('pkg-004', 'Lake Nakuru Day Trip', 'Lake Nakuru National Park', 'Budget', 15000, '1 Day', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
'["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200"]',
'Perfect day trip from Nairobi to see flamingos, rhinos, and diverse birdlife at Lake Nakuru National Park.',
4.5,
'["Transport in comfortable vehicle", "Park entry fees", "Professional guide", "Lunch"]',
'["Breakfast", "Dinner", "Drinks", "Tips"]',
'[{"day": 1, "title": "Nairobi to Lake Nakuru", "description": "Early morning departure from Nairobi at 6:00 AM. Drive to Lake Nakuru (3 hours). Game drive around the lake to see flamingos, pelicans, and rhinos. Lunch at a local restaurant. Afternoon game drive. Return to Nairobi by 7:00 PM."}]'),

('pkg-005', 'Samburu Special 3-Day Safari', 'Samburu National Reserve', 'Safari', 55000, '3 Days / 2 Nights', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200',
'["https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Discover the unique wildlife of northern Kenya including the Samburu Special Five. Experience authentic Maasai culture.',
4.6,
'["Accommodation", "All meals", "Game drives", "Cultural visit", "Park fees", "Transport"]',
'["Flights", "Insurance", "Tips", "Drinks"]',
'[{"day": 1, "title": "Journey to Samburu", "description": "Early departure from Nairobi. Scenic drive through central highlands. Arrive at Samburu for lunch. Afternoon game drive to spot the Special Five. Dinner and overnight."}, {"day": 2, "title": "Full Day Safari", "description": "Early morning game drive along Ewaso Ng\'iro River. Breakfast at camp. Full day game viewing with picnic lunch. Afternoon cultural visit to Samburu village. Evening game drive. Dinner."}, {"day": 3, "title": "Final Game Drive", "description": "Early morning game drive. Breakfast. Check out and drive back to Nairobi with stopover at Equator. Arrive Nairobi by 6:00 PM."}]'),

('pkg-006', 'Beach & Safari Combo - 7 Days', 'Diani Beach', 'Honeymoon', 95000, '7 Days / 6 Nights', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
'["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200", "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Combine the best of Kenya: 3 days safari in Tsavo East followed by 4 days beach relaxation at Diani. Perfect honeymoon package.',
4.8,
'["3 nights safari accommodation", "4 nights beach resort", "All meals", "Game drives", "Beach activities", "Airport transfers", "Park fees"]',
'["International flights", "Insurance", "Tips", "Premium drinks", "Water sports (optional)"]',
'[{"day": 1, "title": "Nairobi to Tsavo East", "description": "Morning flight or drive to Tsavo East. Arrive at lodge for lunch. Afternoon game drive. Dinner and overnight."}, {"day": 2, "title": "Tsavo East Safari", "description": "Full day game drives in Tsavo East. Search for red elephants, lions, and diverse wildlife. All meals at lodge."}, {"day": 3, "title": "Tsavo to Diani", "description": "Morning game drive. Transfer to Diani Beach. Arrive at beach resort. Check in and relax. Dinner at resort."}, {"day": 4, "title": "Beach Day 1", "description": "Full day at leisure. Enjoy beach activities, swimming, or simply relax. Optional water sports available. All meals at resort."}, {"day": 5, "title": "Beach Day 2", "description": "Optional day trip to Wasini Island for snorkeling and dolphin watching. Or continue relaxing at the beach. All meals included."}, {"day": 6, "title": "Beach Day 3", "description": "Full day at leisure. Optional activities: diving, jet skiing, or spa treatments. Enjoy resort facilities."}, {"day": 7, "title": "Departure", "description": "Breakfast at resort. Check out and transfer to airport for departure or return to Nairobi."}]'),

('pkg-007', 'Family Safari - Maasai Mara', 'Maasai Mara National Reserve', 'Family', 180000, '4 Days / 3 Nights', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200',
'["https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Family-friendly safari with educational activities, comfortable accommodation, and safe game viewing. Perfect for children.',
4.7,
'["Family-friendly accommodation", "All meals", "Game drives", "Educational activities for kids", "Park fees", "Transport", "Child-friendly guide"]',
'["Flights", "Insurance", "Tips", "Drinks"]',
'[{"day": 1, "title": "Family Arrival", "description": "Depart Nairobi. Drive to Maasai Mara with comfort stops. Arrive at family-friendly camp. Lunch. Afternoon game drive suitable for children. Dinner."}, {"day": 2, "title": "Family Safari Day", "description": "Morning game drive with educational commentary for children. Return for breakfast. Family activities at camp. Afternoon game drive. Evening storytelling around campfire."}, {"day": 3, "title": "Cultural Experience", "description": "Morning game drive. Visit Maasai village for cultural interaction (child-friendly). Return for lunch. Afternoon game drive. Dinner."}, {"day": 4, "title": "Final Drive and Return", "description": "Morning game drive. Breakfast. Check out and drive back to Nairobi. Arrive by 5:00 PM."}]'),

('pkg-008', 'Budget Camping Safari - 3 Days', 'Maasai Mara National Reserve', 'Budget', 35000, '3 Days / 2 Nights', 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200',
'["https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200"]',
'Affordable camping safari in Maasai Mara. Experience the wild without breaking the bank. Great for backpackers and budget travelers.',
4.4,
'["Camping accommodation", "All meals", "Game drives", "Park fees", "Transport", "Camping equipment"]',
'["Sleeping bag rental (optional)", "Flights", "Insurance", "Tips", "Drinks"]',
'[{"day": 1, "title": "Camping Arrival", "description": "Depart Nairobi early. Drive to Maasai Mara. Set up camp. Lunch. Afternoon game drive. Return to camp for dinner around campfire."}, {"day": 2, "title": "Full Day Camping Safari", "description": "Early morning game drive. Return for breakfast. Full day game drive with picnic lunch. Evening return to camp. Dinner."}, {"day": 3, "title": "Final Drive", "description": "Morning game drive. Breakfast. Pack up camp. Drive back to Nairobi. Arrive by 6:00 PM."}]');

-- ============================================
-- TESTIMONIALS
-- ============================================
INSERT INTO testimonials (id, name, role, content, rating) VALUES
('test-001', 'Sarah Johnson', 'Travel Enthusiast from USA', 'Our Maasai Mara safari exceeded all expectations! The guides were knowledgeable, the accommodation was comfortable, and we saw all the Big Five. The Great Migration was absolutely breathtaking. Harob Adventures made our dream trip come true!', 5),

('test-002', 'Michael Chen', 'Photographer from Singapore', 'As a wildlife photographer, I\'ve been on many safaris, but the Amboseli experience with Harob Adventures was exceptional. The views of Kilimanjaro combined with the elephant herds created perfect photo opportunities. Highly professional service!', 5),

('test-003', 'Emma Williams', 'Family Traveler from UK', 'We traveled with our two children (ages 8 and 12) and the family safari package was perfect. The kids learned so much, and the guides were patient and engaging. The accommodation was family-friendly and safe. We\'ll definitely return!', 5),

('test-004', 'David Ochieng', 'Local Traveler from Nairobi', 'I\'ve been on several local tours, but Harob Adventures stands out for their attention to detail and customer service. The Lake Nakuru day trip was well-organized, and we saw amazing wildlife. Great value for money!', 4),

('test-005', 'Maria Rodriguez', 'Honeymooner from Spain', 'Our honeymoon package combining Tsavo and Diani Beach was magical! The safari was exciting, and the beach resort was luxurious. The staff went above and beyond to make our special trip memorable. Thank you, Harob Adventures!', 5),

('test-006', 'James Kariuki', 'Adventure Seeker from Kenya', 'The Samburu Special Five safari was incredible! I finally saw the Grevy\'s zebra and reticulated giraffe. The cultural visit to the Samburu village was authentic and educational. Harob Adventures knows how to showcase Kenya\'s beauty.', 5),

('test-007', 'Lisa Anderson', 'Solo Traveler from Canada', 'As a solo female traveler, I was initially hesitant, but Harob Adventures made me feel safe and welcome throughout. The group was friendly, the guide was excellent, and I made lifelong friends. The Maasai Mara experience was unforgettable!', 5),

('test-008', 'Robert Kimani', 'Corporate Group Leader', 'We organized a team-building safari for 15 people, and Harob Adventures handled everything flawlessly. From transportation to accommodation to activities, everything was perfectly coordinated. Our team had an amazing experience!', 5);

-- ============================================
-- FAQs
-- ============================================
INSERT INTO faqs (id, question, answer) VALUES
('faq-001', 'What is the best time to visit Kenya for a safari?', 'The best time for safaris in Kenya is during the dry seasons: January to March and July to October. The Great Migration in Maasai Mara typically occurs from July to October, making this peak season. However, Kenya offers excellent game viewing year-round.'),

('faq-002', 'Do I need vaccinations before traveling to Kenya?', 'Yes, you should be up to date on routine vaccinations. Yellow fever vaccination is required if arriving from a yellow fever endemic country. Malaria prophylaxis is recommended. Consult your doctor or travel clinic 4-6 weeks before departure.'),

('faq-003', 'What should I pack for a Kenyan safari?', 'Pack light, neutral-colored clothing (khaki, beige, olive), comfortable walking shoes, a hat, sunglasses, sunscreen, insect repellent, binoculars, camera, and a light jacket for early morning game drives. Avoid bright colors and black/blue clothing as they attract tsetse flies.'),

('faq-004', 'Is it safe to travel to Kenya?', 'Kenya is generally safe for tourists, especially in national parks and tourist areas. However, it\'s important to follow your guide\'s instructions, avoid isolated areas in cities, and take standard travel precautions. We provide 24/7 support for all our clients.'),

('faq-005', 'What currency is used?', 'We accept US Dollars (USD) as our primary currency. Credit cards are accepted at most lodges and hotels. ATMs are available in major towns and cities.'),

('faq-006', 'Are children allowed on safaris?', 'Yes! We offer family-friendly safari packages suitable for children. However, some lodges have age restrictions. Children under 5 may have restrictions on certain activities. Please inform us when booking so we can recommend appropriate packages.'),

('faq-007', 'What is included in the safari package price?', 'Typically included: accommodation, all meals, game drives, park entry fees, professional guide, and transport. Not included: international flights, travel insurance, tips, alcoholic beverages, and personal expenses. Check individual package details for specifics.'),

('faq-008', 'Can I customize my safari itinerary?', 'Absolutely! We specialize in creating customized itineraries based on your preferences, budget, and time constraints. Contact us to discuss your dream safari, and we\'ll create a personalized package just for you.'),

('faq-009', 'What wildlife can I expect to see?', 'Kenya is home to the Big Five (lion, leopard, elephant, buffalo, rhino) and many other species including cheetahs, giraffes, zebras, wildebeest, hippos, crocodiles, and over 1,000 bird species. Specific sightings depend on the park and season.'),

('faq-010', 'Do you offer airport transfers?', 'Yes, we provide airport transfers for all our packages. Transfers are included in most packages, but can also be arranged separately. Please inform us of your flight details when booking.'),

('faq-011', 'What is the Great Migration?', 'The Great Migration is an annual movement of over 1.5 million wildebeest, 200,000 zebras, and 350,000 gazelles between Tanzania\'s Serengeti and Kenya\'s Maasai Mara. It\'s one of nature\'s greatest spectacles, typically occurring from July to October in Kenya.'),

('faq-012', 'Are vegetarian/vegan meals available?', 'Yes, we can accommodate dietary restrictions including vegetarian, vegan, halal, and kosher meals. Please inform us of any dietary requirements when booking, and we\'ll ensure your needs are met throughout your safari.');

-- ============================================
-- BLOG POSTS
-- ============================================
INSERT INTO posts (id, created_at, title, slug, content, excerpt, featured_image, author_name, tags, status) VALUES
('post-001', '2024-01-15 10:00:00', 'The Ultimate Guide to the Great Migration in Maasai Mara', 'ultimate-guide-great-migration-maasai-mara', 
'# The Ultimate Guide to the Great Migration in Maasai Mara

The Great Migration is one of the most spectacular wildlife events on Earth. Every year, over 1.5 million wildebeest, accompanied by hundreds of thousands of zebras and gazelles, make the treacherous journey from Tanzania\'s Serengeti to Kenya\'s Maasai Mara in search of fresh grazing grounds.

## When Does the Migration Happen?

The migration typically reaches Kenya\'s Maasai Mara between **July and October**, with the peak crossing of the Mara River usually occurring in **August and September**. However, nature doesn\'t follow a strict calendar, and timing can vary based on rainfall patterns.

## What Makes It Special?

The river crossings are the most dramatic moments of the migration. Thousands of animals gather on the riverbanks, hesitating before plunging into crocodile-infested waters. It\'s a life-or-death spectacle that showcases the raw power of nature.

## Best Viewing Spots

- **Mara River**: The main crossing point where most dramatic scenes occur
- **Sand River**: Another popular crossing point
- **Talek River**: Northern crossing area

## Photography Tips

- Bring a telephoto lens (at least 200mm)
- Arrive early for the best light
- Be patient - crossings can take hours
- Respect wildlife and maintain safe distances

## Planning Your Visit

Book your safari well in advance, especially for July-October. Accommodation fills up quickly during peak migration season. Consider staying 3-4 days to maximize your chances of witnessing a crossing.

The Great Migration is truly a once-in-a-lifetime experience that every wildlife enthusiast should witness at least once.',
'The Great Migration in Maasai Mara is nature\'s greatest spectacle. Learn when to visit, where to watch, and how to capture this incredible event.',
'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200',
'Harob Adventures Team',
'["safari", "maasai-mara", "great-migration", "wildlife", "kenya"]',
'published'),

('post-002', '2024-02-10 14:30:00', 'Top 10 Wildlife Photography Tips for Kenyan Safaris', 'top-10-wildlife-photography-tips-kenyan-safaris',
'# Top 10 Wildlife Photography Tips for Kenyan Safaris

Kenya offers some of the world\'s best wildlife photography opportunities. Whether you\'re a beginner or experienced photographer, these tips will help you capture stunning safari images.

## 1. Golden Hour is Your Friend

The best light for wildlife photography occurs during the **golden hours** - just after sunrise (6:30-8:00 AM) and before sunset (5:00-6:30 PM). The warm, soft light creates beautiful colors and reduces harsh shadows.

## 2. Use a Telephoto Lens

A telephoto lens (200mm minimum, 400-600mm ideal) is essential for wildlife photography. It allows you to capture animals from a safe distance without disturbing them.

## 3. Master Your Camera Settings

- **Aperture Priority Mode**: Use f/5.6 to f/8 for sharp wildlife shots
- **Fast Shutter Speed**: 1/500s minimum, 1/1000s for action shots
- **ISO**: Start at 400, increase as needed for low light

## 4. Focus on the Eyes

Always focus on the animal\'s eyes. Sharp eyes make a photo engaging, even if other parts are slightly out of focus.

## 5. Use Continuous Shooting Mode

Wildlife is unpredictable. Use burst mode to capture multiple frames and increase your chances of getting the perfect shot.

## 6. Tell a Story

Don\'t just photograph animals - capture their behavior, interactions, and environment. A lion yawning or elephants playing tells a story.

## 7. Respect Wildlife

Maintain safe distances. Never stress animals for a photo. Your safety and the animals\' wellbeing come first.

## 8. Pack Extra Batteries and Memory Cards

Safari days are long, and you\'ll take hundreds of photos. Always carry spare batteries and multiple memory cards.

## 9. Clean Your Equipment

Dust is a major issue on safaris. Keep your camera and lenses clean. Use a blower brush and microfiber cloths.

## 10. Practice Patience

Great wildlife photography requires patience. Wait for the right moment, the perfect light, and natural behavior.

## Bonus: Post-Processing

Learn basic editing skills. Adjusting exposure, contrast, and sharpness can transform a good photo into a great one.

Remember, the best camera is the one you have with you. Don\'t let equipment limitations stop you from capturing amazing moments!',
'Master wildlife photography on your Kenyan safari with these essential tips from professional photographers.',
'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
'Harob Adventures Team',
'["photography", "safari", "wildlife", "tips", "kenya"]',
'published'),

('post-003', '2024-03-05 09:15:00', 'Family Safari Guide: Making Memories with Kids in Kenya', 'family-safari-guide-making-memories-kids-kenya',
'# Family Safari Guide: Making Memories with Kids in Kenya

Taking children on a safari can be one of the most rewarding family experiences. Kenya offers excellent family-friendly safari options that are both educational and exciting for kids of all ages.

## Is a Safari Suitable for Children?

Yes! With proper planning, safaris are wonderful for families. Children as young as 5 can enjoy and learn from the experience. Many lodges offer family-friendly facilities and activities.

## Best Destinations for Families

### Maasai Mara
- Wide open plains perfect for game viewing
- Family-friendly lodges with pools
- Educational programs for kids

### Lake Nakuru
- Easy day trip from Nairobi
- Great for bird watching
- Rhino sanctuary educational

### Amboseli
- Large elephant herds (kids love elephants!)
- Views of Mount Kilimanjaro
- Shorter travel time

## What to Pack for Kids

- Comfortable, neutral-colored clothing
- Sun hats and sunglasses
- Child-sized binoculars
- Activity books about African wildlife
- Snacks and water bottles
- First aid kit

## Safety Considerations

- Always follow guide instructions
- Keep children seated during game drives
- Never allow children to approach wildlife
- Ensure lodges have child-friendly facilities
- Check age restrictions for activities

## Educational Opportunities

Safaris are incredible learning experiences:
- Learn about animal behavior
- Understand ecosystems and conservation
- Experience different cultures
- Develop appreciation for nature

## Keeping Kids Engaged

- Make it a game: "Who can spot the most animals?"
- Bring wildlife identification books
- Take breaks for snacks and stretching
- Visit cultural centers for variety
- Let kids take photos with their own cameras

## Recommended Family Packages

We offer specially designed family safari packages with:
- Child-friendly accommodation
- Educational activities
- Flexible schedules
- Safe game viewing
- Family-oriented guides

## Tips for Success

1. **Start with shorter trips** if it\'s your first family safari
2. **Choose comfortable accommodation** - kids need good rest
3. **Pack familiar snacks** from home
4. **Maintain routines** as much as possible
5. **Be flexible** - kids may need breaks
6. **Celebrate small wins** - every animal sighting is exciting!

A family safari creates memories that last a lifetime. Your children will learn about wildlife, conservation, and different cultures while having an amazing adventure!',
'Plan the perfect family safari in Kenya with our comprehensive guide covering safety, education, and fun for kids.',
'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200',
'Harob Adventures Team',
'["family", "safari", "kids", "kenya", "travel"]',
'published'),

('post-004', '2024-03-20 11:00:00', 'Combining Beach and Safari: The Perfect Kenyan Holiday', 'combining-beach-safari-perfect-kenyan-holiday',
'# Combining Beach and Safari: The Perfect Kenyan Holiday

Why choose between a safari and a beach holiday when you can have both? Kenya offers the unique opportunity to experience world-class wildlife viewing and pristine tropical beaches in a single trip.

## The Best of Both Worlds

Kenya is one of the few countries where you can go on an incredible safari in the morning and relax on a beautiful beach in the afternoon. This combination makes for an unforgettable vacation.

## Popular Combinations

### Maasai Mara + Diani Beach
- 3-4 days safari in Maasai Mara
- 4-5 days at Diani Beach
- Perfect for honeymooners and couples

### Tsavo + Mombasa
- Explore Tsavo East and West
- Relax in Mombasa\'s beach resorts
- Great for families

### Amboseli + Watamu
- Elephant viewing in Amboseli
- Marine park and beach in Watamu
- Ideal for nature lovers

## Why This Combination Works

1. **Variety**: Experience both adventure and relaxation
2. **Value**: Get two different vacation experiences
3. **Convenience**: Easy domestic flights between destinations
4. **Climate**: Perfect weather year-round
5. **Culture**: Experience both inland and coastal cultures

## Planning Your Itinerary

### Option 1: Safari First, Beach Second
- Start with the excitement of safari
- End with relaxing beach time
- Return home refreshed

### Option 2: Beach First, Safari Second
- Begin with beach relaxation
- Build up to safari adventure
- End on a high note

## What to Expect

### Safari Portion
- Early morning game drives
- Afternoon game viewing
- Comfortable lodges or tented camps
- All meals included

### Beach Portion
- Pristine white sand beaches
- Crystal clear turquoise waters
- Water sports and activities
- Luxury resorts or boutique hotels

## Activities Available

### Safari Activities
- Game drives
- Bird watching
- Cultural visits
- Hot air balloon safaris (optional)

### Beach Activities
- Snorkeling and diving
- Water sports
- Beach relaxation
- Island excursions
- Spa treatments

## Best Time to Visit

- **Dry Season (Jan-Mar, Jul-Oct)**: Best for safari
- **Beach**: Great year-round, but avoid long rains (Apr-May)
- **Peak Season**: July-October (Great Migration)

## Package Options

We offer various combination packages:
- 7-day Safari & Beach combo
- 10-day extended combination
- Customizable itineraries
- Honeymoon specials

## Travel Tips

- Book domestic flights in advance
- Pack for both safari and beach
- Allow travel time between destinations
- Consider travel insurance
- Stay hydrated in both environments

Combining safari and beach gives you the ultimate Kenyan experience - adventure, wildlife, relaxation, and tropical paradise all in one incredible trip!',
'Discover why combining a Kenyan safari with a beach holiday creates the perfect vacation experience.',
'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
'Harob Adventures Team',
'["beach", "safari", "kenya", "travel", "vacation"]',
'published');

-- ============================================
-- UPDATE DESTINATION PACKAGE COUNTS
-- ============================================
UPDATE destinations SET packageCount = (
    SELECT COUNT(*) FROM packages WHERE packages.destination = destinations.name
) WHERE id IN ('dest-001', 'dest-002', 'dest-003', 'dest-004', 'dest-005', 'dest-006');

