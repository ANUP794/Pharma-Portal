// config/email.js
const nodemailer = require('nodemailer');

// Email configuration (update with your SMTP settings)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.SMTP_USER) {
      console.log('Email not configured. Would send:', { to, subject });
      return { success: true, message: 'Email service not configured' };
    }

    const info = await transporter.sendMail({
      from: `"Shridev Pharmacy" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

const sendOrderConfirmation = async (userEmail, order) => {
  const html = `
    <h2>Order Confirmation</h2>
    <p>Thank you for your order!</p>
    <p><strong>Order ID:</strong> ${order._id}</p>
    <p><strong>Total:</strong> ₹${order.finalPrice}</p>
    <p><strong>Status:</strong> ${order.status}</p>
    <p>We'll notify you when your order ships.</p>
  `;
  return sendEmail(userEmail, 'Order Confirmation - Shridev Pharmacy', html);
};

const sendPasswordReset = async (userEmail, resetToken) => {
  const resetUrl = `${process.env.BASE_URL || 'http://localhost:8000'}/reset-password?token=${resetToken}`;
  const html = `
    <h2>Password Reset</h2>
    <p>Click the link below to reset your password:</p>
    <a href="${resetUrl}">${resetUrl}</a>
    <p>This link will expire in 1 hour.</p>
  `;
  return sendEmail(userEmail, 'Password Reset - Shridev Pharmacy', html);
};

const sendWelcomeEmail = async (userEmail, username) => {
  const html = `
    <h2>Welcome to Shridev Pharmacy!</h2>
    <p>Hi ${username},</p>
    <p>Thank you for joining us. We're excited to serve you!</p>
    <p>Start shopping: <a href="${process.env.BASE_URL || 'http://localhost:8000'}/products">Browse Products</a></p>
  `;
  return sendEmail(userEmail, 'Welcome to Shridev Pharmacy', html);
};

const sendOrderStatusUpdate = async (userEmail, order) => {
  const html = `
    <h2>Order Status Update</h2>
    <p><strong>Order ID:</strong> ${order._id}</p>
    <p><strong>Status:</strong> ${order.status}</p>
    ${order.trackingNumber ? `<p><strong>Tracking Number:</strong> ${order.trackingNumber}</p>` : ''}
  `;
  return sendEmail(userEmail, 'Order Status Update - Shridev Pharmacy', html);
};

module.exports = {
  sendEmail,
  sendOrderConfirmation,
  sendPasswordReset,
  sendWelcomeEmail,
  sendOrderStatusUpdate
};

