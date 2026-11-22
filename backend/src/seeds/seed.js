import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

async function seed() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is missing. Pass --env-file=.env or set it.');
  }

  await mongoose.connect(env.mongoUri);
  console.log('Connected to MongoDB');

  await Promise.all([
    Order.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({}),
  ]);
  console.log('Cleared existing users, products, and orders');

  const passwordHash = await bcrypt.hash('artisan123', 10);

  const [meera, arjun, lata, buyer] = await User.create([
    {
      name: 'Meera Devi, Kutch',
      email: 'meera@kalaghar.app',
      password: passwordHash,
      role: 'seller',
    },
    {
      name: 'Arjun Soni, Channapatna',
      email: 'arjun@kalaghar.app',
      password: passwordHash,
      role: 'seller',
    },
    {
      name: 'Lata Bai, Jaipur',
      email: 'lata@kalaghar.app',
      password: passwordHash,
      role: 'seller',
    },
    {
      name: 'Aarav Sharma',
      email: 'buyer@kalaghar.app',
      password: passwordHash,
      role: 'buyer',
    },
  ]);

  // Curated catalog sourced from Indiahandmade.com (Ministry of Textiles, Govt. of India)
  const products = [
    {
      name: 'Blue Pottery Fish Ashtray',
      category: 'Pottery',
      price: 1499,
      stock: 10,
      story:
        'Jaipur Blue Pottery crafted from ground quartz stone rather than clay, hand-painted with cobalt, yellow, and maroon motifs.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/m/g/mg_2638-600x667_900x1000.jpeg',
      seller: lata._id,
      sellerName: lata.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Longpi Stone Triangular Nut Bowl',
      category: 'Pottery',
      price: 500,
      stock: 14,
      story:
        'From Longpi village in Manipur: hand-shaped black serpentinite stone and clay bowl bonfire-fired with a woven cane rim.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/i/m/img-20251215-wa0070_2_-_sahil_thakur.jpg',
      seller: lata._id,
      sellerName: lata.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handmade Pottery Handi',
      category: 'Pottery',
      price: 450,
      stock: 18,
      story:
        'Natural clay handi shaped using age-old wheel methods for slow cooking, pickle storage, or authentic rustic serving.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/i/m/img_20250721_164258792_hdr_-_sahil_thakur_1_.png',
      seller: lata._id,
      sellerName: lata.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handwoven Striped Linen Stole',
      category: 'Textiles',
      price: 2700,
      stock: 9,
      story:
        'Naturally dyed, handwoven black, white, and grey striped linen stole crafted by weavers in remote Himalayan villages.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__background__659.png',
      seller: meera._id,
      sellerName: meera.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Eri-Tussar Silk Stole (Ochre)',
      category: 'Textiles',
      price: 4100,
      stock: 6,
      story:
        'Lustrous handwoven Eri-Tussar silk stole in warm mustard ochre with subtle black accents dyed using natural botanicals.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__expand__27370.png',
      seller: meera._id,
      sellerName: meera.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handmade Applique Cushion Cover',
      category: 'Textiles',
      price: 350,
      stock: 20,
      story:
        'Hand-stitched cotton applique cushion cover featuring vibrant traditional patchwork motifs crafted for living spaces.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/w/h/whatsapp_image_2023-07-13_at_4.57.11_pm.jpeg',
      seller: meera._id,
      sellerName: meera.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Wooden Stick Damroo Toy',
      category: 'Woodcraft',
      price: 850,
      stock: 15,
      story:
        'Miniature carved wooden hand-held drum crafted in Uttar Pradesh; rolling the stick briskly creates playful percussion beats.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__assistant__84262.png',
      seller: arjun._id,
      sellerName: arjun.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handmade Wooden Rabbit Toy',
      category: 'Woodcraft',
      price: 1090,
      stock: 12,
      story:
        'Eco-friendly honey-toned carved wooden rabbit mounted on smooth walnut wheels with a hand-tied fabric collar and safe finish.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__assistant__84264.png',
      seller: arjun._id,
      sellerName: arjun.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handcarved Wooden Eagle',
      category: 'Woodcraft',
      price: 2900,
      stock: 7,
      story:
        'Sculpted from seasoned hardwood by traditional Indian carvers, capturing detailed feather textures in a natural wood finish.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__expand__14989.png',
      seller: arjun._id,
      sellerName: arjun.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Crochet & Metal Tassel Earrings',
      category: 'Jewellery',
      price: 419,
      stock: 16,
      story:
        'Handcrafted by rural Bihar women artisans pairing antique-finish metal motifs with knotted pink silk-thread crochet tassels.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__expand__64090.png',
      seller: lata._id,
      sellerName: lata.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Radha Krishna Canvas Necklace Set',
      category: 'Jewellery',
      price: 400,
      stock: 11,
      story:
        'Lightweight hand-painted canvas fabric necklace and matching earrings depicting Radha Krishna artwork by Madhya Pradesh artisans.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/1/6/1663030314377.jpg',
      seller: lata._id,
      sellerName: lata.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handmade Bidri Peacock Statue',
      category: 'Home Decor',
      price: 2200,
      stock: 0,
      story:
        'GI-tagged Bidriware from Bidar, Karnataka: blackened zinc-copper alloy delicately inlaid with pure silver sheets.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/k/h/khaja_miyan_bidri_works_3_page-0008.jpg',
      seller: arjun._id,
      sellerName: arjun.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Handcrafted Terracotta Tortoise',
      category: 'Home Decor',
      price: 1600,
      stock: 3,
      story:
        'Hand-moulded clay terracotta tortoise planter symbolizing longevity and rustic Indian garden craft for desks and balconies.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/f/r/freepik__assistant__11239.png',
      seller: meera._id,
      sellerName: meera.name,
      handmadeConfirmed: true,
    },
    {
      name: 'Sheesham Wood Corner Table',
      category: 'Home Decor',
      price: 12000,
      stock: 4,
      story:
        'Handcrafted solid Sheesham rosewood corner table shaped by Indian woodworkers showcasing warm natural timber grain.',
      image:
        'https://img.indiahandmade.com/catalog/product/cache/4936290bf7682d5a4187df0f27af598f/c/_/c_1_1_1.jpg',
      seller: arjun._id,
      sellerName: arjun.name,
      handmadeConfirmed: true,
    },
  ];

  const inserted = await Product.create(products);
  console.log(
    `Seeded 4 users (3 sellers, 1 buyer: ${buyer.email}) and ${inserted.length} IndiaHandmade products.`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
