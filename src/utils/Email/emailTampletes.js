export const dealCreatedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">✅ Your Deal Has Been Successfully Created!</h2>

    <p>Hello</p>

    <p>We’re excited to inform you that your deal has been successfully created. Below are the details of your deal:</p>

    <hr />

    <h3 style="color: #333;">📄 Deal Summary</h3>
    <ul>
      <li><strong>Deal ID:</strong> ${deal?._id}</li>
      <li><strong>Status:</strong> ${deal?.status}</li>
    </ul>

    <h3 style="color: #333;">📄 Buyer Information</h3>
    <ul>
      <li><strong>Buyer email:</strong> ${
        deal?.buyer?.email || deal?.linkedUsers?.email
      }</li>
      <li><strong>Buyer number:</strong> ${
        deal?.buyer?.phone || deal?.linkedUsers?.mobile
      }</li>
    </ul>

    <h3>set terms and conditions for the deal.</h3>
    <p>To proceed with the deal, please ensure you have set the terms and conditions.</p>
    <a href="https://safepaisa.com/transaction-three?dealId=${
      deal?._id
    }">View Deal</a>

    <hr />
    <p>If you have any questions or need assistance, feel free to contact our support team.</p>

    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const buyerAddedToDealTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">👋 You've Been Added to a New Deal</h2>

    <p>Hello,</p>

    <p>We’re pleased to inform you that you have been added as the <strong>buyer</strong> in a newly created deal. Please find the details below:</p>

    <hr />

    <h3 style="color: #333;">📄 Deal Summary</h3>
    <ul>
      <li><strong>Deal ID:</strong> ${deal?._id}</li>
      <li><strong>Status:</strong> ${deal?.status}</li>
    </ul>

    <p>To review and accept the deal, click the link below:</p>
    <a href="https://safepaisa.com/share-deal?dealId=${deal?._id}&email=${btoa(
    deal?.buyer?.email || deal?.linkedUsers?.email
  )}" style="color: #ffffff; margin-bottom: 10px; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Deal
    </a>

    <hr />
    <p>If you have any questions, please feel free to contact our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const termsAndConditionsUpdatedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">📑 Terms & Conditions Updated</h2>

    <p>Hello,</p>

    <p>The terms and conditions for the deal <strong>(Deal ID: ${
      deal?._id
    })</strong> have been updated. Please review the updated details and confirm your agreement to proceed further.</p>

    <hr />


    <h3>📜 Updated Terms & Conditions:</h3>
    <ul>
      <li><strong>Returnable:</strong> ${
        deal?.termsAndConditions?.isReturnable ? "Yes" : "No"
      }</li>
      <li><strong>Dispatch Days:</strong> ${
        deal?.termsAndConditions?.dispatchDays
      } day(s)</li>
      <li><strong>Payment Release Days:</strong> ${
        deal?.termsAndConditions?.paymentReleaseDays
      } day(s)</li>
      ${
        deal?.customTermsAndConditions
          ? `<li><strong>Custom Terms:</strong> ${deal.customTermsAndConditions}</li>`
          : ""
      }
    </ul>

    <p>Please click below to review the full deal and accept the updated terms:</p>
    <a href="https://safepaisa.com/transaction-two?dealId=${deal?._id}" 
       style="color: #ffffff; margin-bottom: 10px; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      Review & Agree
    </a>

    <hr />
    <p>If you have any questions or require clarification, please contact our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const termsAgreedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">✅ Terms & Conditions Agreed</h2>

    <p>Hello,</p>

    <p>Great news! The terms and conditions for your deal <strong>(Deal ID: ${
      deal?._id
    })</strong> have been agreed upon by both parties.</p>

    <p>You can now proceed to the next step in the transaction process.</p>

    <hr />

    <h3>📜 Agreed Terms & Conditions</h3>
    <ul>
      <li><strong>Returnable:</strong> ${
        deal?.termsAndConditions?.isReturnable ? "Yes" : "No"
      }</li>
      <li><strong>Dispatch Days:</strong> ${
        deal?.termsAndConditions?.dispatchDays
      } day(s)</li>
      <li><strong>Payment Release Days:</strong> ${
        deal?.termsAndConditions?.paymentReleaseDays
      } day(s)</li>
      ${
        deal?.customTermsAndConditions
          ? `<li><strong>Custom Terms:</strong> ${deal.customTermsAndConditions}</li>`
          : ""
      }
    </ul>

    <p>Click the button below to review your deal and move forward with the transaction:</p>

    <a href="https://safepaisa.com/transaction-four?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      Proceed to Next Step
    </a>

    <hr />
    <p>If you need any help or have questions, feel free to contact our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const advancePaymentDoneTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">💰 Advance Payment Received</h2>

    <p>Hello,</p>

    <p>We're pleased to inform you that the buyer has successfully made the advance payment for the deal <strong>(Deal ID: ${
      deal?.deal?._id
    })</strong>.</p>

    <hr />

    <h3>💵 Payment Details</h3>
    <ul>
      <li><strong>Amount Paid:</strong> ₹${deal?.payment?.amount}</li>
      <li><strong>Payment Type:</strong> ${deal?.payment?.paymentType?.replace(
        "_",
        " "
      )}</li>
    </ul>

    <h3>📦 Next Step: Dispatch Items</h3>
    <p>Please proceed to dispatch the items as per the agreed terms and conditions. Don’t forget to upload the vehicle and transport details if required.</p>

    <a href="https://safepaisa.com/seller-transaction?dealId=${
      deal?.deal?._id
    }" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      Dispatch Now
    </a>

    <hr />
    <p>If you have any questions or need help, feel free to reach out to our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const deliveryAddressAddedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">📦 Delivery Address Added by Buyer</h2>

    <p>Hello,</p>

    <p>The buyer has successfully added the delivery address for the deal <strong>(Deal ID: ${deal?._id})</strong>.</p>

    <hr />

    <h3>📍 Delivery Address Details</h3>
    <ul>
      <li><strong>Company Name:</strong> ${deal?.deliveryAddress?.companyName}</li>
      <li><strong>Address:</strong> ${deal?.deliveryAddress?.companyAddress}</li>
      <li><strong>Place:</strong> ${deal?.deliveryAddress?.place}</li>
      <li><strong>State:</strong> ${deal?.deliveryAddress?.state}</li>
      <li><strong>PIN Code:</strong> ${deal?.deliveryAddress?.pinCode}</li>
    </ul>

    <p>You can now proceed to dispatch the items as per the agreed terms.</p>

    <a href="https://safepaisa.com/seller-transaction?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      Proceed to Dispatch
    </a>    

    <hr />
    <p>If you have any questions or need help, feel free to reach out to our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const itemDispatchedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">🚚 Items Dispatched</h2>

    <p>Hello,</p>

    <p>The seller has dispatched the items for your deal <strong>(Deal ID: ${
      deal?._id
    })</strong>.</p>

    <hr />

    <h3>📦 Dispatch Details</h3>
    <ul>
      <li><strong>Transport Type:</strong> ${deal?.transportType}</li>
      ${
        deal?.vehicleNumber
          ? `<li><strong>Vehicle Number:</strong> ${deal.vehicleNumber}</li>`
          : ""
      }
    </ul>

    <p>Please complete the inspection as soon as the items are received. This will allow us to move forward with the payment release process.</p>

    <a href="https://safepaisa.com/buyer-transaction?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      Complete Inspection
    </a>

    <hr />
    <p>If you have any questions or need assistance, feel free to contact our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const inspectionCompletedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">🔍 Inspection Completed</h2>

    <p>Hello,</p>

    <p>The inspection for the deal <strong>(Deal ID: ${deal?._id})</strong> has been successfully completed.</p>

    <hr />

    <h3>💼 What's Next?</h3>
    <p>The deal is now pending payment release from the buyer. Please wait while the buyer completes the final step.</p>

    <p>We’ll notify you once the payment has been released.</p>

    <a href="https://safepaisa.com/seller-transaction?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Deal Summary
    </a>

    <hr />
    <p>If you have any questions or require further assistance, feel free to contact our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const paymentReleasedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">💸 Buyer Has Released the Payment</h2>

    <p>Hello,</p>

    <p>Great news! The buyer has successfully released the payment for the deal <strong>(Deal ID: ${deal?._id})</strong>.</p>

    <hr />

    <h3>💰 What Happens Next?</h3>
    <p>The payment is now being processed and will be credited to your registered account shortly.</p>

    <p>You can check the deal status and track progress using the button below:</p>

    <a href="https://safepaisa.com/transaction-complete?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Deal Summary
    </a>

    <hr />
    <p>If you have any concerns or need support, feel free to reach out to our support team.</p>
    <p>Thank you for using our platform!<br />– The Escrow Team</p>
  </div>`;
};

export const concernRaisedByBuyerTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #FF9800;">⚠️ Buyer Has Raised a Concern</h2>

    <p>Hello,</p>

    <p>The buyer has raised a concern regarding the deal <strong>(Deal ID: ${
      deal?._id
    })</strong>. Please review the issue and take necessary action as soon as possible.</p>

    <hr />

    <h3>📌 Deal Details:</h3>
    <ul>
      <li><strong>Status:</strong> ${deal?.status}</li>
      <li><strong>Buyer Email:</strong> ${
        deal?.buyer?.email || deal?.linkedUsers?.email
      }</li>
      <li><strong>Buyer Contact:</strong> ${
        deal?.buyer?.phone || deal?.linkedUsers?.mobile
      }</li>
    </ul>

    <p>To view the concern details and respond, please click the button below:</p>

    <a href="https://safepaisa.com/transaction-concern?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #f44336; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Concern
    </a>

    <hr />
    <p>Timely resolution of concerns ensures smooth transactions and platform trust.</p>
    <p>Thank you for your attention.<br />– The Escrow Team</p>
  </div>`;
};

export const concernResolvedTemplate = (deal) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #4CAF50;">✅ Concern Resolved</h2>

    <p>Hello,</p>

    <p>We're pleased to inform you that the concern raised for <strong>Deal ID: ${
      deal?._id
    }</strong> has been successfully resolved.</p>

    <p>The deal is now back on track and can proceed as per the agreed terms.</p>

    <hr />

    <h3>📌 Deal Summary:</h3>
    <ul>
      <li><strong>Status:</strong> ${deal?.status}</li>
      <li><strong>Buyer Email:</strong> ${
        deal?.buyer?.email || deal?.linkedUsers?.email
      }</li>
      <li><strong>Seller Email:</strong> ${deal?.createdBy?.email || "N/A"}</li>
    </ul>

    <p>You can view the deal progress and continue with the next steps by clicking below:</p>

    <a href="https://safepaisa.com/transaction-four?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #4CAF50; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Deal
    </a>

    <hr />
    <p>Thank you for your cooperation in resolving the issue promptly.<br />– The Escrow Team</p>
  </div>`;
};

export const concernRejectedTemplate = (deal, concern) => {
  return `<div style="max-width: 600px; margin: auto; padding: 20px;">
    <h2 style="color: #f44336;">❌ Concern Rejected</h2>

    <p>Hello,</p>

    <p>We would like to inform you that the concern raised for <strong>Deal ID: ${
      deal?._id
    }</strong> has been reviewed and <strong>rejected</strong> based on the provided details and supporting evidence.</p>

    <h3>Reason for Rejection:</h3>
    <p>${concern?.reason || "No reason provided."}</p>

    <p>The deal will now proceed as per the original terms and conditions agreed upon.</p>

    <hr />

    <h3>📌 Deal Summary:</h3>
    <ul>
      <li><strong>Status:</strong> ${deal?.status}</li>
      <li><strong>Buyer Email:</strong> ${
        deal?.buyer?.email || deal?.linkedUsers?.email
      }</li>
      <li><strong>Seller Email:</strong> ${deal?.createdBy?.email || "N/A"}</li>
    </ul>

    <p>Please click below to view the deal and continue with the next steps:</p>

    <a href="https://safepaisa.com/transaction-four?dealId=${deal?._id}" 
       style="display: inline-block; color: #ffffff; background-color: #f44336; padding: 10px 15px; text-decoration: none; border-radius: 5px;">
      View Deal
    </a>

    <hr />
    <p>If you have any further questions or concerns, feel free to reach out to our support team.</p>
    <p>Thank you for using our platform.<br />– The Escrow Team</p>
  </div>`;
};

export const contactUsTemplate = ({ name, phone, email, message }) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SafePaisa - Email Template</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Arial', sans-serif;
            background-color: #f5f7fa;
            color: #333;
            line-height: 1.6;
        }
        
        .email-container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="20" cy="20" r="2" fill="rgba(255,255,255,0.1)"/><circle cx="80" cy="30" r="1.5" fill="rgba(255,255,255,0.1)"/><circle cx="40" cy="70" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="90" cy="80" r="2.5" fill="rgba(255,255,255,0.1)"/></svg>');
            opacity: 0.3;
        }
        
        .logo {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 10px;
            position: relative;
            z-index: 1;
        }
        
        .tagline {
            font-size: 16px;
            opacity: 0.95;
            position: relative;
            z-index: 1;
            max-width: 400px;
            margin: 0 auto;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 24px;
            color: #1d4ed8;
            margin-bottom: 20px;
            font-weight: 600;
        }
        
        .intro-text {
            font-size: 16px;
            color: #64748b;
            margin-bottom: 30px;
            line-height: 1.6;
        }
        
        .form-section {
            background-color: #f8fafc;
            padding: 30px;
            border-radius: 10px;
            border: 2px solid #e2e8f0;
            margin-bottom: 30px;
        }
        
        .form-title {
            font-size: 18px;
            color: #1e293b;
            margin-bottom: 20px;
            font-weight: 600;
            display: flex;
            align-items: center;
        }
        
        .form-title::before {
            content: "📝";
            margin-right: 10px;
            font-size: 20px;
        }
        
        .form-field {
            margin-bottom: 20px;
        }
        
        .field-label {
            display: block;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
            font-size: 14px;
        }
        
        .field-value {
            background-color: white;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            padding: 12px 16px;
            font-size: 16px;
            color: #1f2937;
            display: block;
            width: 100%;
            min-height: 20px;
        }
        
        .field-value.message-field {
            min-height: 80px;
            resize: vertical;
        }
        
        .highlight-box {
            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
            border: 2px solid #3b82f6;
            border-radius: 10px;
            padding: 20px;
            margin: 25px 0;
        }
        
        .highlight-title {
            color: #1d4ed8;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 8px;
        }
        
        .highlight-text {
            color: #1e40af;
            font-size: 14px;
        }
        
        .footer {
            background-color: #1e293b;
            color: white;
            padding: 30px;
            text-align: center;
        }
        
        .footer-title {
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .contact-info {
            font-size: 14px;
            opacity: 0.8;
            margin-bottom: 20px;
        }
        
        .social-links {
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-top: 20px;
        }
        
        .social-link {
            display: inline-block;
            width: 40px;
            height: 40px;
            background-color: #3b82f6;
            border-radius: 50%;
            text-align: center;
            line-height: 40px;
            color: white;
            text-decoration: none;
            transition: background-color 0.3s ease;
        }
        
        .social-link:hover {
            background-color: #2563eb;
        }
        
        .divider {
            height: 2px;
            background: linear-gradient(90deg, transparent 0%, #3b82f6 50%, transparent 100%);
            margin: 20px 0;
            border: none;
        }
        
        .security-badge {
            display: inline-flex;
            align-items: center;
            background-color: #10b981;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            margin-top: 15px;
        }
        
        .security-badge::before {
            content: "🔒";
            margin-right: 6px;
        }
        
        @media (max-width: 640px) {
            .email-container {
                margin: 10px;
                border-radius: 8px;
            }
            
            .header, .content, .footer {
                padding: 20px;
            }
            
            .logo {
                font-size: 28px;
            }
            
            .tagline {
                font-size: 14px;
            }
            
            .form-section {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header Section -->
        <div class="header">
            <div class="logo">SafePaisa</div>
            <div class="tagline">India's most reliable escrow platform for buying, selling, and service-based transactions. Secure your transactions with confidence.</div>
            <div class="security-badge">Trusted & Secure</div>
        </div>
        
        <!-- Main Content -->
        <div class="content">
            <div class="greeting">New Contact Form Submission</div>
            <div class="intro-text">
                You have received a new message through your SafePaisa contact form. Please find the details below:
            </div>
            
            <!-- Form Fields Section -->
            <div class="form-section">
                <div class="form-title">Contact Details</div>
                
                <div class="form-field">
                    <label class="field-label">Full Name:</label>
                    <div class="field-value">${name}</div>
                </div>
                
                <div class="form-field">
                    <label class="field-label">Email Address:</label>
                    <div class="field-value">${email}</div>
                </div>
                
                <div class="form-field">
                    <label class="field-label">Phone Number:</label>
                    <div class="field-value">${phone}</div>
                </div>
                
                <div class="form-field">
                    <label class="field-label">Message:</label>
                    <div class="field-value message-field">${message}</div>
                </div>
            </div>
       
            
            <hr class="divider">
            
            <div style="text-align: center; color: #64748b; font-size: 14px;">
                This email was generated automatically from the SafePaisa contact form.<br>
                Please do not reply directly to this email.
            </div>
        </div>
        
        <!-- Footer Section -->
        <div class="footer">
            <div class="footer-title">SafePaisa</div>
            <div class="contact-info">
                Secure Escrow Services | India<br>
                Email: support@safepaisa.com | Website: www.safepaisa.com
            </div>
            
            <div class="social-links">
                <a href="#" class="social-link">f</a>
                <a href="#" class="social-link">t</a>
                <a href="#" class="social-link">in</a>
                <a href="#" class="social-link">@</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; opacity: 0.7;">
                © 2025 SafePaisa. All rights reserved. | Trusted Escrow Platform
            </div>
        </div>
    </div>
</body>
</html>`;
};
