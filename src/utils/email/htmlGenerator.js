export const registerTemplate = (otp, user , subject) => `

<!DOCTYPE html>
<html dir="ltr">
<head>
  <meta charset="UTF-8">
  <title>${subject}</title>
</head>
<body style="direction:ltr;margin:0;padding:0;background-color:#f4f4f4;font-family:Arial, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:30px 0;">
    <tr>
      <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
          
          <!-- Header -->
          <tr>
            <td style="background:#4CAF50;color:white;text-align:center;padding:20px;font-size:22px;font-weight:bold;">
              Game Shop
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:40px;color:#333;">
              
              <h2 style="margin-top:0;">Hello Mr.${user.firstName},</h2>

              <p>
                Your One-Time Password (OTP) for verification is:
              </p>

              <div style="text-align:center;margin:30px 0;">
                <span style="
                  font-size:32px;
                  letter-spacing:6px;
                  font-weight:bold;
                  background:#f0f0f0;
                  padding:15px 25px;
                  border-radius:6px;
                  display:inline-block;
                ">
                  ${otp}
                </span>
              </div>

              <p>
                This code will expire in <strong>Ten minutes</strong>.
              </p>

              <p>
                If you didn’t request this code, you can safely ignore this email.
              </p>

              <p style="margin-top:30px;">
                Thanks,<br>
                Game Shop's Team
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f0f0f0;text-align:center;padding:15px;font-size:12px;color:#777;">
              ©2023 Game Shop. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>



`;
