import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bakery.com' },
    update: {},
    create: {
      email: 'admin@bakery.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
      phone: '+1234567890',
      address: '123 Bakery Street, Sweet City',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create test customer
  const customerPassword = await bcrypt.hash('Customer123!', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      email: 'customer@test.com',
      password: customerPassword,
      name: 'Test Customer',
      role: 'CUSTOMER',
      phone: '+1987654321',
      address: '456 Sweet Avenue, Cake Town',
    },
  });
  console.log('✅ Created test customer:', customer.email);

  // Create categories
  const categories = [
    {
      name: 'Cakes',
      slug: 'cakes',
      description: 'Delicious cakes for every occasion',
      image: '/images/categories/cakes.jpg',
    },
    {
      name: 'Pastries',
      slug: 'pastries',
      description: 'Fresh and flaky pastries',
      image: '/images/categories/pastries.jpg',
    },
    {
      name: 'Breads',
      slug: 'breads',
      description: 'Freshly baked breads daily',
      image: '/images/categories/breads.jpg',
    },
    {
      name: 'Cookies',
      slug: 'cookies',
      description: 'Crispy and chewy cookies',
      image: '/images/categories/cookies.jpg',
    },
    {
      name: 'Cupcakes',
      slug: 'cupcakes',
      description: 'Mini cakes with big flavors',
      image: '/images/categories/cupcakes.jpg',
    },
  ];

  const createdCategories = [];
  for (const category of categories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    createdCategories.push(created);
    console.log('✅ Created category:', created.name);
  }

  // Create products
  const products = [
    // Cakes
    {
      name: 'Chocolate Fudge Cake',
      slug: 'chocolate-fudge-cake',
      description: 'Rich chocolate cake with creamy fudge frosting',
      price: 45.99,
      discount: 10,
      image: '/images/products/chocolate-cake.jpg',
      ingredients: 'Flour, Cocoa, Sugar, Eggs, Butter, Cream',
      stock: 15,
      featured: true,
      categoryId: createdCategories[0].id,
    },
    {
      name: 'Vanilla Dream Cake',
      slug: 'vanilla-dream-cake',
      description: 'Classic vanilla cake with buttercream frosting',
      price: 39.99,
      discount: 0,
      image: '/images/products/vanilla-cake.jpg',
      ingredients: 'Flour, Vanilla, Sugar, Eggs, Butter, Cream',
      stock: 20,
      featured: true,
      categoryId: createdCategories[0].id,
    },
    {
      name: 'Red Velvet Cake',
      slug: 'red-velvet-cake',
      description: 'Moist red velvet with cream cheese frosting',
      price: 49.99,
      discount: 15,
      image: '/images/products/red-velvet-cake.jpg',
      ingredients: 'Flour, Cocoa, Red Coloring, Sugar, Eggs, Cream Cheese',
      stock: 10,
      featured: true,
      categoryId: createdCategories[0].id,
    },
    // Pastries
    {
      name: 'Croissant',
      slug: 'croissant',
      description: 'Buttery and flaky French croissant',
      price: 3.99,
      discount: 0,
      image: '/images/products/croissant.jpg',
      ingredients: 'Flour, Butter, Yeast, Sugar, Salt',
      stock: 50,
      featured: false,
      categoryId: createdCategories[1].id,
    },
    {
      name: 'Danish Pastry',
      slug: 'danish-pastry',
      description: 'Sweet pastry with fruit filling',
      price: 4.99,
      discount: 0,
      image: '/images/products/danish.jpg',
      ingredients: 'Flour, Butter, Fruit Jam, Sugar, Eggs',
      stock: 40,
      featured: false,
      categoryId: createdCategories[1].id,
    },
    {
      name: 'Eclair',
      slug: 'eclair',
      description: 'Cream-filled pastry with chocolate glaze',
      price: 5.99,
      discount: 10,
      image: '/images/products/eclair.jpg',
      ingredients: 'Flour, Eggs, Cream, Chocolate, Sugar',
      stock: 30,
      featured: true,
      categoryId: createdCategories[1].id,
    },
    // Breads
    {
      name: 'Sourdough Bread',
      slug: 'sourdough-bread',
      description: 'Artisan sourdough with crispy crust',
      price: 6.99,
      discount: 0,
      image: '/images/products/sourdough.jpg',
      ingredients: 'Flour, Water, Salt, Sourdough Starter',
      stock: 25,
      featured: false,
      categoryId: createdCategories[2].id,
    },
    {
      name: 'Whole Wheat Bread',
      slug: 'whole-wheat-bread',
      description: 'Healthy whole wheat bread',
      price: 5.49,
      discount: 0,
      image: '/images/products/wheat-bread.jpg',
      ingredients: 'Whole Wheat Flour, Water, Yeast, Honey',
      stock: 30,
      featured: false,
      categoryId: createdCategories[2].id,
    },
    {
      name: 'Baguette',
      slug: 'baguette',
      description: 'Classic French baguette',
      price: 4.99,
      discount: 0,
      image: '/images/products/baguette.jpg',
      ingredients: 'Flour, Water, Yeast, Salt',
      stock: 35,
      featured: false,
      categoryId: createdCategories[2].id,
    },
    // Cookies
    {
      name: 'Chocolate Chip Cookies',
      slug: 'chocolate-chip-cookies',
      description: 'Classic cookies with chocolate chips',
      price: 8.99,
      discount: 5,
      image: '/images/products/choc-chip-cookies.jpg',
      ingredients: 'Flour, Butter, Sugar, Chocolate Chips, Eggs',
      stock: 60,
      featured: true,
      categoryId: createdCategories[3].id,
    },
    {
      name: 'Oatmeal Raisin Cookies',
      slug: 'oatmeal-raisin-cookies',
      description: 'Chewy oatmeal cookies with raisins',
      price: 7.99,
      discount: 0,
      image: '/images/products/oatmeal-cookies.jpg',
      ingredients: 'Oats, Flour, Raisins, Butter, Sugar',
      stock: 45,
      featured: false,
      categoryId: createdCategories[3].id,
    },
    {
      name: 'Sugar Cookies',
      slug: 'sugar-cookies',
      description: 'Sweet and simple sugar cookies',
      price: 6.99,
      discount: 0,
      image: '/images/products/sugar-cookies.jpg',
      ingredients: 'Flour, Sugar, Butter, Eggs, Vanilla',
      stock: 50,
      featured: false,
      categoryId: createdCategories[3].id,
    },
    // Cupcakes
    {
      name: 'Vanilla Cupcakes',
      slug: 'vanilla-cupcakes',
      description: 'Light and fluffy vanilla cupcakes',
      price: 12.99,
      discount: 0,
      image: '/images/products/vanilla-cupcakes.jpg',
      ingredients: 'Flour, Vanilla, Sugar, Eggs, Butter, Frosting',
      stock: 40,
      featured: false,
      categoryId: createdCategories[4].id,
    },
    {
      name: 'Chocolate Cupcakes',
      slug: 'chocolate-cupcakes',
      description: 'Rich chocolate cupcakes with frosting',
      price: 13.99,
      discount: 10,
      image: '/images/products/chocolate-cupcakes.jpg',
      ingredients: 'Flour, Cocoa, Sugar, Eggs, Butter, Frosting',
      stock: 35,
      featured: true,
      categoryId: createdCategories[4].id,
    },
    {
      name: 'Red Velvet Cupcakes',
      slug: 'red-velvet-cupcakes',
      description: 'Mini red velvet cakes with cream cheese frosting',
      price: 14.99,
      discount: 0,
      image: '/images/products/red-velvet-cupcakes.jpg',
      ingredients: 'Flour, Cocoa, Red Coloring, Sugar, Cream Cheese',
      stock: 30,
      featured: false,
      categoryId: createdCategories[4].id,
    },
  ];

  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
    console.log('✅ Created product:', created.name);
  }

  // Create cart for customer
  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: {
      userId: customer.id,
    },
  });
  console.log('✅ Created cart for customer');

  console.log('🎉 Seeding completed successfully!');
  console.log('\n📝 Login credentials:');
  console.log('Admin: admin@bakery.com / Admin123!');
  console.log('Customer: customer@test.com / Customer123!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
