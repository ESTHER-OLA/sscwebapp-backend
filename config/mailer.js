// import { Resend } from "resend";

// if (!process.env.RESEND_API_KEY) {
//   throw new Error("RESEND_API_KEY is not configured");
// }

// if (!process.env.RESEND_FROM_EMAIL) {
//   throw new Error("RESEND_FROM_EMAIL is not configured");
// }

// const resend = new Resend(process.env.RESEND_API_KEY);

// const sendEmail = async ({ to, subject, text, html, replyTo }) => {
//   try {
//     const { data, error } = await resend.emails.send({
//       from: process.env.RESEND_FROM_EMAIL,
//       to,
//       subject,
//       text,
//       html,
//       ...(replyTo ? { replyTo } : {}),
//     });

//     if (error) {
//       console.error("Resend API rejected email:", {
//         name: error.name,
//         message: error.message,
//         statusCode: error.statusCode,
//       });

//       throw new Error(error.message || "Email delivery failed");
//     }

//     console.log("Email accepted by Resend:", data?.id);

//     return data;
//   } catch (error) {
//     console.error("Email sending failed:", error.message);
//     throw error;
//   }
// };

// export default sendEmail;

import { Resend } from "resend";

console.log("MAILER MODULE LOADED");

console.log("RESEND CONFIG:", {
  hasApiKey: Boolean(process.env.RESEND_API_KEY),
  fromEmail: process.env.RESEND_FROM_EMAIL,
});

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is not configured");
}

if (!process.env.RESEND_FROM_EMAIL) {
  throw new Error("RESEND_FROM_EMAIL is not configured");
}

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ to, subject, text, html, replyTo }) => {
  console.log("ATTEMPTING TO SEND EMAIL:", {
    to,
    subject,
    from: process.env.RESEND_FROM_EMAIL,
  });

  try {
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to,
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });

    console.log("RESEND RAW RESPONSE:", result);

    if (result.error) {
      throw new Error(`Resend error: ${result.error.message}`);
    }

    console.log("EMAIL ACCEPTED:", result.data?.id);

    return result.data;
  } catch (error) {
    console.error("FULL EMAIL ERROR:", error);
    console.error("EMAIL ERROR MESSAGE:", error?.message);
    console.error("EMAIL ERROR STACK:", error?.stack);

    throw error;
  }
};

export default sendEmail;
