import puppeteer from "puppeteer";
import fs from "fs";

function formatDate(dateString) {
  const date = new Date(dateString);

  const day = String(date.getDate()).padStart(2, "0");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return `${day} ${month}, ${year}`;
}

export async function generatePDFWithHTML(data) {
  const {
    dealDetails,
    buyer,
    createdBy,
    termsAndConditions,
    agreementDate,
    items,
    multipleItems,
    invoiceTotal,
    invoice,
    platformFees,
  } = data;
  console.log("joijhnoioi ===>");
  console.log(data);

  const total = items.reduce((acc, item) => {
    const itemTotal = item.price * item.quantity + item.pkgChanges;
    const gstAmount = (item.gst / 100) * itemTotal;
    return acc + itemTotal + gstAmount;
  }, 0);
  const fees =
    platformFees.type === "percentage"
      ? (0.03 * total).toFixed(2)
      : platformFees.amount;

  const totalAmount = (total + parseFloat(fees)).toFixed(2);

  const htmlContent = `
   <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Deal Agreement</title>
    <style>
        @page {
            size: A4;
            margin: 10mm 15mm 10mm 15mm;
        }
        
        body {
            font-family: Arial, sans-serif;
            line-height: 1.3;
            color: #333;
            margin: 0;
            padding: 0;
            font-size: 12px;
        }
        
        .header {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 10px;
            margin-bottom: 15px;
        }
        
        .platform-logo {
            font-size: 20px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 3px;
        }
        
        .platform-subtitle {
            font-size: 11px;
            color: #666;
            margin-bottom: 8px;
        }
        
        .deal-id {
            font-size: 14px;
            font-weight: bold;
            color: #333;
        }
        
        .section {
            margin-bottom: 12px;
            border: 1px solid #e5e7eb;
            border-radius: 4px;
        }
        
        .section-header {
            background: #f8fafc;
            padding: 6px 10px;
            font-weight: bold;
            font-size: 13px;
            color: #374151;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .section-content {
            padding: 8px 10px;
        }
        
        .two-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        
        .info-row {
            display: flex;
            margin-bottom: 4px;
        }
        
        .label {
            font-weight: bold;
            color: #374151;
            width: 100px;
            flex-shrink: 0;
        }
        
        .value {
            color: #6b7280;
            flex: 1;
        }
        
        .items-list {
            margin-top: 8px;
        }
        
        .item-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 4px 0;
            border-bottom: 1px solid #f3f4f6;
        }
        
        .item-details {
            flex: 1;
        }
        
        .item-price {
            text-align: right;
            font-weight: bold;
        }
        
        .terms-row {
            display: flex;
            justify-content: space-between;
            padding: 3px 0;
            border-bottom: 1px solid #f3f4f6;
        }
        
        .custom-condition {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 4px;
            padding: 8px;
            margin-top: 8px;
            font-size: 11px;
        }
        
        .signature-section {
            margin-top: 20px;
            display: flex;
            justify-content: space-between;
            gap: 20px;
        }
        
        .signature-box {
            flex: 1;
            border: 2px dashed #d1d5db;
            position: relative;
            border-radius: 4px;
            padding: 5px;
            text-align: center;
            height: 80px;
        }
        
        .signature-title {
            font-weight: bold;
            color: #374151;
            margin-bottom: 8px;
            font-size: 12px;
        }
        
        .signature-line {
            position: absolute;
            bottom: 5px;
            left: 0;
            right: 0;
            width: 80%;
            border-top: 1px solid #9ca3af;
            margin-top: 30px;
            margin-left: auto;
            margin-right: auto;
        }
        
        .footer {
            margin-top: 15px;
            text-align: center;
            font-size: 10px;
            color: #6b7280;
            line-height: 1.2;
        }
        
        .total-section {
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 4px;
            padding: 8px;
            margin-top: 8px;
        }
        
        .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
        }
        
        .total-final {
            font-weight: bold;
            font-size: 14px;
            border-top: 1px solid #d1d5db;
            padding-top: 4px;
            margin-top: 4px;
        }
    </style>
</head>
<body>
    <!-- Header -->
    <div class="header">
        <div class="platform-logo">SecureEscrow Platform</div>
        <div class="platform-subtitle">Trusted Digital Escrow Services</div>
        <div class="deal-id">Deal Agreement - ID: ${dealDetails.dealId}</div>
    </div>
    
    <!-- Deal & Parties Information -->
    <div class="section">
        <div class="section-header">Agreement Details</div>
        <div class="section-content">
            <div class="two-column">
                <div>
                    <div class="info-row">
                        <span class="label">Deal ID:</span>
                        <span class="value">${dealDetails.dealId}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Category:</span>
                        <span class="value">${dealDetails.category}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Created:</span>
                        <span class="value">${formatDate(
                          dealDetails.createdAt
                        )}</span>
                    </div>
                </div>
                <div>
                    <div class="info-row">
                        <span class="label">Status:</span>
                        <span class="value">Active Agreement</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Type:</span>
                        <span class="value">${
                          multipleItems ? "Multiple Items" : "Single Item"
                        }</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Parties Information -->
    <div class="section">
        <div class="section-header">Parties Information</div>
        <div class="section-content">
            <div class="two-column">
                <div>
                    <strong style="color: #2563eb; font-size: 13px;">Buyer Details</strong>
                    <div class="info-row">
                        <span class="label">Name:</span>
                        <span class="value">${buyer.name}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Email:</span>
                        <span class="value">${buyer.email}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Phone:</span>
                        <span class="value">${buyer.phone}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Verified:</span>
                        <span class="value">${
                          buyer.verified ? "✓ Yes" : "✗ No"
                        }</span>
                    </div>
                </div>
                <div>
                    <strong style="color: #2563eb; font-size: 13px;">Seller Details</strong>
                    <div class="info-row">
                        <span class="label">Name:</span>
                        <span class="value">${createdBy.name}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Email:</span>
                        <span class="value">${createdBy.email}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Phone:</span>
                        <span class="value">${createdBy.phone}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Verified:</span>
                        <span class="value">${
                          createdBy.verified ? "✓ Yes" : "✗ No"
                        }</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Items & Financial Details -->
    <div class="section">
        <div class="section-header">Items & Payment Details</div>
        <div class="section-content">
            ${
              multipleItems
                ? `<div class="info-row">
                    <span class="label">Invoice:</span>
                    <span class="value">${
                      invoice ? "Invoice Provided" : "No invoice provided"
                    }</span>
                </div>`
                : `<div class="items-list">
                    ${items
                      .map(
                        (item) => `
                        <div class="item-row">
                            <div class="item-details">
                                <strong>${item.name}</strong> - Qty: ${
                          item.quantity
                        } ${item.unit}
                                <br><small>Unit Price: ₹${item.price} | Pkg: ₹${
                          item.pkgChanges
                        } | GST: ${item.gst}%</small>
                            </div>
                            <div class="item-price">
                                ₹${(
                                  (item.price * item.quantity +
                                    item.pkgChanges) *
                                  (1 + item.gst / 100)
                                ).toFixed(2)}
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
                
                <div class="total-section">
                    <div class="total-row">
                        <span>Subtotal:</span>
                        <span>₹${total.toFixed(2)}</span>
                    </div>
                    <div class="total-row">
                        <span>Platform Fee ${
                          platformFees.type === "percentage" ? "(3%)" : ""
                        }:</span>
                        <span>₹${fees}</span>
                    </div>
                    <div class="total-row total-final">
                        <span>Total Amount:</span>
                        <span>₹${totalAmount}</span>
                    </div>
                </div>`
            }
        </div>
    </div>
    
    <!-- Terms and Conditions -->
    <div class="section">
        <div class="section-header">Terms & Conditions</div>
        <div class="section-content">
            <div class="terms-row">
                <span>Returnable:</span>
                <span>${
                  termsAndConditions.returnable ? "✅ Yes" : "❌ No"
                }</span>
            </div>
            <div class="terms-row">
                <span>Dispatch Days:</span>
                <span>${termsAndConditions.dispatchDays || "N/A"}</span>
            </div>
            <div class="terms-row">
                <span>Payment Release Days:</span>
                <span>${termsAndConditions.paymentReleaseDays || "N/A"}</span>
            </div>
            <div class="terms-row">
                <span>Already Shared:</span>
                <span>${
                  termsAndConditions.alreadyShared ? "✅ Yes" : "❌ No"
                }</span>
            </div>
            
            ${
              termsAndConditions.customTermsAndConditions
                ? `<div class="custom-condition">
                    <strong>Custom Terms:</strong><br>
                    ${termsAndConditions.customTermsAndConditions}
                </div>`
                : ""
            }
        </div>
    </div>
    
    <!-- Signatures -->
    <div class="signature-section">
        <div class="signature-box" id="buyer-signature-box">
            <div class="signature-title">Buyer Signature</div>
            <div class="signature-line"></div>
        </div>
        
        <div class="signature-box" id="seller-signature-box">
            <div class="signature-title">Seller Signature</div>
            <div class="signature-line"></div>
        </div>
    </div>
    
    <div class="footer">
        <p>This agreement is generated by SecureEscrow Platform | Generated: ${new Date().toLocaleDateString()} | Valid until deal completion</p>
        <p>For support: support@secureescrow.com</p>
    </div>
</body>
</html>
  `;

  const A4_HEIGHT_PX = 1122; // Puppeteer default height in pixels for A4

  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: "/usr/bin/google-chrome",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--disable-gpu",
    ],
  });
  const page = await browser.newPage();

  await page.setViewport({ width: 794, height: 3000 }); // A4 width in pixels, tall height
  await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });
  await page.evaluateHandle("document.fonts.ready");

  await page.waitForSelector("#seller-signature-box");
  await page.waitForSelector("#buyer-signature-box");

  const sellerSignatureBox = await page.$("#seller-signature-box");
  const buyerSignatureBox = await page.$("#buyer-signature-box");

  const sellerBoundingBox = await sellerSignatureBox.boundingBox();
  const buyerBoundingBox = await buyerSignatureBox.boundingBox();

  const buyerPageNumber = Math.floor(buyerBoundingBox.y / A4_HEIGHT_PX) + 1;
  const sellerPageNumber = Math.floor(sellerBoundingBox.y / A4_HEIGHT_PX) + 1;

  const buyerEsignPosition = {
    page: buyerPageNumber,
    top_left_x_coordinate: Math.round(buyerBoundingBox.x + 40),
    top_left_y_coordinate: Math.round((buyerBoundingBox.y % A4_HEIGHT_PX) + 20),
    bottom_right_x_coordinate: 280,
    bottom_right_y_coordinate: Math.round(
      (buyerBoundingBox.y % A4_HEIGHT_PX) + 80
    ),
  };

  const sellerEsignPosition = {
    page: buyerPageNumber,
    top_left_x_coordinate: Math.round(buyerBoundingBox.x + 360),
    top_left_y_coordinate: Math.round((buyerBoundingBox.y % A4_HEIGHT_PX) + 20),
    bottom_right_x_coordinate: 280 + 360,
    bottom_right_y_coordinate: Math.round(
      (buyerBoundingBox.y % A4_HEIGHT_PX) + 80
    ),
  };

  const pdfPath = `uploads/deal-${dealDetails.dealId}-${Date.now()}.pdf`;
  await page.pdf({ path: pdfPath, format: "A4" });
  await browser.close();

  console.log("PDF generated at:", pdfPath);
  return { pdfPath, sellerEsignPosition, buyerEsignPosition };
}
