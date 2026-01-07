# Loading Demo Content

This guide will help you load the demo content into your Harob Adventures database.

## Prerequisites

1. Database is created and configured
2. Database credentials are set in `api.php`
3. You have access to MySQL command line or phpMyAdmin

## Method 1: Using MySQL Command Line

```bash
mysql -u your_username -p harob_adventures < demo_content.sql
```

Enter your MySQL password when prompted.

## Method 2: Using phpMyAdmin

1. Log into phpMyAdmin
2. Select the `harob_adventures` database
3. Click on the "Import" tab
4. Choose the `demo_content.sql` file
5. Click "Go" to execute

## Method 3: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your database
3. Go to File → Open SQL Script
4. Select `demo_content.sql`
5. Click the execute button (lightning bolt icon)

## What's Included

The demo content includes:

### Destinations (6)
- Maasai Mara National Reserve
- Amboseli National Park
- Tsavo East & West National Parks
- Lake Nakuru National Park
- Samburu National Reserve
- Diani Beach

### Tour Packages (8)
- Maasai Mara 3-Day Safari ($450)
- Amboseli & Tsavo 4-Day Safari ($650)
- Luxury Maasai Mara 5-Day Experience ($1,200)
- Lake Nakuru Day Trip ($150)
- Samburu Special 3-Day Safari ($550)
- Beach & Safari Combo - 7 Days ($950)
- Family Safari - Maasai Mara ($1,800)
- Budget Camping Safari - 3 Days ($350)

### Testimonials (8)
- Reviews from various travelers with 4-5 star ratings

### FAQs (12)
- Common questions about safaris, travel, safety, and more

### Blog Posts (4)
- The Ultimate Guide to the Great Migration
- Top 10 Wildlife Photography Tips
- Family Safari Guide
- Combining Beach and Safari

## Verification

After loading, verify the content:

```sql
SELECT COUNT(*) FROM destinations;
-- Should return 6

SELECT COUNT(*) FROM packages;
-- Should return 8

SELECT COUNT(*) FROM testimonials;
-- Should return 8

SELECT COUNT(*) FROM faqs;
-- Should return 12

SELECT COUNT(*) FROM posts;
-- Should return 4
```

## Notes

- All prices are in US Dollars (USD)
- Images use Unsplash placeholder URLs - replace with your own images
- The content is realistic but fictional
- You can modify any content after loading
- Package counts for destinations are automatically calculated

## Troubleshooting

### Error: Table doesn't exist
- Make sure you've initialized the database first
- Run `/api.php?action=init` or access the API once to create tables

### Error: Duplicate entry
- If you get duplicate key errors, the content may already be loaded
- You can delete existing records first:
  ```sql
  DELETE FROM packages;
  DELETE FROM destinations;
  DELETE FROM testimonials;
  DELETE FROM faqs;
  DELETE FROM posts;
  ```

### JSON Error
- Make sure your MySQL version supports JSON (5.7.8+)
- The backend stores JSON as TEXT, so this should work on older versions too

## Customization

Feel free to modify the content:
- Update prices to match your rates
- Replace image URLs with your own photos
- Add more destinations and packages
- Customize testimonials with real reviews
- Add more FAQs based on common questions

Enjoy your demo content!

