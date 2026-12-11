// 36 realistic customer support tickets across fast food, e-commerce, and fintech
// Covering: double payments, failed payments, refund delays, missing deliveries,
// incorrect orders, login issues, account problems, technical errors, and damaged products.

export const SAMPLE_TICKETS: string[] = [
  // Double payments (4)
  'I ordered dinner on your fast food delivery app for $28.40 and my debit card was charged twice within 30 seconds. Please reverse the duplicate charge immediately.',
  'Your fintech wallet deducted $450.00 twice when I paid my utility bill! My bank statement shows two settled transactions with the same merchant reference.',
  'My monthly Pro Store subscription was billed twice on May 2nd for $49.00 each. Why are there two identical invoices on my card?',
  'I placed a single checkout order for wireless earbuds ($129.99), the screen froze, and now I see two separate charges on my credit card.',

  // Failed payments (4)
  'Every time I try to pay for my burger combo using Apple Pay, the app throws a payment declined error even though my card works everywhere else.',
  'My urgent international wire transfer failed at the final confirmation screen, yet the funds are currently missing from my checking balance.',
  'Checkout keeps rejecting my Visa debit card with Error 402 during the flash sale. Please fix payment processing before the stock runs out.',
  'My automatic loan EMI payment failed this morning because of a gateway timeout on your portal. I do not want to be charged a late fee.',

  // Refund delays (4)
  'I cancelled my food order 9 days ago after the restaurant closed early, and I still have not received my $34.20 refund back to my account.',
  'My returned winter jacket arrived at your warehouse 14 business days ago according to tracking, so why is my refund still stuck in pending?',
  'You promised a refund for the duplicate wallet fee within 3-5 business days. It has now been 12 days with zero update.',
  'I requested a partial refund for two missing accessories in my shipment last month and nothing has hit my PayPal balance yet.',

  // Missing deliveries (4)
  'The delivery tracker says my pizza and wings were delivered 25 minutes ago, but nobody rang my bell and there is nothing at my front door.',
  'My express e-commerce package containing a laptop stand has been stuck at Out for Delivery for four days with no courier updates.',
  'I paid extra for 30-minute priority lunch delivery and it has been over 90 minutes. The driver is no longer moving on the map.',
  'Half of my grocery delivery bags are missing! The driver handed me one bag and drove away without the refrigerated items.',

  // Incorrect orders (4)
  'I ordered two vegan black bean burgers with sweet potato fries, and the bag had two beef cheeseburgers instead. I cannot eat meat!',
  'I bought a size 10 running shoe in navy blue, and the box that arrived today contains size 8 sandals in bright red.',
  'My iced oat milk latte arrived hot with regular dairy milk, and I have a severe lactose allergy. This is unacceptable.',
  'You shipped me a 128GB SSD instead of the 1TB NVMe drive I paid $115 for. The packing slip even says 1TB.',

  // Login issues (4)
  'I am completely locked out of my fintech account because the SMS 2FA verification code never arrives on my phone.',
  'Every time I click the Reset Password link in my email, it redirects me to a blank page saying Token Expired immediately.',
  'Google Sign-In keeps looping back to the login screen on your mobile app after the latest update, so I cannot access my orders.',
  'My account says invalid credentials even though I saved my password in my password manager and logged in yesterday.',

  // Account problems (4)
  'My KYC identity verification has been stuck in Under Review for 10 days, blocking me from withdrawing my own funds.',
  'Someone changed the primary email address on my account without my permission and I need my account frozen right now!',
  'I need to update my registered phone number and tax residency details on my investment profile, but the settings fields are greyed out.',
  'My loyalty rewards points balance suddenly dropped from 4,200 points to zero after merging my store profile.',

  // Technical errors (4)
  'The mobile ordering app crashes immediately with Error Code 500 whenever I tap the Checkout button on iOS 18.',
  'Our merchant dashboard webhook logs are returning HTTP 503 timeouts since 08:00 UTC and we cannot reconcile any live payments.',
  'When I try to download my monthly PDF tax statement from the web portal, the browser opens a corrupted empty file.',
  'The live order tracking map freezes on a white screen on Android devices whenever location permissions are enabled.',

  // Damaged products (4)
  'My ceramic coffee mug set arrived shattered into pieces because there was no bubble wrap inside the shipping box.',
  'The fast food courier dropped my drink carrier so my soda spilled all over the fries and soggy sandwiches.',
  'I unboxed my new 27-inch monitor today and there is a huge spiderweb crack across the lower right corner of the screen.',
  'The sealed skincare serum bottle leaked half its contents inside the mailer bag and ruined the outer packaging.',

  // Positive / General Inquiries to round out 36 realistic tickets (4)
  'Just wanted to say your new instant virtual card feature worked seamlessly during my trip to Tokyo—zero foreign fee issues!',
  'Hi team, could you confirm whether your downtown drive-thru stays open until midnight on Fridays and Saturdays?',
  'Love the eco-friendly insulated packaging on my last meal delivery! Everything arrived piping hot and neatly labeled.',
  'Do you offer bulk corporate gift cards or invoicing discounts for teams ordering more than 50 holiday kits?',
];
