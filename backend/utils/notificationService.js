const sendNotification = (userId, message) => {
    // In a real app, this would integrate with Firebase Cloud Messaging (FCM) or Twilio
    console.log(`[NOTIFICATION] To User ${userId}: ${message}`);
};

const sendBroadcast = (topic, message) => {
    console.log(`[BROADCAST] Topic ${topic}: ${message}`);
};

module.exports = {
    sendNotification,
    sendBroadcast
};
