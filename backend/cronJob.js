const cron = require('node-cron');
const webpush = require('web-push');
const Schedule = require('./models/Schedule');
const Subscription = require('./models/Subscription');
require('dotenv').config();

// Configure web-push
webpush.setVapidDetails(
  process.env.VAPID_EMAIL || 'mailto:admin@mediremind.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// Run every minute
const initCron = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      
      // Get current HH:mm
      const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      // Get today's local date represented as UTC midnight
      const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

      // Find pending schedules for today and current time
      const schedules = await Schedule.find({
        scheduledDate: { $lte: today },
        scheduledTime: currentTimeStr,
        status: 'pending'
      }).populate('userId');

      if (schedules.length === 0) return;

      console.log(`[Cron] Found ${schedules.length} schedules to notify.`);

      for (const schedule of schedules) {
        // Find user subscriptions
        const subscriptions = await Subscription.find({ user: schedule.userId });

        const payload = JSON.stringify({
          title: 'Medication Reminder',
          body: `It's time to take your ${schedule.medicineName} (${schedule.dosage})`,
          icon: '/logo192.png', // Assuming you have one, or use a default
          data: {
            url: '/patient-dashboard',
            scheduleId: schedule._id
          }
        });

        for (const sub of subscriptions) {
          try {
            await webpush.sendNotification(
              {
                endpoint: sub.endpoint,
                keys: sub.keys
              },
              payload
            );
          } catch (err) {
            console.error('Error sending notification:', err);
            if (err.statusCode === 410 || err.statusCode === 404) {
              // Remove invalid subscription
              await Subscription.findByIdAndDelete(sub._id);
            }
          }
        }
      }

      // Auto-mark as missed if pending for > 1 hour
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      
      const allPendingSchedules = await Schedule.find({ status: 'pending' });
      const schedulesToMarkMissed = allPendingSchedules.filter(schedule => {
        if (!schedule.scheduledTime || !schedule.scheduledDate) return false;
        const [hours, minutes] = schedule.scheduledTime.split(':').map(Number);
        const scheduleDateTime = new Date(
          schedule.scheduledDate.getUTCFullYear(),
          schedule.scheduledDate.getUTCMonth(),
          schedule.scheduledDate.getUTCDate(),
          hours,
          minutes,
          0,
          0
        );
        return scheduleDateTime < oneHourAgo;
      });

      if (schedulesToMarkMissed.length > 0) {
        const ids = schedulesToMarkMissed.map(s => s._id);
        await Schedule.updateMany({ _id: { $in: ids } }, { $set: { status: 'missed' } });
        console.log(`[Cron] Auto-marked ${ids.length} schedules as missed.`);
      }

    } catch (err) {
      console.error('Cron job error:', err);
    }
  });

  console.log('Cron job initialized');
};

module.exports = initCron;
