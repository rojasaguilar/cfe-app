import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === "true",

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },

  pool: true,
  maxConnections: 3,
});

export const sendMail = async (recipients, mailData) => {
  const emails = Array.isArray(recipients)
    ? recipients
    : [recipients];

  if (emails.length === 0) {
    throw new Error("No se especificaron destinatarios");
  }

  const info = await transporter.sendMail({
    from: {
      name: process.env.MAIL_FROM_NAME,
      address: process.env.MAIL_FROM_ADDRESS,
    },

    to: emails,

    subject: mailData.subject,
    text: mailData.text,
    html: mailData.html,
    cc: mailData.cc,
    bcc: mailData.bcc,
    attachments: mailData.attachments,
    replyTo: mailData.replyTo,
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  };
};

export const verifyMailConnection = async () => {
  return await transporter.verify();
};