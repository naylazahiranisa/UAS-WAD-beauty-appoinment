import { PrismaClient } from '../src/@generated/prisma/client.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const customerPassword = await bcrypt.hash('customer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@beautyappointment.com' },
    update: {},
    create: { name: 'Admin Beauty', email: 'admin@beautyappointment.com', passwordHash: adminPassword, role: 'ADMIN', phone: '08123456789' },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: { name: 'Customer Test', email: 'customer@test.com', passwordHash: customerPassword, role: 'CUSTOMER', phone: '08987654321' },
  });

  const branch1 = await prisma.branch.upsert({
    where: { id: 1 },
    update: { imageUrl: '/images/branches/aura.jpg' },
    create: { name: 'Aura Salon - Downtown', address: 'Jl. Sudirman No. 123, Jakarta', city: 'Jakarta', phone: '021-12345678', lat: -6.2088, lng: 106.8456, rating: 4.7, openTime: '09:00', closeTime: '21:00', imageUrl: '/images/branches/aura.jpg' },
  });

  const branch2 = await prisma.branch.upsert({
    where: { id: 2 },
    update: { imageUrl: '/images/branches/grace-spa.jpg' },
    create: { name: 'Grace Spa - East Side', address: 'Jl. Thamrin No. 45, Jakarta', city: 'Jakarta', phone: '021-87654321', lat: -6.1953, lng: 106.8228, rating: 4.5, openTime: '10:00', closeTime: '22:00', imageUrl: '/images/branches/grace-spa.jpg' },
  });

  const branch3 = await prisma.branch.upsert({
    where: { id: 3 },
    update: { imageUrl: '/images/branches/luxe-beauty-lounge.jpg', isActive: false },
    create: { name: 'Luxe Beauty Lounge', address: 'Jl. Gatot Subroto No. 78, Jakarta', city: 'Jakarta', phone: '021-45678901', lat: -6.2250, lng: 106.8160, rating: 4.6, openTime: '08:00', closeTime: '20:00', imageUrl: '/images/branches/luxe-beauty-lounge.jpg', isActive: false },
  });

  const catFacial = 'Facial';
  const catMassage = 'Massage';
  const catNails = 'Nails';
  const catHair = 'Hair';

  const s1 = await prisma.service.upsert({
    where: { id: 1 }, update: { imageUrl: '/images/services/deep-hydration-facial.jpg' },
    create: { name: 'Deep Hydration Facial', category: catFacial, description: 'Intensive facial treatment that deeply hydrates and rejuvenates your skin, leaving it radiant and smooth.', price: 85, durationMins: 60, isFeatured: true, branchId: branch1.id, imageUrl: '/images/services/deep-hydration-facial.jpg' },
  });
  const s2 = await prisma.service.upsert({
    where: { id: 2 }, update: { imageUrl: '/images/services/aromatherapy-swedish-massage.jpg' },
    create: { name: 'Aromatherapy Swedish Massage', category: catMassage, description: 'Relaxing full-body massage using aromatic essential oils to ease tension and promote wellness.', price: 120, durationMins: 90, isFeatured: true, branchId: branch1.id, imageUrl: '/images/services/aromatherapy-swedish-massage.jpg' },
  });
  const s3 = await prisma.service.upsert({
    where: { id: 3 }, update: { imageUrl: '/images/services/signature-gel-manicure.jpg' },
    create: { name: 'Signature Gel Manicure', category: catNails, description: 'Premium gel manicure with long-lasting color and perfect nail shaping.', price: 50, durationMins: 45, isFeatured: true, branchId: branch2.id, imageUrl: '/images/services/signature-gel-manicure.jpg' },
  });
  const s4 = await prisma.service.upsert({
    where: { id: 4 }, update: { imageUrl: '/images/services/restorative-hair-spa.jpg' },
    create: { name: 'Restorative Hair Spa', category: catHair, description: 'Deep conditioning treatment that restores vitality and shine to damaged hair.', price: 75, durationMins: 60, isFeatured: false, branchId: branch2.id, imageUrl: '/images/services/restorative-hair-spa.jpg' },
  });
  const s5 = await prisma.service.upsert({
    where: { id: 5 }, update: { imageUrl: '/images/services/led-light-therapy.jpg' },
    create: { name: 'LED Light Therapy', category: catFacial, description: 'Advanced LED light treatment targeting acne, aging, and skin tone issues.', price: 60, durationMins: 45, isFeatured: false, branchId: branch1.id, imageUrl: '/images/services/led-light-therapy.jpg' },
  });
  const s6 = await prisma.service.upsert({
    where: { id: 6 }, update: { imageUrl: '/images/services/hot-stone-therapy.jpg' },
    create: { name: 'Hot Stone Therapy', category: catMassage, description: 'Therapeutic massage using heated basalt stones to melt away deep muscle tension.', price: 140, durationMins: 90, isFeatured: false, branchId: branch2.id, imageUrl: '/images/services/hot-stone-therapy.jpg' },
  });

  const t1 = await prisma.therapist.upsert({
    where: { id: 1 }, update: {},
    create: { branchId: branch1.id, name: 'Sarah Jenkins', level: 'SENIOR', specialties: JSON.stringify(['Facial', 'Massage']), avatarUrl: '/images/therapists/sarah.jpg' },
  });
  const t2 = await prisma.therapist.upsert({
    where: { id: 2 }, update: {},
    create: { branchId: branch1.id, name: 'Michael Chen', level: 'SPECIALIST', specialties: JSON.stringify(['Massage', 'Therapy']), avatarUrl: '/images/therapists/michael.jpg' },
  });
  const t3 = await prisma.therapist.upsert({
    where: { id: 3 }, update: {},
    create: { branchId: branch2.id, name: 'Jessica Lee', level: 'MASTER', specialties: JSON.stringify(['Nails', 'Facial']), avatarUrl: '/images/therapists/jessica.jpg' },
  });
  const t4 = await prisma.therapist.upsert({
    where: { id: 4 }, update: {},
    create: { branchId: branch2.id, name: 'David Miller', level: 'SENIOR', specialties: JSON.stringify(['Hair', 'Massage']), avatarUrl: '/images/therapists/david.jpg' },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 5);

  await prisma.booking.upsert({
    where: { id: 1 }, update: { bookingCode: 'BA-28394' },
    create: { userId: customer.id, branchId: branch1.id, serviceId: s1.id, therapistId: t1.id, date: tomorrow, timeStart: '14:00', timeEnd: '15:00', status: 'PENDING', subtotal: 85, taxFee: 8.5, total: 93.5, bookingCode: 'BA-28394' },
  });
  await prisma.booking.upsert({
    where: { id: 2 }, update: { bookingCode: 'BA-59267' },
    create: { userId: customer.id, branchId: branch2.id, serviceId: s3.id, therapistId: t3.id, date: nextWeek, timeStart: '10:00', timeEnd: '10:45', status: 'CONFIRMED', subtotal: 50, taxFee: 5, total: 55, bookingCode: 'BA-59267' },
  });
  await prisma.booking.upsert({
    where: { id: 3 }, update: { bookingCode: 'BA-74835' },
    create: { userId: customer.id, branchId: branch1.id, serviceId: s2.id, therapistId: t2.id, date: new Date('2024-10-12'), timeStart: '10:00', timeEnd: '11:30', status: 'COMPLETED', subtotal: 120, taxFee: 12, total: 132, bookingCode: 'BA-74835' },
  });
  await prisma.booking.upsert({
    where: { id: 4 }, update: { bookingCode: 'BA-36258' },
    create: { userId: customer.id, branchId: branch2.id, serviceId: s4.id, therapistId: t4.id, date: new Date('2024-09-05'), timeStart: '09:00', timeEnd: '10:00', status: 'CANCELLED', subtotal: 75, taxFee: 7.5, total: 82.5, bookingCode: 'BA-36258' },
  });

  // ===== NEW BRANCHES (Jakarta) =====
  const branch4 = await prisma.branch.upsert({
    where: { id: 4 },
    update: { imageUrl: '/images/branches/its-u-hair-concept.jpg' },
    create: { name: "It's U Hair Concept", address: 'Jl. Bendungan Hilir No.8 blok g1, RT.11/RW.3, Bendungan Hilir, Tanah Abang, Jakarta Pusat, 10210', city: 'Jakarta', phone: '+62 21 5742661', lat: -6.2086433, lng: 106.8115849, rating: 4.9, openTime: '09:00', closeTime: '21:00', imageUrl: '/images/branches/its-u-hair-concept.jpg', isActive: true },
  });

  const branch5 = await prisma.branch.upsert({
    where: { id: 5 },
    update: { imageUrl: '/images/branches/dear-beauty-lounge.jpg' },
    create: { name: 'Dear Beauty Lounge Thamrin City', address: 'Mall Thamrin City Lantai Dasar Blok H, Kebon Melati, Tanah Abang, Jakarta Pusat, 10230', city: 'Jakarta', phone: '+62 811-1110-0315', lat: -6.1942783, lng: 106.8165077, rating: 5.0, openTime: '09:00', closeTime: '20:00', imageUrl: '/images/branches/dear-beauty-lounge.jpg', isActive: true },
  });

  const branch6 = await prisma.branch.upsert({
    where: { id: 6 },
    update: { imageUrl: '/images/branches/laris-love-salon.jpg' },
    create: { name: 'Laris Love Salon & Studio', address: 'Jl. Bendungan Hilir Gg. IV No.7, RT.1/RW.1, Bend. Hilir, Tanah Abang, Jakarta Pusat, 10210', city: 'Jakarta', phone: '+62 21 2510663', lat: -6.213205, lng: 106.8121005, rating: 4.9, openTime: '08:00', closeTime: '18:30', imageUrl: '/images/branches/laris-love-salon.jpg', isActive: true },
  });

  // ===== NEW SERVICES =====
  const s7 = await prisma.service.upsert({
    where: { id: 7 }, update: { imageUrl: '/images/services/haircut-styling.jpg' },
    create: { name: 'Haircut & Styling', category: catHair, description: 'Professional haircut and styling tailored to your face shape and preferences.', price: 45, durationMins: 45, isFeatured: true, branchId: branch4.id, imageUrl: '/images/services/haircut-styling.jpg' },
  });
  const s8 = await prisma.service.upsert({
    where: { id: 8 }, update: { imageUrl: '/images/services/hair-color-treatment.jpg' },
    create: { name: 'Hair Color Treatment', category: catHair, description: 'Premium hair coloring service using ammonia-free products for vibrant, long-lasting color.', price: 120, durationMins: 90, isFeatured: false, branchId: branch4.id, imageUrl: '/images/services/hair-color-treatment.jpg' },
  });
  const s9 = await prisma.service.upsert({
    where: { id: 9 }, update: { imageUrl: '/images/services/scalp-therapy-treatment.jpg' },
    create: { name: 'Scalp Therapy Treatment', category: catHair, description: 'Therapeutic scalp treatment to promote healthy hair growth and relieve dandruff.', price: 65, durationMins: 45, isFeatured: false, branchId: branch4.id, imageUrl: '/images/services/scalp-therapy-treatment.jpg' },
  });
  const s10 = await prisma.service.upsert({
    where: { id: 10 }, update: { imageUrl: '/images/services/luxury-brightening-facial.jpg' },
    create: { name: 'Luxury Brightening Facial', category: catFacial, description: 'Premium brightening facial with vitamin C infusion for glowing skin.', price: 95, durationMins: 60, isFeatured: true, branchId: branch5.id, imageUrl: '/images/services/luxury-brightening-facial.jpg' },
  });
  const s11 = await prisma.service.upsert({
    where: { id: 11 }, update: { imageUrl: '/images/services/gel-nail-art-design.jpg' },
    create: { name: 'Gel Nail Art Design', category: catNails, description: 'Custom gel nail art with intricate designs and long-lasting glossy finish.', price: 65, durationMins: 60, isFeatured: true, branchId: branch5.id, imageUrl: '/images/services/gel-nail-art-design.jpg' },
  });
  const s12 = await prisma.service.upsert({
    where: { id: 12 }, update: { imageUrl: '/images/services/full-body-aromatherapy-massage.jpg' },
    create: { name: 'Full Body Aromatherapy Massage', category: catMassage, description: 'Rejuvenating full body massage using essential oils to release tension and stress.', price: 135, durationMins: 90, isFeatured: false, branchId: branch5.id, imageUrl: '/images/services/full-body-aromatherapy-massage.jpg' },
  });
  const s13 = await prisma.service.upsert({
    where: { id: 13 }, update: { imageUrl: '/images/services/hair-blowout-styling.jpg' },
    create: { name: 'Hair Blowout & Styling', category: catHair, description: 'Professional blowout and styling for any occasion.', price: 35, durationMins: 30, isFeatured: false, branchId: branch6.id, imageUrl: '/images/services/hair-blowout-styling.jpg' },
  });
  const s14 = await prisma.service.upsert({
    where: { id: 14 }, update: { imageUrl: '/images/services/classic-manicure-pedicure.jpg' },
    create: { name: 'Classic Manicure & Pedicure', category: catNails, description: 'Complete manicure and pedicure with nail shaping, cuticle care, and polish.', price: 55, durationMins: 60, isFeatured: true, branchId: branch6.id, imageUrl: '/images/services/classic-manicure-pedicure.jpg' },
  });
  const s15 = await prisma.service.upsert({
    where: { id: 15 }, update: { imageUrl: '/images/services/acne-relief-facial.jpg' },
    create: { name: 'Acne Relief Facial', category: catFacial, description: 'Soothing facial treatment designed for acne-prone skin with deep cleansing.', price: 70, durationMins: 50, isFeatured: false, branchId: branch6.id, imageUrl: '/images/services/acne-relief-facial.jpg' },
  });

  // ===== NEW THERAPISTS (Indonesian names) =====
  const t5 = await prisma.therapist.upsert({
    where: { id: 5 }, update: {},
    create: { branchId: branch4.id, name: 'Rina Wijaya', level: 'SENIOR', specialties: JSON.stringify(['Hair', 'Facial']), avatarUrl: '/images/therapists/rina.jpg' },
  });
  const t6 = await prisma.therapist.upsert({
    where: { id: 6 }, update: {},
    create: { branchId: branch4.id, name: 'Andi Pratama', level: 'SPECIALIST', specialties: JSON.stringify(['Hair']), avatarUrl: '/images/therapists/andi.jpg' },
  });
  const t7 = await prisma.therapist.upsert({
    where: { id: 7 }, update: {},
    create: { branchId: branch5.id, name: 'Sari Dewi', level: 'MASTER', specialties: JSON.stringify(['Facial', 'Nails']), avatarUrl: '/images/therapists/sari.jpg' },
  });
  const t8 = await prisma.therapist.upsert({
    where: { id: 8 }, update: {},
    create: { branchId: branch5.id, name: 'Maya Putri', level: 'SENIOR', specialties: JSON.stringify(['Massage', 'Facial']), avatarUrl: '/images/therapists/maya.jpg' },
  });
  const t9 = await prisma.therapist.upsert({
    where: { id: 9 }, update: {},
    create: { branchId: branch6.id, name: 'Dedi Kurniawan', level: 'SENIOR', specialties: JSON.stringify(['Hair', 'Nails']), avatarUrl: '/images/therapists/dedi.jpg' },
  });

  // ===== NEW CUSTOMERS (Indonesian names) =====
  const customerPass = await bcrypt.hash('customer123', 10);

  const cust3 = await prisma.user.upsert({
    where: { email: 'siti.nurhaliza@email.com' },
    update: {},
    create: { name: 'Siti Nurhaliza', email: 'siti.nurhaliza@email.com', passwordHash: customerPass, role: 'CUSTOMER', phone: '+62 812-3456-7890' },
  });
  const cust4 = await prisma.user.upsert({
    where: { email: 'budi.santoso@email.com' },
    update: {},
    create: { name: 'Budi Santoso', email: 'budi.santoso@email.com', passwordHash: customerPass, role: 'CUSTOMER', phone: '+62 813-9876-5432' },
  });
  const cust5 = await prisma.user.upsert({
    where: { email: 'dewi.lestari@email.com' },
    update: {},
    create: { name: 'Dewi Lestari', email: 'dewi.lestari@email.com', passwordHash: customerPass, role: 'CUSTOMER', phone: '+62 821-2345-6789' },
  });
  const cust6 = await prisma.user.upsert({
    where: { email: 'rian.pratama@email.com' },
    update: {},
    create: { name: 'Rian Pratama', email: 'rian.pratama@email.com', passwordHash: customerPass, role: 'CUSTOMER', phone: '+62 877-6543-2109' },
  });
  const cust7 = await prisma.user.upsert({
    where: { email: 'ayu.wulandari@email.com' },
    update: {},
    create: { name: 'Ayu Wulandari', email: 'ayu.wulandari@email.com', passwordHash: customerPass, role: 'CUSTOMER', phone: '+62 856-7890-1234' },
  });

  // ===== NEW BOOKINGS =====
  const lastMonth = new Date(); lastMonth.setDate(lastMonth.getDate() - 30);
  const twoWeeksAgo = new Date(); twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const lastWeek = new Date(); lastWeek.setDate(lastWeek.getDate() - 7);
  const dayAfter = new Date(); dayAfter.setDate(dayAfter.getDate() + 2);
  const nextWeek2 = new Date(); nextWeek2.setDate(nextWeek2.getDate() + 7);

  // Siti Nurhaliza (3 bookings)
  await prisma.booking.upsert({
    where: { id: 5 }, update: { bookingCode: 'BA-84926' },
    create: { userId: cust3.id, branchId: branch4.id, serviceId: s7.id, therapistId: t5.id, date: lastWeek, timeStart: '10:00', timeEnd: '10:45', status: 'COMPLETED', subtotal: 45, taxFee: 4.5, total: 49.5, bookingCode: 'BA-84926' },
  });
  await prisma.booking.upsert({
    where: { id: 6 }, update: { bookingCode: 'BA-57394' },
    create: { userId: cust3.id, branchId: branch5.id, serviceId: s10.id, therapistId: t7.id, date: dayAfter, timeStart: '14:00', timeEnd: '15:00', status: 'CONFIRMED', subtotal: 95, taxFee: 9.5, total: 104.5, bookingCode: 'BA-57394' },
  });
  await prisma.booking.upsert({
    where: { id: 7 }, update: { bookingCode: 'BA-62835' },
    create: { userId: cust3.id, branchId: branch4.id, serviceId: s9.id, therapistId: t5.id, date: nextWeek2, timeStart: '11:00', timeEnd: '11:45', status: 'PENDING', subtotal: 65, taxFee: 6.5, total: 71.5, bookingCode: 'BA-62835' },
  });

  // Budi Santoso (2 bookings)
  await prisma.booking.upsert({
    where: { id: 8 }, update: { bookingCode: 'BA-39572' },
    create: { userId: cust4.id, branchId: branch6.id, serviceId: s14.id, therapistId: t9.id, date: twoWeeksAgo, timeStart: '09:00', timeEnd: '10:00', status: 'COMPLETED', subtotal: 55, taxFee: 5.5, total: 60.5, bookingCode: 'BA-39572' },
  });
  await prisma.booking.upsert({
    where: { id: 9 }, update: { bookingCode: 'BA-46729' },
    create: { userId: cust4.id, branchId: branch1.id, serviceId: s1.id, therapistId: t1.id, date: lastMonth, timeStart: '13:00', timeEnd: '14:00', status: 'CANCELLED', subtotal: 85, taxFee: 8.5, total: 93.5, bookingCode: 'BA-46729' },
  });

  // Dewi Lestari (3 bookings)
  await prisma.booking.upsert({
    where: { id: 10 }, update: { bookingCode: 'BA-83265' },
    create: { userId: cust5.id, branchId: branch5.id, serviceId: s11.id, therapistId: t7.id, date: twoWeeksAgo, timeStart: '15:00', timeEnd: '16:00', status: 'COMPLETED', subtotal: 65, taxFee: 6.5, total: 71.5, bookingCode: 'BA-83265' },
  });
  await prisma.booking.upsert({
    where: { id: 11 }, update: { bookingCode: 'BA-75938' },
    create: { userId: cust5.id, branchId: branch2.id, serviceId: s3.id, therapistId: t3.id, date: lastWeek, timeStart: '11:00', timeEnd: '11:45', status: 'COMPLETED', subtotal: 50, taxFee: 5, total: 55, bookingCode: 'BA-75938' },
  });
  await prisma.booking.upsert({
    where: { id: 12 }, update: { bookingCode: 'BA-24683' },
    create: { userId: cust5.id, branchId: branch6.id, serviceId: s15.id, therapistId: t9.id, date: nextWeek2, timeStart: '16:00', timeEnd: '16:50', status: 'PENDING', subtotal: 70, taxFee: 7, total: 77, bookingCode: 'BA-24683' },
  });

  // Rian Pratama (1 booking)
  await prisma.booking.upsert({
    where: { id: 13 }, update: { bookingCode: 'BA-97834' },
    create: { userId: cust6.id, branchId: branch4.id, serviceId: s8.id, therapistId: t6.id, date: dayAfter, timeStart: '09:00', timeEnd: '10:30', status: 'CONFIRMED', subtotal: 120, taxFee: 12, total: 132, bookingCode: 'BA-97834' },
  });

  // Ayu Wulandari (2 bookings)
  await prisma.booking.upsert({
    where: { id: 14 }, update: { bookingCode: 'BA-62397' },
    create: { userId: cust7.id, branchId: branch5.id, serviceId: s12.id, therapistId: t8.id, date: lastMonth, timeStart: '10:00', timeEnd: '11:30', status: 'COMPLETED', subtotal: 135, taxFee: 13.5, total: 148.5, bookingCode: 'BA-62397' },
  });
  await prisma.booking.upsert({
    where: { id: 15 }, update: { bookingCode: 'BA-38527' },
    create: { userId: cust7.id, branchId: branch1.id, serviceId: s2.id, therapistId: t2.id, date: nextWeek2, timeStart: '13:00', timeEnd: '14:30', status: 'PENDING', subtotal: 120, taxFee: 12, total: 132, bookingCode: 'BA-38527' },
  });

  // ===== SUMMARY =====
  const totalBranches = await prisma.branch.count();
  const totalServices = await prisma.service.count();
  const totalTherapists = await prisma.therapist.count();
  const totalUsers = await prisma.user.count();
  const totalBookings = await prisma.booking.count();

  console.log({ admin: { id: admin.id, email: admin.email }, customer: { id: customer.id, email: customer.email }, branches: totalBranches, services: totalServices, therapists: totalTherapists, users: totalUsers, bookings: totalBookings });
}

main().catch((e) => { console.error(e); process.exit(1); });
