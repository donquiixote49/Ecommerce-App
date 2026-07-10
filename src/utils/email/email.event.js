import EventEmitter from "events";
import sendEmail from "./sendEmail.js";
import { registerTemplate } from "./htmlGenerator.js";

export const emailEmitter = new EventEmitter();

export const emailSubject = {
  register: "Activate Your Account",
  forgotPassword:"Forgot password request"
};

emailEmitter.on("sendEmail", async ({email, otp, user , subject}) => {
  try {
    await sendEmail({
      to: email,
      subject: subject,
      html: registerTemplate(otp, user , subject),
    });
  } catch (error) {
    console.error(`Email sending failed: ${error.message}`);
  }
});



