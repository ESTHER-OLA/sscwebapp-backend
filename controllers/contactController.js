import ContactMessage from "../models/Contact.js";
import transporter from "../config/mailer.js";

// Escape user-submitted content before inserting it into HTML here.
const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

// PUBLIC: Submit a contact message
export const submitContactMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message, faxNumber } = req.body;

    if (faxNumber) {
      return res.status(400).json({
        success: false,
        message: "Unable to process your submission.",
      });
    }

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!emailIsValid) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      name.trim().length > 100 ||
      normalizedEmail.length > 254 ||
      (phone && phone.trim().length > 30) ||
      subject.trim().length > 150 ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    // Prepare the message data for both delivery channels.
    const contactMessage = {
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      subject: subject.trim(),
      message: message.trim(),
    };

    console.log("CONTACT CONTROLLER REACHED");
console.log("Incoming contact message:", {
  name: contactMessage.name,
  email: contactMessage.email,
  subject: contactMessage.subject,
});
    
    // Track the result of each delivery channel.
    let savedContactMessage = null;
    let databaseSaved = false;
    let databaseError = null;
    
    let emailNotificationSent = false;
    let emailNotificationError = null;
    
    // CHANNEL 1: Save the message to MongoDB for the admin dashboard.
    try {
      savedContactMessage = await ContactMessage.create(contactMessage);
      databaseSaved = true;
    
      console.log("Contact message saved to the admin inbox.");
    } catch (dbError) {
      databaseError = dbError.message || "Database delivery failed";
    
      console.error("Contact message database delivery failed:", dbError);
    }

    console.log("DATABASE RESULT:", {
      databaseSaved,
      databaseError,
    });
    
    
    // CHANNEL 2: Attempt to send the email notification to the admin's Gmail.
    if (databaseSaved) {
      try {
        const safeName = escapeHTML(contactMessage.name);
        const safeEmail = escapeHTML(contactMessage.email);
        const safePhone = escapeHTML(contactMessage.phone || "Not provided");
        const safeSubject = escapeHTML(contactMessage.subject);
        const safeMessage = escapeHTML(contactMessage.message).replace(
          /\r?\n/g,
          "<br>"
        );

        await transporter.sendMail({
          from: `"SSC Website" <${process.env.SMTP_FROM}>`,
          to: process.env.CONTACT_RECEIVER_EMAIL,
          replyTo: contactMessage.email,
          subject: `New SSC Enquiry: ${contactMessage.subject}`,
          text: `
  New contact message received from the SSC website.
  
  Name: ${contactMessage.name}
  Email: ${contactMessage.email}
  Phone: ${contactMessage.phone || "Not provided"}
  Subject: ${contactMessage.subject}
  
  Message:
  ${contactMessage.message}
          `,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>New SSC Contact Message</title>
            </head>
            <body style="margin:0; padding:30px 12px; background:#f4f2f8; font-family:Arial,Helvetica,sans-serif; color:#333;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                      style="max-width:620px; background:#ffffff; border-radius:12px; overflow:hidden;">
  
                      <tr>
                        <td style="padding:30px 32px; background:#43246b; text-align:center;">
                          <div style="font-size:13px; letter-spacing:3px; font-weight:bold; color:#ffc45c;">
                            SWEET SAVOUR CONNECT
                          </div>
                          <h1 style="margin:15px 0 5px; font-size:25px; color:#ffffff;">
                            New Contact Message
                          </h1>
                          <p style="margin:0; color:#eee6f8; font-size:14px;">
                            A visitor has contacted SSC through your website.
                          </p>
                        </td>
                      </tr>
  
                      <tr>
                        <td style="padding:30px 32px 15px;">
                          <p style="margin:0 0 8px; color:#777; font-size:13px;">
                            MESSAGE SUBJECT
                          </p>
                          <h2 style="margin:0; color:#43246b; font-size:21px;">
                            ${safeSubject}
                          </h2>
                        </td>
                      </tr>
  
                      <tr>
                        <td style="padding:10px 32px 20px;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                            style="background:#faf8fc; border:1px solid #eee8f4; border-radius:8px;">
                            <tr>
                              <td style="padding:16px 18px;">
                                <p style="margin:0 0 5px; color:#888; font-size:12px;">FULL NAME</p>
                                <p style="margin:0; color:#333; font-size:15px; font-weight:bold;">${safeName}</p>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:0 18px 16px;">
                                <p style="margin:0 0 5px; color:#888; font-size:12px;">EMAIL ADDRESS</p>
                                <p style="margin:0; font-size:15px;">
                                  <a href="mailto:${safeEmail}" style="color:#43246b; text-decoration:none;">${safeEmail}</a>
                                </p>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:0 18px 16px;">
                                <p style="margin:0 0 5px; color:#888; font-size:12px;">PHONE NUMBER</p>
                                <p style="margin:0; color:#333; font-size:15px;">${safePhone}</p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
  
                      <tr>
                        <td style="padding:0 32px 30px;">
                          <p style="margin:0 0 12px; color:#888; font-size:12px; letter-spacing:1px;">
                            MESSAGE
                          </p>
                          <div style="padding:20px; background:#fffaf2; border-left:4px solid #f49a32; border-radius:4px; color:#444; font-size:15px; line-height:1.8;">
                            ${safeMessage}
                          </div>
                          <p style="margin:22px 0 0; font-size:13px; color:#777;">
                            You can reply directly to this email to respond to ${safeName}.
                          </p>
                        </td>
                      </tr>
  
                      <tr>
                        <td style="padding:20px 30px; background:#f7f5fa; text-align:center;">
                          <p style="margin:0; color:#777; font-size:12px;">
                            This notification was generated by the SSC website contact form.
                          </p>
                          <p style="margin:7px 0 0; color:#43246b; font-size:12px; font-weight:bold;">
                            Sweet Savour Connect
                          </p>
                        </td>
                      </tr>
  
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
          `,
        });  
        emailNotificationSent = true;
        console.log("SSC contact notification email sent successfully.");
      } catch (emailError) {
        emailNotificationError =
          emailError.message?.slice(0, 500) || "Email delivery failed";

        console.error("SSC contact email delivery failed:", emailError);
      }

      // Record the Gmail delivery result in MongoDB.
      try {
        await ContactMessage.updateOne(
          { _id: savedContactMessage._id },
          {
            $set: {
              emailNotificationSent,
              emailNotificationError,
            },
          }
        );
      } catch (updateError) {
        console.error("Unable to update email notification status:", updateError);
      }
    }

    console.log("FINAL CONTACT SUBMISSION RESULT:", {
      databaseSaved,
      emailNotificationSent,
      emailNotificationError,
    });

    // SUCCESS: MongoDB or Gmail received the message.
    if (databaseSaved || emailNotificationSent) {
      return res.status(201).json({
        success: true,
        message: databaseSaved
          ? "Thank you for contacting SSC. Your message has been received successfully."
          : "Your message was received, but we could not save it to our admin inbox.",
        data: {
          id: savedContactMessage?._id || null,
          databaseSaved,
          emailNotificationSent,
          emailNotificationError,
        },
      });
    }

    // FAILURE: Neither delivery channel received the message.
    return res.status(500).json({
      success: false,
      message: "We couldn't deliver your message. Please try again later.",
      data: {
        databaseSaved: false,
        emailNotificationSent: false,
      },
    });
  } catch (error) {
    console.error("Submit contact message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your message right now. Please try again.",
    });
  }
};

// ADMIN: Get all contact messages
export const getContactMessages = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const status = req.query.status;
    const search = req.query.search?.trim();

    const filter = {};

    if (["new", "read", "archived"].includes(status)) {
      filter.status = status;
    }

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { subject: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [messages, total, newCount] = await Promise.all([
      ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ContactMessage.countDocuments(filter),

      ContactMessage.countDocuments({ status: "new" }),
    ]);

    return res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      newCount,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve contact messages.",
    });
  }
};

// ADMIN: Get one message
export const getContactMessageById = async (req, res) => {
  try {
    const contactMessage = await ContactMessage.findById(req.params.id);

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: contactMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve this contact message.",
    });
  }
};

// ADMIN: Update message status
export const updateContactMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["new", "read", "archived"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact message status.",
      });
    }

    const contactMessage = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message updated successfully.",
      data: contactMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update contact message.",
    });
  }
};

// ADMIN: Delete message
export const deleteContactMessage = async (req, res) => {
  try {
    const contactMessage = await ContactMessage.findByIdAndDelete(
      req.params.id
    );

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete contact message.",
    });
  }
};
