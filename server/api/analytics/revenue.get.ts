import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  // Get all bookings from the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const bookings = await prisma.booking.findMany({
    where: {
      startTime: {
        gte: sevenDaysAgo
      }
    }
  });

  // Initialize an array of the last 7 days for the chart labels
  const days = [];
  const revenueData = [];
  const occupancyData = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    days.push(dateStr);
    
    // Calculate for this specific day
    const dayStart = new Date(d);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(d);
    dayEnd.setHours(23, 59, 59, 999);

    const dayBookings = bookings.filter(b => {
      const bStart = new Date(b.startTime);
      const bEnd = new Date(b.endTime);
      // Booking overlaps with this day
      return bStart <= dayEnd && bEnd >= dayStart;
    });

    let dailyRevenue = 0;
    dayBookings.forEach(b => {
      if (b.details) {
        try {
          const details = JSON.parse(b.details);
          // Only count revenue on the day it starts to avoid double counting,
          const checkInStart = new Date(b.startTime);
          if (checkInStart >= dayStart && checkInStart <= dayEnd) {
             dailyRevenue += details.pricing?.total || 0;
          }
        } catch {
          return
        }
      }
    });

    revenueData.push(dailyRevenue);
    occupancyData.push(dayBookings.length);
  }

  return {
    labels: days,
    revenue: revenueData,
    occupancy: occupancyData,
    total7DayRevenue: revenueData.reduce((a, b) => a + b, 0),
    total7DayBookings: bookings.length
  }
})
