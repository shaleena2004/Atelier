import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const isSmtpConfigured = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

let transporter = null;
if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

const wrapEmailTemplate = (title, bodyHtml) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Georgia,serif;color:#161412;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color:#FFFFFF;border:1px solid #EAE2D6;padding:48px;">
            <tr>
              <td align="center" style="padding-bottom:32px;border-bottom:1px solid #EAE2D6;">
                <span style="font-size:24px;letter-spacing:0.3em;color:#161412;">ATELIER</span>
              </td>
            </tr>
            <tr>
              <td style="padding-top:32px;font-family:Arial,sans-serif;font-size:14px;line-height:1.7;color:#4A3728;">
                <h2 style="font-family:Georgia,serif;font-weight:normal;font-size:22px;color:#161412;margin-top:0;">${title}</h2>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding-top:36px;border-top:1px solid #EAE2D6;font-family:Arial,sans-serif;font-size:11px;color:#9C8D7E;text-align:center;">
                ATELIER — Quiet Luxury Women's Fashion<br/>
                Colombo, Sri Lanka
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export const sendEmail = async ({ to, subject, title, html }) => {
  const fullHtml = wrapEmailTemplate(title, html);

  if (!transporter) {
    if (process.env.NODE_ENV !== 'test') {
      console.info(`[ATELIER Email Dev Fallback] To: ${to} | Subject: ${subject}`);
    }
    return { delivered: false, fallback: true };
  }

  try {
    await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      html: fullHtml,
    });
    return { delivered: true };
  } catch (err) {
    console.error('Email delivery failed:', err.message);
    return { delivered: false, error: err.message };
  }
};

export const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Welcome to ATELIER',
    title: `Welcome, ${user.name}`,
    html: `
      <p>Thank you for joining ATELIER. Your personal account is now active.</p>
      <p>Explore our latest silhouettes, curate your wishlist, and manage your orders with ease.</p>
    `,
  });

export const sendPasswordResetEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'ATELIER — Password Reset Request',
    title: 'Reset Your Password',
    html: `
      <p>We received a request to reset the password for your ATELIER account.</p>
      <p style="margin:24px 0;">
        <a href="${resetUrl}" style="background:#161412;color:#FAF7F2;padding:12px 28px;text-decoration:none;letter-spacing:0.15em;font-size:12px;text-transform:uppercase;">
          Reset Password
        </a>
      </p>
      <p>This link will expire in 30 minutes. If you did not request this, please ignore this email.</p>
    `,
  });

export const sendOrderConfirmationEmail = (order) => {
  const itemsRows = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #EAE2D6;">${item.name} (${item.size} / ${item.color}) × ${item.quantity}</td>
          <td align="right" style="padding:8px 0;border-bottom:1px solid #EAE2D6;">LKR ${item.lineTotal.toLocaleString()}</td>
        </tr>`
    )
    .join('');

  return sendEmail({
    to: order.customerInfo.email,
    subject: `ATELIER — Order Confirmed (${order.orderNumber})`,
    title: `Thank you for your order, ${order.customerInfo.fullName}`,
    html: `
      <p>Your order <strong>${order.orderNumber}</strong> has been received and is currently <strong>${order.status}</strong>.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        ${itemsRows}
        <tr>
          <td style="padding:8px 0;">Delivery Fee</td>
          <td align="right" style="padding:8px 0;">LKR ${order.deliveryFee.toLocaleString()}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-weight:bold;color:#161412;">Total</td>
          <td align="right" style="padding:12px 0;font-weight:bold;color:#161412;">LKR ${order.totalAmount.toLocaleString()}</td>
        </tr>
      </table>
      <p><strong>Delivery Address:</strong><br/>${order.shippingAddress.addressLine}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}</p>
    `,
  });
};

export const sendOrderStatusEmail = (order) =>
  sendEmail({
    to: order.customerInfo.email,
    subject: `ATELIER — Order ${order.orderNumber} is now ${order.status}`,
    title: `Order Update: ${order.status}`,
    html: `
      <p>Dear ${order.customerInfo.fullName},</p>
      <p>Your ATELIER order <strong>${order.orderNumber}</strong> has been updated to: <strong>${order.status}</strong>.</p>
      <p>You can track your order anytime in your ATELIER account.</p>
    `,
  });
