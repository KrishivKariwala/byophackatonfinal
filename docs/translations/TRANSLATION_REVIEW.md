# Translation review

Hindi (हिन्दी) and Kannada (ಕನ್ನಡ) were written by the build assistant as a **first pass**. They have **not** been reviewed by a native speaker. Nothing here should be treated as final copy until someone fluent signs it off.

2727 strings. Generated from `lib/i18n/messages/*.json` by `npx tsx scripts/translation-review.ts`; edit the JSON files, not this table, then regenerate.

## How to review
1. Read each row in context if you can (the screen is named by the key prefix; `docs/P2_DEMO.md` says how to reach it).
2. Mark the **OK?** column or write the corrected text into the JSON file. Keep `{placeholders}` exactly as they are.
3. Run `npm run i18n:check` (it fails on a missing key or a changed placeholder) and `npm test`.

## Things to look at first
- **Register and tone.** The app speaks to ordinary people in Bengaluru: simple, polite, no jargon. Is it too formal or too casual?
- **Words left in English on purpose:** OTP, QR, UPI, FSSAI, NGO, 80G, ETA-style acronyms and the brand SAVE A PLATE. Would your audience say these in Hindi / Kannada, or is there a better everyday word?
- **Legal-ish sentences** (credit is not cash, estimated value is not a tax document, 80G wording, the food-safety lines). These were translated closely but a person who knows the legal context should check the meaning is preserved.
- **Plurals.** Hindi and Kannada keys with `_one` / `_other` suffixes use two forms; check the counts read naturally.
- **Fonts.** Devanagari and Kannada fall back to Noto Sans in headings (the brand display font has no glyphs for them). Check the headings look acceptable.

## Known limits
- Notification texts, API error messages and PDFs (certificates, receipts) are generated on the server and stay in English.
- Landing page animation words (EAT / LIST / FEED) are brand artwork and are not translated.

## acct

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `acct.admin` | The admin account is set up by the platform, so it is not changed here. | एडमिन खाता प्लैटफ़ॉर्म बनाता है, इसलिए इसे यहाँ नहीं बदला जाता। | ನಿರ್ವಾಹಕ ಖಾತೆಯನ್ನು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ರಚಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಅದನ್ನು ಇಲ್ಲಿ ಬದಲಾಯಿಸುವುದಿಲ್ಲ. | ☐ |
| `acct.block.claims` | You claimed a donation that is not collected yet. Collect or release it first. | आपका लिया हुआ एक दान अभी उठाया नहीं गया। पहले उसे लें या छोड़ें। | ನೀವು ಪಡೆದ ಒಂದು ದೇಣಿಗೆ ಇನ್ನೂ ಸಂಗ್ರಹಿಸಿಲ್ಲ. ಮೊದಲು ಸಂಗ್ರಹಿಸಿ ಅಥವಾ ಬಿಡುಗಡೆ ಮಾಡಿ. | ☐ |
| `acct.block.handovers` | An order or donation is waiting to be handed over. Finish it first. | एक ऑर्डर या दान सौंपा जाना बाकी है। पहले उसे पूरा करें। | ಒಂದು ಆರ್ಡರ್ ಅಥವಾ ದೇಣಿಗೆ ಹಸ್ತಾಂತರಕ್ಕೆ ಕಾಯುತ್ತಿದೆ. ಮೊದಲು ಅದನ್ನು ಮುಗಿಸಿ. | ☐ |
| `acct.block.listings` | A listing is still live or paused. Cancel it first. | एक लिस्टिंग अभी चालू या रुकी है। पहले उसे रद्द करें। | ಒಂದು ಪಟ್ಟಿ ಇನ್ನೂ ಚಾಲ್ತಿಯಲ್ಲಿದೆ ಅಥವಾ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಮೊದಲು ಅದನ್ನು ರದ್ದುಮಾಡಿ. | ☐ |
| `acct.block.orders` | You have an open order. Collect or cancel it first. | आपका एक ऑर्डर खुला है। पहले उसे लें या रद्द करें। | ನಿಮ್ಮ ಒಂದು ಆರ್ಡರ್ ತೆರೆದಿದೆ. ಮೊದಲು ಅದನ್ನು ಪಡೆಯಿರಿ ಅಥವಾ ರದ್ದುಮಾಡಿ. | ☐ |
| `acct.close` | Close my account | मेरा खाता बंद करें | ನನ್ನ ಖಾತೆಯನ್ನು ಮುಚ್ಚಿ | ☐ |
| `acct.closeBusiness` | Your personal details are removed, your organisation is taken off the app, and you cannot sign in again with this account. Orders, donations and receipts stay in the records. This cannot be undone. | आपका निजी विवरण हटा दिया जाता है, आपका संगठन ऐप से हटा दिया जाता है, और आप इस खाते से फिर साइन इन नहीं कर सकते। ऑर्डर, दान और रसीदें रिकॉर्ड में रहती हैं। इसे वापस नहीं किया जा सकता। | ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ, ನಿಮ್ಮ ಸಂಸ್ಥೆಯನ್ನು ಆ್ಯಪ್‌ನಿಂದ ತೆಗೆಯಲಾಗುತ್ತದೆ, ಮತ್ತು ಈ ಖಾತೆಯಿಂದ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಲಾಗದು. ಆರ್ಡರ್‌ಗಳು, ದೇಣಿಗೆಗಳು ಮತ್ತು ರಸೀದಿಗಳು ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ಇದನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗದು. | ☐ |
| `acct.closeButton` | Close my account | मेरा खाता बंद करें | ನನ್ನ ಖಾತೆಯನ್ನು ಮುಚ್ಚಿ | ☐ |
| `acct.closeCustomer` | Your name, number, e-mail, alerts and any credit are removed, and you cannot sign in again with this account. Past orders stay in the records without your details. This cannot be undone. | आपका नाम, नंबर, ई-मेल, अलर्ट और कोई भी क्रेडिट हटा दिया जाता है, और आप इस खाते से फिर साइन इन नहीं कर सकते। पुराने ऑर्डर आपके विवरण के बिना रिकॉर्ड में रहते हैं। इसे वापस नहीं किया जा सकता। | ನಿಮ್ಮ ಹೆಸರು, ಸಂಖ್ಯೆ, ಇ-ಮೇಲ್, ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಯಾವುದೇ ಕ್ರೆಡಿಟ್ ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ, ಮತ್ತು ಈ ಖಾತೆಯಿಂದ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಲಾಗದು. ಹಳೆಯ ಆರ್ಡರ್‌ಗಳು ನಿಮ್ಮ ವಿವರಗಳಿಲ್ಲದೆ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ಇದನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗದು. | ☐ |
| `acct.code` | 6-digit code | 6 अंकों का कोड | 6 ಅಂಕಿಯ ಕೋಡ್ | ☐ |
| `acct.codeDemo` | Demo mode: the code is 123456. | डेमो मोड: कोड 123456 है। | ಡೆಮೊ ಮೋಡ್: ಕೋಡ್ 123456. | ☐ |
| `acct.codeSent` | We sent a code to the new number. | हमने नए नंबर पर कोड भेजा है। | ಹೊಸ ಸಂಖ್ಯೆಗೆ ಕೋಡ್ ಕಳುಹಿಸಿದ್ದೇವೆ. | ☐ |
| `acct.confirmCode` | Confirm new number | नया नंबर पक्का करें | ಹೊಸ ಸಂಖ್ಯೆಯನ್ನು ದೃಢೀಕರಿಸಿ | ☐ |
| `acct.details` | Your details | आपका विवरण | ನಿಮ್ಮ ವಿವರಗಳು | ☐ |
| `acct.email` | E-mail: {email} | ई-मेल: {email} | ಇ-ಮೇಲ್: {email} | ☐ |
| `acct.name` | Your name | आपका नाम | ನಿಮ್ಮ ಹೆಸರು | ☐ |
| `acct.phoneChanged` | Your sign-in number is changed. | आपका साइन-इन नंबर बदल गया है। | ನಿಮ್ಮ ಸೈನ್-ಇನ್ ಸಂಖ್ಯೆ ಬದಲಾಗಿದೆ. | ☐ |
| `acct.phoneNew` | New mobile number | नया मोबाइल नंबर | ಹೊಸ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ | ☐ |
| `acct.phoneNone` | No number on this account yet. | इस खाते पर अभी कोई नंबर नहीं है। | ಈ ಖಾತೆಯಲ್ಲಿ ಇನ್ನೂ ಸಂಖ್ಯೆ ಇಲ್ಲ. | ☐ |
| `acct.phoneNow` | Your number: {phone} | आपका नंबर: {phone} | ನಿಮ್ಮ ಸಂಖ್ಯೆ: {phone} | ☐ |
| `acct.phoneTitle` | Sign-in number | साइन-इन नंबर | ಸೈನ್-ಇನ್ ಸಂಖ್ಯೆ | ☐ |
| `acct.saveName` | Save name | नाम सहेजें | ಹೆಸರು ಉಳಿಸಿ | ☐ |
| `acct.saved` | Saved. | सहेज लिया। | ಉಳಿಸಲಾಗಿದೆ. | ☐ |
| `acct.sendCode` | Send code | कोड भेजें | ಕೋಡ್ ಕಳುಹಿಸಿ | ☐ |
| `acct.shared` | This is a shared demo account, so it cannot be changed or closed. | यह साझा डेमो खाता है, इसलिए इसे बदला या बंद नहीं किया जा सकता। | ಇದು ಹಂಚಿಕೊಂಡ ಡೆಮೊ ಖಾತೆ, ಆದ್ದರಿಂದ ಇದನ್ನು ಬದಲಾಯಿಸಲು ಅಥವಾ ಮುಚ್ಚಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `acct.title` | My account | मेरा खाता | ನನ್ನ ಖಾತೆ | ☐ |
| `acct.typeWord` | Type {word} to confirm | पक्का करने के लिए {word} लिखें | ದೃಢೀಕರಿಸಲು {word} ಎಂದು ಟೈಪ್ ಮಾಡಿ | ☐ |
| `acct.youSub` | Your name, number and closing your account | आपका नाम, नंबर और खाता बंद करना | ನಿಮ್ಮ ಹೆಸರು, ಸಂಖ್ಯೆ ಮತ್ತು ಖಾತೆ ಮುಚ್ಚುವುದು | ☐ |

## adm

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `adm.f.address` | Address | पता | ವಿಳಾಸ | ☐ |
| `adm.f.capacity` | Capacity | क्षमता | ಸಾಮರ್ಥ್ಯ | ☐ |
| `adm.f.contact` | Contact | संपर्क | ಸಂಪರ್ಕ | ☐ |
| `adm.f.eightyG` | 80G | 80G | 80G | ☐ |
| `adm.f.fssai` | FSSAI | FSSAI | FSSAI | ☐ |
| `adm.f.handling` | Handling | संभालने की व्यवस्था | ನಿರ್ವಹಣೆ | ☐ |
| `adm.f.hours` | Hours | समय | ಸಮಯ | ☐ |
| `adm.f.payoutUpi` | Payout UPI | भुगतान UPI | ಪಾವತಿ UPI | ☐ |
| `adm.f.registration` | Registration no. | पंजीकरण नं. | ನೋಂದಣಿ ಸಂ. | ☐ |
| `adm.f.serviceArea` | Service area | सेवा क्षेत्र | ಸೇವಾ ಪ್ರದೇಶ | ☐ |
| `adm.flag.lowRating` | Rating {avg} from {count} ratings (below {min}) | {count} रेटिंग से औसत {avg} ({min} से नीचे) | {count} ರೇಟಿಂಗ್‌ಗಳಿಂದ ಸರಾಸರಿ {avg} ({min} ಕ್ಕಿಂತ ಕಡಿಮೆ) | ☐ |
| `adm.flag.openReports` | {count} open reports | {count} खुली रिपोर्ट | {count} ತೆರೆದ ವರದಿಗಳು | ☐ |
| `adm.log.report_created` | report_created | रिपोर्ट बनी | ವರದಿ ರಚಿಸಲಾಗಿದೆ | ☐ |
| `adm.log.report_dismiss` | report_dismiss | खारिज किया | ವಜಾಗೊಳಿಸಲಾಗಿದೆ | ☐ |
| `adm.log.report_hide_listing` | report_hide_listing | लिस्टिंग छिपाई | ಲಿಸ್ಟಿಂಗ್ ಮರೆಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.log.report_refund_order` | report_refund_order | ऑर्डर रिफ़ंड किया | ಆರ್ಡರ್ ರಿಫಂಡ್ ಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.log.report_suspend_account` | report_suspend_account | खाता निलंबित किया | ಖಾತೆ ಅಮಾನತು ಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.log.report_warn` | report_warn | चेतावनी दी | ಎಚ್ಚರಿಕೆ ನೀಡಲಾಗಿದೆ | ☐ |
| `adm.res.dismiss` | dismiss | खारिज किया | ವಜಾಗೊಳಿಸಲಾಗಿದೆ | ☐ |
| `adm.res.hide_listing` | hide_listing | लिस्टिंग छिपाई | ಲಿಸ್ಟಿಂಗ್ ಮರೆಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.res.refund_order` | refund_order | ऑर्डर रिफ़ंड किया | ಆರ್ಡರ್ ರಿಫಂಡ್ ಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.res.suspend_account` | suspend_account | खाता निलंबित किया | ಖಾತೆ ಅಮಾನತು ಮಾಡಲಾಗಿದೆ | ☐ |
| `adm.res.warn` | warn | चेतावनी दी | ಎಚ್ಚರಿಕೆ ನೀಡಲಾಗಿದೆ | ☐ |
| `adm.v.capacity` | {count} meals/day | {count} खाने/दिन | ದಿನಕ್ಕೆ {count} ಊಟ | ☐ |
| `adm.v.eightyG` | {number} (valid until {until}), verify before approving | {number} ({until} तक मान्य), स्वीकृत करने से पहले जाँच लें | {number} ({until} ವರೆಗೆ ಮಾನ್ಯ), ಅನುಮೋದಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ | ☐ |
| `adm.v.km` | {count} km | {count} किमी | {count} ಕಿ.ಮೀ | ☐ |
| `adm.v.none` | none | कोई नहीं | ಯಾವುದೂ ಇಲ್ಲ | ☐ |

## admin

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `admin.act.dismiss` | Dismiss | खारिज करें | ವಜಾಗೊಳಿಸಿ | ☐ |
| `admin.act.hide_listing` | Hide listing | लिस्टिंग छिपाएँ | ಲಿಸ್ಟಿಂಗ್ ಮರೆಮಾಡಿ | ☐ |
| `admin.act.refund_order` | Refund order | ऑर्डर रिफ़ंड करें | ಆರ್ಡರ್ ಮರುಪಾವತಿಸಿ | ☐ |
| `admin.act.suspend_account` | Suspend account | खाता निलंबित करें | ಖಾತೆ ಅಮಾನತುಗೊಳಿಸಿ | ☐ |
| `admin.act.warn` | Warn vendor | विक्रेता को चेतावनी दें | ಮಾರಾಟಗಾರರಿಗೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ | ☐ |
| `admin.actConfirm` | {action}? This is logged with your name. | {action}? यह आपके नाम के साथ दर्ज किया जाएगा। | {action}? ಇದನ್ನು ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `admin.actionLog` | Action log | कार्रवाई लॉग | ಕ್ರಮ ಲಾಗ್ | ☐ |
| `admin.applications` | Applications | आवेदन | ಅರ್ಜಿಗಳು | ☐ |
| `admin.approvalsHelp` | Pending vendors and NGOs stay blocked from publishing and claiming until approved. Rejections need a reason, and the applicant is notified. | लंबित विक्रेता और NGO स्वीकृति मिलने तक लिस्टिंग डालने और दावा करने से रुके रहते हैं। अस्वीकृति का कारण देना ज़रूरी है, और आवेदक को सूचित किया जाता है। | ಬಾಕಿ ಇರುವ ಮಾರಾಟಗಾರರು ಮತ್ತು NGO ಗಳು ಅನುಮೋದನೆ ಸಿಗುವವರೆಗೆ ಪ್ರಕಟಿಸುವುದು ಮತ್ತು ಕ್ಲೈಮ್ ಮಾಡುವುದರಿಂದ ತಡೆಯಲ್ಪಡುತ್ತಾರೆ. ತಿರಸ್ಕಾರಕ್ಕೆ ಕಾರಣ ಬೇಕು, ಮತ್ತು ಅರ್ಜಿದಾರರಿಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `admin.approvalsTitle` | APPROVALS | स्वीकृतियाँ | ಅನುಮೋದನೆಗಳು | ☐ |
| `admin.approve` | Approve | स्वीकार करें | ಅನುಮೋದಿಸಿ | ☐ |
| `admin.appsHelp` | Approve or reject vendors and NGOs. Every decision is audit-logged. Demo approvals are not regulatory approvals. | विक्रेताओं और NGO को स्वीकार या अस्वीकार करें। हर फ़ैसला ऑडिट लॉग में दर्ज होता है। डेमो स्वीकृति सरकारी मंज़ूरी नहीं है। | ಮಾರಾಟಗಾರರು ಮತ್ತು NGO ಗಳನ್ನು ಅನುಮೋದಿಸಿ ಅಥವಾ ತಿರಸ್ಕರಿಸಿ. ಪ್ರತಿ ನಿರ್ಧಾರವನ್ನು ಆಡಿಟ್ ಲಾಗ್‌ನಲ್ಲಿ ದಾಖಲಿಸಲಾಗುತ್ತದೆ. ಡೆಮೊ ಅನುಮೋದನೆಗಳು ಸರ್ಕಾರಿ ಅನುಮೋದನೆಗಳಲ್ಲ. | ☐ |
| `admin.att.apps` | Registrations to review | जाँचने के लिए पंजीकरण | ಪರಿಶೀಲಿಸಬೇಕಾದ ನೋಂದಣಿಗಳು | ☐ |
| `admin.att.appsSub` | {asked} waiting for the applicant's answer | {asked} आवेदक के जवाब का इंतज़ार | {asked} ಅರ್ಜಿದಾರರ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿವೆ | ☐ |
| `admin.att.flagged` | Flagged accounts | चिह्नित खाते | ಗುರುತಿಸಿದ ಖಾತೆಗಳು | ☐ |
| `admin.att.flaggedSub` | Low ratings, repeated reports, no-shows | कम रेटिंग, बार-बार शिकायतें, न आना | ಕಡಿಮೆ ರೇಟಿಂಗ್, ಪುನಃ ದೂರುಗಳು, ಬಾರದವರು | ☐ |
| `admin.att.reports` | Open reports | खुली शिकायतें | ತೆರೆದ ದೂರುಗಳು | ☐ |
| `admin.att.reportsSub` | Problems customers reported | ग्राहकों की बताई समस्याएँ | ಗ್ರಾಹಕರು ತಿಳಿಸಿದ ಸಮಸ್ಯೆಗಳು | ☐ |
| `admin.att.requestsSub` | {asked} waiting for the restaurant's answer | {asked} रेस्टोरेंट के जवाब का इंतज़ार | {asked} ರೆಸ್ಟೋರೆಂಟ್‌ನ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿವೆ | ☐ |
| `admin.att.title` | Needs your attention | आपके ध्यान की ज़रूरत | ನಿಮ್ಮ ಗಮನ ಬೇಕಾಗಿದೆ | ☐ |
| `admin.by` | by {reporter} | {reporter} द्वारा | {reporter} ಅವರಿಂದ | ☐ |
| `admin.byHood` | Rescued units by neighbourhood | इलाक़े के हिसाब से बचाई गई यूनिट | ಪ್ರದೇಶವಾರು ಉಳಿಸಿದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.confirmReject` | Confirm rejection | अस्वीकृति की पुष्टि करें | ತಿರಸ್ಕಾರ ದೃಢೀಕರಿಸಿ | ☐ |
| `admin.counters` | Impact counters | असर के काउंटर | ಪರಿಣಾಮ ಕೌಂಟರ್‌ಗಳು | ☐ |
| `admin.customers` | Customers | ग्राहक | ಗ್ರಾಹಕರು | ☐ |
| `admin.demoChip` | 1 listed unit = 1 meal · counted at handover only | 1 लिस्ट की गई यूनिट = 1 भोजन · सिर्फ़ हस्तांतरण पर गिना जाता है | 1 ಪಟ್ಟಿ ಮಾಡಿದ ಯೂನಿಟ್ = 1 ಊಟ · ಹಸ್ತಾಂತರದಲ್ಲಿ ಮಾತ್ರ ಎಣಿಸಲಾಗುತ್ತದೆ | ☐ |
| `admin.demoRecord` | Demo record: file name only | डेमो रिकॉर्ड: सिर्फ़ फ़ाइल का नाम | ಡೆಮೊ ದಾಖಲೆ: ಫೈಲ್ ಹೆಸರು ಮಾತ್ರ | ☐ |
| `admin.docAlt` | Uploaded document | अपलोड किया गया दस्तावेज़ | ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆ | ☐ |
| `admin.docMissing` | File {n} is missing: ask for it again | फ़ाइल {n} नहीं मिल रही: दोबारा मँगाएँ | ಫೈಲ್ {n} ಕಾಣೆಯಾಗಿದೆ: ಮತ್ತೆ ಕೇಳಿ | ☐ |
| `admin.docN` | Document {n} | दस्तावेज़ {n} | ದಾಖಲೆ {n} | ☐ |
| `admin.docPdf` | Document {n} (PDF) | दस्तावेज़ {n} (PDF) | ದಾಖಲೆ {n} (PDF) | ☐ |
| `admin.docPreview` | Document preview | दस्तावेज़ का पूर्वावलोकन | ದಾಖಲೆ ಮುನ್ನೋಟ | ☐ |
| `admin.eyebrow` | Bengaluru · admin | बेंगलुरु · एडमिन | ಬೆಂಗಳೂರು · ನಿರ್ವಾಹಕ | ☐ |
| `admin.flagCustomersHelp` | Repeated no-shows (2+ in 30 days) or currently suspended. Three no-shows in 30 days suspend reservations for 7 days automatically. | बार-बार न आना (30 दिन में 2+) या अभी निलंबित। 30 दिन में तीन बार न आने पर आरक्षण अपने आप 7 दिन के लिए रुक जाते हैं। | ಪದೇ ಪದೇ ಬರದಿರುವುದು (30 ದಿನಗಳಲ್ಲಿ 2+) ಅಥವಾ ಪ್ರಸ್ತುತ ಅಮಾನತುಗೊಂಡಿರುವುದು. 30 ದಿನಗಳಲ್ಲಿ ಮೂರು ಬಾರಿ ಬರದಿದ್ದರೆ ಕಾಯ್ದಿರಿಸುವಿಕೆ ತಾನಾಗಿ 7 ದಿನ ನಿಲ್ಲುತ್ತದೆ. | ☐ |
| `admin.flagVendorsHelp` | Average rating below 3.0 with at least 20 ratings, or repeated open reports. | कम से कम 20 रेटिंग के साथ औसत रेटिंग 3.0 से कम, या बार-बार खुली रिपोर्ट। | ಕನಿಷ್ಠ 20 ರೇಟಿಂಗ್‌ಗಳೊಂದಿಗೆ ಸರಾಸರಿ ರೇಟಿಂಗ್ 3.0 ಕ್ಕಿಂತ ಕಡಿಮೆ, ಅಥವಾ ಪದೇ ಪದೇ ತೆರೆದ ವರದಿಗಳು. | ☐ |
| `admin.flaggedTitle` | FLAGGED | चिह्नित | ಗುರುತಿಸಲಾದವು | ☐ |
| `admin.headline` | EVERY PLATE, COUNTED. | हर प्लेट, गिनी हुई। | ಪ್ರತಿ ಪ್ಲೇಟ್, ಲೆಕ್ಕದಲ್ಲಿ. | ☐ |
| `admin.kind.ngo` | ngo | NGO | NGO | ☐ |
| `admin.kind.vendor` | vendor | विक्रेता | ಮಾರಾಟಗಾರ | ☐ |
| `admin.newApps` | New applications show up here. | नए आवेदन यहाँ दिखेंगे। | ಹೊಸ ಅರ್ಜಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `admin.noCustomersFlagged` | No customers flagged. | कोई ग्राहक चिह्नित नहीं। | ಯಾವುದೇ ಗ್ರಾಹಕರನ್ನು ಗುರುತಿಸಿಲ್ಲ. | ☐ |
| `admin.noDocs` | no documents | कोई दस्तावेज़ नहीं | ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ | ☐ |
| `admin.noDocsAttached` | No documents attached. | कोई दस्तावेज़ नहीं जुड़ा। | ಯಾವುದೇ ದಾಖಲೆಗಳನ್ನು ಲಗತ್ತಿಸಿಲ್ಲ. | ☐ |
| `admin.noReports` | No reports | कोई रिपोर्ट नहीं | ಯಾವುದೇ ವರದಿಗಳಿಲ್ಲ | ☐ |
| `admin.noReportsBody` | Customer reports appear here. | ग्राहकों की रिपोर्ट यहाँ दिखती हैं। | ಗ್ರಾಹಕರ ವರದಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `admin.noShows_one` | {n} no-show in 30 days | 30 दिन में {n} बार नहीं आए | 30 ದಿನಗಳಲ್ಲಿ {n} ಬಾರಿ ಬರಲಿಲ್ಲ | ☐ |
| `admin.noShows_other` | {n} no-shows in 30 days | 30 दिन में {n} बार नहीं आए | 30 ದಿನಗಳಲ್ಲಿ {n} ಬಾರಿ ಬರಲಿಲ್ಲ | ☐ |
| `admin.noVendorsFlagged` | No vendors flagged. | कोई विक्रेता चिह्नित नहीं। | ಯಾವುದೇ ಮಾರಾಟಗಾರರನ್ನು ಗುರುತಿಸಿಲ್ಲ. | ☐ |
| `admin.noteLabel` | Note (optional, goes in the log and to the vendor/reporter) | टिप्पणी (वैकल्पिक, लॉग में और विक्रेता/रिपोर्ट करने वाले को जाएगी) | ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ, ಲಾಗ್‌ಗೆ ಮತ್ತು ಮಾರಾಟಗಾರ/ವರದಿದಾರರಿಗೆ ಹೋಗುತ್ತದೆ) | ☐ |
| `admin.queueEmpty` | Queue is empty. | कतार खाली है। | ಸರತಿ ಖಾಲಿಯಾಗಿದೆ. | ☐ |
| `admin.queueEmptyTitle` | Queue is empty | कतार खाली है | ಸರತಿ ಖಾಲಿಯಾಗಿದೆ | ☐ |
| `admin.queueNgo` | Capacity {n} meals · {docs} | क्षमता {n} भोजन · {docs} | ಸಾಮರ್ಥ್ಯ {n} ಊಟಗಳು · {docs} | ☐ |
| `admin.queueVendor` | FSSAI {fssai} · {docs} | FSSAI {fssai} · {docs} | FSSAI {fssai} · {docs} | ☐ |
| `admin.recent` | Recent activity | हाल की गतिविधि | ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ | ☐ |
| `admin.recentCustomer` | Customer pickup at {vendor} · {units} units | {vendor} पर ग्राहक पिकअप · {units} यूनिट | {vendor} ನಲ್ಲಿ ಗ್ರಾಹಕ ಪಿಕಪ್ · {units} ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.recentNgo` | {ngo} collected from {vendor} · {units} units | {ngo} ने {vendor} से लिया · {units} यूनिट | {ngo} {vendor} ನಿಂದ ಸಂಗ್ರಹಿಸಿದೆ · {units} ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.reject` | Reject | अस्वीकार करें | ತಿರಸ್ಕರಿಸಿ | ☐ |
| `admin.rejectEllipsis` | Reject… | अस्वीकार करें… | ತಿರಸ್ಕರಿಸಿ… | ☐ |
| `admin.rejectPrompt` | Rejection reason (shown to the applicant) | अस्वीकार करने का कारण (आवेदक को दिखेगा) | ತಿರಸ್ಕರಿಸಲು ಕಾರಣ (ಅರ್ಜಿದಾರರಿಗೆ ಕಾಣಿಸುತ್ತದೆ) | ☐ |
| `admin.rejectReason` | Rejection reason (required, shown to the applicant) | अस्वीकार करने का कारण (ज़रूरी, आवेदक को दिखेगा) | ತಿರಸ್ಕರಿಸಲು ಕಾರಣ (ಕಡ್ಡಾಯ, ಅರ್ಜಿದಾರರಿಗೆ ಕಾಣಿಸುತ್ತದೆ) | ☐ |
| `admin.rejected` | Rejected: {reason} | अस्वीकृत: {reason} | ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: {reason} | ☐ |
| `admin.reliability.help` | A score from 0 to 100 built from the rating (50 points), how few orders the vendor cancelled in 30 days (35) and open reports (15). Below 50, a vendor is listed after everyone else in the feed. | 0 से 100 का स्कोर: रेटिंग (50 अंक), 30 दिनों में विक्रेता ने कितने कम ऑर्डर रद्द किए (35) और खुली रिपोर्टें (15)। 50 से नीचे होने पर विक्रेता फ़ीड में सबसे बाद में दिखता है। | 0 ರಿಂದ 100 ಅಂಕ: ರೇಟಿಂಗ್ (50 ಅಂಕ), 30 ದಿನಗಳಲ್ಲಿ ಮಾರಾಟಗಾರ ಎಷ್ಟು ಕಡಿಮೆ ಆರ್ಡರ್ ರದ್ದುಗೊಳಿಸಿದ್ದಾರೆ (35) ಮತ್ತು ತೆರೆದ ವರದಿಗಳು (15). 50 ಕ್ಕಿಂತ ಕಡಿಮೆ ಇದ್ದರೆ, ಮಾರಾಟಗಾರ ಫೀಡ್‌ನಲ್ಲಿ ಎಲ್ಲರ ನಂತರ ಕಾಣಿಸುತ್ತಾರೆ. | ☐ |
| `admin.reliability.low` | Listed after others | बाकियों के बाद दिखता है | ಇತರರ ನಂತರ ಕಾಣಿಸುತ್ತದೆ | ☐ |
| `admin.reliability.parts` | Rating {rating}/50 · cancellations {cancel}/35 · reports {reports}/15 | रेटिंग {rating}/50 · रद्दीकरण {cancel}/35 · रिपोर्टें {reports}/15 | ರೇಟಿಂಗ್ {rating}/50 · ರದ್ದತಿ {cancel}/35 · ವರದಿಗಳು {reports}/15 | ☐ |
| `admin.reliability.title` | Vendor reliability | विक्रेता की भरोसेमंदी | ಮಾರಾಟಗಾರರ ವಿಶ್ವಾಸಾರ್ಹತೆ | ☐ |
| `admin.reportPhoto` | Photo attached to the report | रिपोर्ट के साथ लगी फ़ोटो | ವರದಿಯೊಂದಿಗೆ ಲಗತ್ತಿಸಿದ ಫೋಟೋ | ☐ |
| `admin.reportsHelp` | Every action is logged with who did it and when. | हर कार्रवाई दर्ज होती है कि किसने की और कब। | ಪ್ರತಿ ಕ್ರಮವನ್ನು ಯಾರು ಮಾಡಿದರು ಮತ್ತು ಯಾವಾಗ ಎಂದು ದಾಖಲಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `admin.reportsTitle` | REPORTS & DISPUTES | रिपोर्ट और विवाद | ವರದಿಗಳು ಮತ್ತು ವಿವಾದಗಳು | ☐ |
| `admin.resolved` | Resolved: {resolution} | हल किया गया: {resolution} | ಪರಿಹರಿಸಲಾಗಿದೆ: {resolution} | ☐ |
| `admin.submitted` | Submitted: | भेजा गया: | ಸಲ್ಲಿಸಿದ್ದು: | ☐ |
| `admin.suspendedUntil` | Suspended until {when} | {when} तक निलंबित | {when} ವರೆಗೆ ಅಮಾನತುಗೊಂಡಿದೆ | ☐ |
| `admin.takeAction` | Take action | कार्रवाई करें | ಕ್ರಮ ತೆಗೆದುಕೊಳ್ಳಿ | ☐ |
| `admin.target.listing` | listing | लिस्टिंग | ಲಿಸ್ಟಿಂಗ್ | ☐ |
| `admin.target.reservation` | reservation | आरक्षण | ಕಾಯ್ದಿರಿಸುವಿಕೆ | ☐ |
| `admin.target.vendor` | vendor | विक्रेता | ಮಾರಾಟಗಾರ | ☐ |
| `admin.tile.activeListings` | Active listings | चालू लिस्टिंग | ಸಕ್ರಿಯ ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `admin.tile.approvedNgos` | Approved NGOs | स्वीकृत NGO | ಅನುಮೋದಿತ NGO ಗಳು | ☐ |
| `admin.tile.approvedVendors` | Approved vendors | स्वीकृत विक्रेता | ಅನುಮೋದಿತ ಮಾರಾಟಗಾರರು | ☐ |
| `admin.tile.co2` | kg CO₂e avoided (est.) | किलो CO₂e बचाव (अनुमान) | ಕೆಜಿ CO₂e ತಪ್ಪಿಸಲಾಗಿದೆ (ಅಂದಾಜು) | ☐ |
| `admin.tile.completedCollections` | Completed NGO collections | पूरे हुए NGO कलेक्शन | ಪೂರ್ಣಗೊಂಡ NGO ಸಂಗ್ರಹಗಳು | ☐ |
| `admin.tile.completedPickups` | Completed customer pickups | पूरे हुए ग्राहक पिकअप | ಪೂರ್ಣಗೊಂಡ ಗ್ರಾಹಕ ಪಿಕಪ್‌ಗಳು | ☐ |
| `admin.tile.customerUnits` | Customer pickup units | ग्राहक पिकअप यूनिट | ಗ್ರಾಹಕ ಪಿಕಪ್ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.tile.kg` | kg food rescued (est.) | किलो खाना बचाया (अनुमान) | ಕೆಜಿ ಆಹಾರ ಉಳಿಸಲಾಗಿದೆ (ಅಂದಾಜು) | ☐ |
| `admin.tile.ngoUnits` | NGO collection units | NGO कलेक्शन यूनिट | NGO ಸಂಗ್ರಹ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.tile.wasted` | Units expired unsold | बिना बिके खत्म हुई यूनिट | ಮಾರಾಟವಾಗದೆ ಅವಧಿ ಮುಗಿದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `admin.totalNote` | Customer pickups + NGO collections that completed a verified handover. Reservations and listings are never counted. | ग्राहक पिकअप + NGO कलेक्शन जिनका सत्यापित हस्तांतरण पूरा हुआ। आरक्षण और लिस्टिंग कभी नहीं गिने जाते। | ಪರಿಶೀಲಿತ ಹಸ್ತಾಂತರ ಪೂರ್ಣಗೊಂಡ ಗ್ರಾಹಕ ಪಿಕಪ್‌ಗಳು + NGO ಸಂಗ್ರಹಗಳು. ಕಾಯ್ದಿರಿಸುವಿಕೆ ಮತ್ತು ಲಿಸ್ಟಿಂಗ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಎಣಿಸುವುದಿಲ್ಲ. | ☐ |
| `admin.totalRescued` | Total meals rescued | कुल बचाए गए भोजन | ಒಟ್ಟು ಉಳಿಸಿದ ಊಟಗಳು | ☐ |
| `admin.vendors` | Vendors | विक्रेता | ಮಾರಾಟಗಾರರು | ☐ |
| `admin.watch` | Watch | निगरानी में | ನಿಗಾದಲ್ಲಿ | ☐ |

## allergen

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `allergen.Egg` | Egg | अंडा | ಮೊಟ್ಟೆ | ☐ |
| `allergen.Fish` | Fish | मछली | ಮೀನು | ☐ |
| `allergen.Gluten` | Gluten | ग्लूटेन | ಗ್ಲುಟೆನ್ | ☐ |
| `allergen.Milk` | Milk | दूध | ಹಾಲು | ☐ |
| `allergen.Nuts` | Nuts | मेवे | ಬೀಜಗಳು | ☐ |
| `allergen.Peanuts` | Peanuts | मूँगफली | ಕಡಲೆಕಾಯಿ | ☐ |
| `allergen.Sesame` | Sesame | तिल | ಎಳ್ಳು | ☐ |
| `allergen.Shellfish` | Shellfish | शंख-सीप (शेलफ़िश) | ಚಿಪ್ಪುಮೀನು | ☐ |
| `allergen.Soy` | Soy | सोया | ಸೋಯಾ | ☐ |

## bits

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `bits.demo` | Demo | डेमो | ಡೆಮೊ | ☐ |
| `bits.off` | {pct}% off | {pct}% छूट | {pct}% ರಿಯಾಯಿತಿ | ☐ |
| `bits.photo` | Representative image | प्रतिनिधि तस्वीर | ಪ್ರಾತಿನಿಧಿಕ ಚಿತ್ರ | ☐ |
| `bits.photoAlt` | Representative image for {title} | {title} की प्रतिनिधि तस्वीर | {title} ಗಾಗಿ ಪ್ರಾತಿನಿಧಿಕ ಚಿತ್ರ | ☐ |
| `bits.photoDemo` | Demo picture | डेमो तस्वीर | ಡೆಮೊ ಚಿತ್ರ | ☐ |
| `bits.photoDemoAlt` | Demo picture of {title} | {title} की डेमो तस्वीर | {title} ಡೆಮೊ ಚಿತ್ರ | ☐ |
| `bits.photoSurprise` | Representative · contents vary | प्रतिनिधि · सामग्री अलग हो सकती है | ಪ್ರಾತಿನಿಧಿಕ · ವಿಷಯ ಬದಲಾಗಬಹುದು | ☐ |
| `bits.photoVendor` | Photo from the restaurant | रेस्तरां की अपनी फ़ोटो | ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸ್ವಂತ ಫೋಟೋ | ☐ |
| `bits.photoVendorAlt` | Photo from the restaurant of {title} | रेस्तरां की ओर से {title} की फ़ोटो | ರೆಸ್ಟೋರೆಂಟ್‌ನಿಂದ {title} ಫೋಟೋ | ☐ |

## cancel

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `cancel.ariaFree` | Cancel order (free) | ऑर्डर रद्द करें (मुफ़्त) | ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ (ಉಚಿತ) | ☐ |
| `cancel.ariaLate` | Cancel order (not refunded) | ऑर्डर रद्द करें (रिफ़ंड नहीं) | ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ (ಮರುಪಾವತಿ ಇಲ್ಲ) | ☐ |
| `cancel.button` | Cancel order | ऑर्डर रद्द करें | ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ | ☐ |
| `cancel.cancelling` | Cancelling… | रद्द हो रहा है… | ರದ್ದುಮಾಡಲಾಗುತ್ತಿದೆ… | ☐ |
| `cancel.confirmFreeNone` | Cancel this order? Nothing was charged. | यह ऑर्डर रद्द करें? कुछ भी चार्ज नहीं हुआ है। | ಈ ಆರ್ಡರ್ ರದ್ದುಮಾಡಬೇಕೇ? ಯಾವುದೇ ಶುಲ್ಕ ವಿಧಿಸಲಾಗಿಲ್ಲ. | ☐ |
| `cancel.confirmFreeRefund` | Cancel this order? ₹{amount} will be refunded (test mode). | यह ऑर्डर रद्द करें? ₹{amount} वापस किए जाएँगे (टेस्ट मोड)। | ಈ ಆರ್ಡರ್ ರದ್ದುಮಾಡಬೇಕೇ? ₹{amount} ಮರುಪಾವತಿಯಾಗುತ್ತದೆ (ಪರೀಕ್ಷಾ ಮೋಡ್). | ☐ |
| `cancel.confirmLate` | Cancel anyway? This is within {minutes} minutes of pickup, so it will NOT be refunded. | फिर भी रद्द करें? यह पिकअप के {minutes} मिनट के भीतर है, इसलिए रिफ़ंड नहीं मिलेगा। | ಹಾಗಿದ್ದರೂ ರದ್ದುಮಾಡಬೇಕೇ? ಇದು ಪಿಕಪ್‌ನ {minutes} ನಿಮಿಷಗಳ ಒಳಗಿದೆ, ಆದ್ದರಿಂದ ಮರುಪಾವತಿ ಸಿಗುವುದಿಲ್ಲ. | ☐ |
| `cancel.freeUntil` | Free cancellation until {time} | {time} तक मुफ़्त रद्दीकरण | {time} ವರೆಗೆ ಉಚಿತ ರದ್ದತಿ | ☐ |
| `cancel.late` | Free cancellation has ended. Cancelling now is not refunded. | मुफ़्त रद्दीकरण का समय खत्म हो गया है। अब रद्द करने पर रिफ़ंड नहीं मिलेगा। | ಉಚಿತ ರದ್ದತಿಯ ಸಮಯ ಮುಗಿದಿದೆ. ಈಗ ರದ್ದುಮಾಡಿದರೆ ಮರುಪಾವತಿ ಇಲ್ಲ. | ☐ |
| `cancel.policy` | Cancel for free until {minutes} minutes before pickup starts and any online payment is refunded in full. After that, cancelling is not refunded. If the vendor cancels, you always get a full refund. | पिकअप शुरू होने से {minutes} मिनट पहले तक मुफ़्त रद्द करें, और ऑनलाइन भुगतान पूरा वापस मिलेगा। उसके बाद रद्द करने पर रिफ़ंड नहीं मिलेगा। अगर विक्रेता रद्द करता है, तो आपको हमेशा पूरा रिफ़ंड मिलेगा। | ಪಿಕಪ್ ಆರಂಭವಾಗುವ {minutes} ನಿಮಿಷ ಮೊದಲವರೆಗೆ ಉಚಿತವಾಗಿ ರದ್ದುಮಾಡಬಹುದು ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿ ಪೂರ್ತಿ ಮರುಪಾವತಿಯಾಗುತ್ತದೆ. ಅದರ ನಂತರ ರದ್ದುಮಾಡಿದರೆ ಮರುಪಾವತಿ ಇಲ್ಲ. ಮಾರಾಟಗಾರರು ರದ್ದುಮಾಡಿದರೆ ನಿಮಗೆ ಯಾವಾಗಲೂ ಪೂರ್ಣ ಮರುಪಾವತಿ ಸಿಗುತ್ತದೆ. | ☐ |

## cancelr

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `cancelr.admin` | Refunded by an administrator | एडमिन द्वारा रिफ़ंड किया गया | ನಿರ್ವಾಹಕರಿಂದ ರಿಫಂಡ್ ಮಾಡಲಾಗಿದೆ | ☐ |
| `cancelr.customer` | Cancelled by customer | ग्राहक ने रद्द किया | ಗ್ರಾಹಕರು ರದ್ದು ಮಾಡಿದ್ದಾರೆ | ☐ |
| `cancelr.customerLate` | Late cancellation by customer (no refund) | ग्राहक ने देर से रद्द किया (रिफ़ंड नहीं) | ಗ್ರಾಹಕರು ತಡವಾಗಿ ರದ್ದು ಮಾಡಿದ್ದಾರೆ (ರಿಫಂಡ್ ಇಲ್ಲ) | ☐ |
| `cancelr.vendor` | Vendor cancelled listing: {reason} | विक्रेता ने लिस्टिंग रद्द की: {reason} | ಮಾರಾಟಗಾರರು ಲಿಸ್ಟಿಂಗ್ ರದ್ದು ಮಾಡಿದ್ದಾರೆ: {reason} | ☐ |

## category

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `category.Bakery` | Bakery | बेकरी | ಬೇಕರಿ | ☐ |
| `category.Desserts` | Desserts | मिठाई और डेज़र्ट | ಸಿಹಿ ತಿನಿಸುಗಳು | ☐ |
| `category.Meals` | Meals | भोजन | ಊಟ | ☐ |
| `category.Snacks` | Snacks | नाश्ता | ತಿಂಡಿ | ☐ |

## cert

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `cert.charities` | Charities served | सेवा की गई संस्थाएँ | ಸೇವೆ ಪಡೆದ ಸಂಸ್ಥೆಗಳು | ☐ |
| `cert.co2` | CO2e avoided (kg, est.) | बचाया गया CO2e (किग्रा, अनुमानित) | ತಪ್ಪಿಸಿದ CO2e (ಕೆಜಿ, ಅಂದಾಜು) | ☐ |
| `cert.disclaimer` | Estimates: one listed unit counts as one meal; only completed handovers are counted. This is a statement of impact, not a financial or tax document. | अनुमान: एक लिस्ट की गई इकाई एक भोजन मानी जाती है; केवल पूरे हुए हैंडओवर गिने जाते हैं। यह प्रभाव का विवरण है, वित्तीय या कर दस्तावेज़ नहीं। | ಅಂದಾಜುಗಳು: ಪಟ್ಟಿ ಮಾಡಿದ ಒಂದು ಘಟಕ ಒಂದು ಊಟ; ಪೂರ್ಣಗೊಂಡ ಹಸ್ತಾಂತರಗಳನ್ನು ಮಾತ್ರ ಎಣಿಸಲಾಗುತ್ತದೆ. ಇದು ಪರಿಣಾಮದ ಹೇಳಿಕೆ, ಹಣಕಾಸು ಅಥವಾ ತೆರಿಗೆ ದಾಖಲೆಯಲ್ಲ. | ☐ |
| `cert.donated` | Donated | दान किए गए | ದಾನ ಮಾಡಿದವು | ☐ |
| `cert.download` | Download PDF | PDF डाउनलोड करें | PDF ಡೌನ್‌ಲೋಡ್ | ☐ |
| `cert.generate` | Generate | बनाएँ | ರಚಿಸಿ | ☐ |
| `cert.generated` | Certificate ready. | प्रमाणपत्र तैयार है। | ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ. | ☐ |
| `cert.help` | A monthly record of the meals you rescued, with a public verification page. | आपके बचाए गए भोजन का मासिक रिकॉर्ड, सार्वजनिक सत्यापन पेज के साथ। | ನೀವು ಉಳಿಸಿದ ಊಟಗಳ ಮಾಸಿಕ ದಾಖಲೆ, ಸಾರ್ವಜನಿಕ ಪರಿಶೀಲನಾ ಪುಟದೊಂದಿಗೆ. | ☐ |
| `cert.issued` | Issued {date} · ID {id} | जारी {date} · आईडी {id} | ನೀಡಿದ ದಿನಾಂಕ {date} · ಐಡಿ {id} | ☐ |
| `cert.kg` | Food rescued (kg, est.) | बचाया गया खाना (किग्रा, अनुमानित) | ಉಳಿಸಿದ ಆಹಾರ (ಕೆಜಿ, ಅಂದಾಜು) | ☐ |
| `cert.meals` | Meals rescued | बचाए गए भोजन | ಉಳಿಸಿದ ಊಟಗಳು | ☐ |
| `cert.month` | Month | महीना | ತಿಂಗಳು | ☐ |
| `cert.monthToDate` | Month to date | महीने की अब तक की स्थिति | ತಿಂಗಳ ಇದುವರೆಗಿನ ಸ್ಥಿತಿ | ☐ |
| `cert.none` | No certificates yet. They are created on the 1st for the month before, or generate one now. | अभी कोई प्रमाणपत्र नहीं। ये हर महीने की 1 तारीख को पिछले महीने के लिए बनते हैं, या अभी बनाएँ। | ಇನ್ನೂ ಪ್ರಮಾಣಪತ್ರಗಳಿಲ್ಲ. ಇವು ಪ್ರತಿ ತಿಂಗಳ 1ರಂದು ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ರಚಿತವಾಗುತ್ತವೆ, ಅಥವಾ ಈಗಲೇ ರಚಿಸಿ. | ☐ |
| `cert.notFound` | Certificate not found | प्रमाणपत्र नहीं मिला | ಪ್ರಮಾಣಪತ್ರ ಸಿಗಲಿಲ್ಲ | ☐ |
| `cert.notFoundHelp` | Check the verification ID printed on the certificate. IDs look like SAP-XXXX-XXXX-XXXX. | प्रमाणपत्र पर छपी सत्यापन आईडी जाँचें। आईडी ऐसी दिखती है: SAP-XXXX-XXXX-XXXX। | ಪ್ರಮಾಣಪತ್ರದಲ್ಲಿ ಮುದ್ರಿತ ಪರಿಶೀಲನಾ ಐಡಿಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಐಡಿ ಹೀಗಿರುತ್ತದೆ: SAP-XXXX-XXXX-XXXX. | ☐ |
| `cert.partial` | month to date, not final | महीने की अब तक की स्थिति, अंतिम नहीं | ತಿಂಗಳ ಇದುವರೆಗಿನ ಸ್ಥಿತಿ, ಅಂತಿಮವಲ್ಲ | ☐ |
| `cert.people` | People reached | पहुँचे लोग | ತಲುಪಿದ ಜನರು | ☐ |
| `cert.revenue` | Revenue recovered | वसूली गई आय | ಮರುಪಡೆದ ಆದಾಯ | ☐ |
| `cert.sold` | Sold at a discount | छूट पर बिके | ರಿಯಾಯಿತಿಯಲ್ಲಿ ಮಾರಾಟ | ☐ |
| `cert.title` | Impact certificates | प्रभाव प्रमाणपत्र | ಪರಿಣಾಮ ಪ್ರಮಾಣಪತ್ರಗಳು | ☐ |
| `cert.valid` | Verified by SAVE A PLATE | SAVE A PLATE द्वारा सत्यापित | SAVE A PLATE ಮೂಲಕ ಪರಿಶೀಲಿಸಲಾಗಿದೆ | ☐ |
| `cert.verifyLink` | Public page | सार्वजनिक पेज | ಸಾರ್ವಜನಿಕ ಪುಟ | ☐ |

## checkout

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `checkout.creditUsed` | Referral credit used | इस्तेमाल किया गया रेफ़रल क्रेडिट | ಬಳಸಿದ ರೆಫರಲ್ ಕ್ರೆಡಿಟ್ | ☐ |
| `checkout.ended` | This checkout is {status}. The units were released back to the listing. You have not been charged; any late payment is refunded in full. | यह चेकआउट {status} है। यूनिट वापस लिस्टिंग में छोड़ दी गईं। आपसे कुछ नहीं लिया गया; देर से हुआ कोई भी भुगतान पूरा वापस किया जाएगा। | ಈ ಚೆಕ್‌ಔಟ್ {status} ಆಗಿದೆ. ಯೂನಿಟ್‌ಗಳನ್ನು ಮತ್ತೆ ಲಿಸ್ಟಿಂಗ್‌ಗೆ ಬಿಡಲಾಗಿದೆ. ನಿಮಗೆ ಯಾವುದೇ ಶುಲ್ಕ ವಿಧಿಸಿಲ್ಲ; ತಡವಾಗಿ ಆದ ಯಾವುದೇ ಪಾವತಿ ಪೂರ್ತಿ ಮರುಪಾವತಿಯಾಗುತ್ತದೆ. | ☐ |
| `checkout.failed` | Payment failed. The units were released. | भुगतान विफल रहा। यूनिट छोड़ दी गईं। | ಪಾವತಿ ವಿಫಲವಾಯಿತು. ಯೂನಿಟ್‌ಗಳನ್ನು ಬಿಡುಗಡೆ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `checkout.held` | Units held for you: | आपके लिए रोकी गई यूनिट: | ನಿಮಗಾಗಿ ಹಿಡಿದಿಟ್ಟ ಯೂನಿಟ್‌ಗಳು: | ☐ |
| `checkout.holdExpired` | hold expired — refresh | होल्ड खत्म — पेज रीफ़्रेश करें | ಹೋಲ್ಡ್ ಮುಗಿದಿದೆ — ರಿಫ್ರೆಶ್ ಮಾಡಿ | ☐ |
| `checkout.lateRefund` | Payment arrived after your hold expired. A full test-mode refund was initiated; no order was created. | आपका होल्ड खत्म होने के बाद भुगतान आया। पूरा टेस्ट-मोड रिफ़ंड शुरू कर दिया गया है; कोई ऑर्डर नहीं बना। | ನಿಮ್ಮ ಹೋಲ್ಡ್ ಮುಗಿದ ನಂತರ ಪಾವತಿ ಬಂದಿತು. ಪೂರ್ಣ ಪರೀಕ್ಷಾ-ಮೋಡ್ ಮರುಪಾವತಿ ಆರಂಭಿಸಲಾಗಿದೆ; ಯಾವುದೇ ಆರ್ಡರ್ ರಚಿಸಲಿಲ್ಲ. | ☐ |
| `checkout.leftToPay` | left to pay | भुगतान के लिए बचा | ಪಾವತಿಗೆ ಉಳಿದಿದೆ | ☐ |
| `checkout.payWith` | Pay ₹{amount} with UPI / card | UPI / कार्ड से ₹{amount} चुकाएँ | UPI / ಕಾರ್ಡ್‌ನಿಂದ ₹{amount} ಪಾವತಿಸಿ | ☐ |
| `checkout.rzpLoadFail` | Could not load Razorpay Checkout | Razorpay चेकआउट लोड नहीं हो सका | Razorpay ಚೆಕ್‌ಔಟ್ ಲೋಡ್ ಆಗಲಿಲ್ಲ | ☐ |
| `checkout.rzpNote` | Razorpay TEST MODE — no real money moves. | Razorpay टेस्ट मोड — असली पैसे नहीं कटते। | Razorpay ಪರೀಕ್ಷಾ ಮೋಡ್ — ನಿಜವಾದ ಹಣ ಹೋಗುವುದಿಲ್ಲ. | ☐ |
| `checkout.simFail` | Simulate failed payment | विफल भुगतान का नमूना | ವಿಫಲ ಪಾವತಿ ಅನುಕರಿಸಿ | ☐ |
| `checkout.simNote` | SIMULATED PAYMENT · Razorpay test keys are not configured, so this demo adapter stands in. No money moves. | नकली भुगतान · Razorpay टेस्ट कुंजियाँ सेट नहीं हैं, इसलिए यह डेमो अडैप्टर काम कर रहा है। कोई पैसा नहीं कटता। | ಅನುಕರಣೆ ಪಾವತಿ · Razorpay ಪರೀಕ್ಷಾ ಕೀಗಳನ್ನು ಹೊಂದಿಸಿಲ್ಲ, ಆದ್ದರಿಂದ ಈ ಡೆಮೊ ಅಡಾಪ್ಟರ್ ಬಳಸಲಾಗುತ್ತಿದೆ. ಯಾವುದೇ ಹಣ ಹೋಗುವುದಿಲ್ಲ. | ☐ |
| `checkout.simOk` | Simulate successful payment · ₹{amount} | सफल भुगतान का नमूना · ₹{amount} | ಯಶಸ್ವಿ ಪಾವತಿ ಅನುಕರಿಸಿ · ₹{amount} | ☐ |
| `checkout.status` | Payment status: {pay} · Hold status: {hold} | भुगतान की स्थिति: {pay} · होल्ड की स्थिति: {hold} | ಪಾವತಿ ಸ್ಥಿತಿ: {pay} · ಹೋಲ್ಡ್ ಸ್ಥಿತಿ: {hold} | ☐ |
| `checkout.title` | CHECKOUT | चेकआउट | ಚೆಕ್‌ಔಟ್ | ☐ |

## chk

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `chk.answers.ok` | All the registration questions were answered. | पंजीकरण के सभी सवालों के जवाब दिए गए। | ನೋಂದಣಿಯ ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳಿಗೂ ಉತ್ತರ ನೀಡಲಾಗಿದೆ. | ☐ |
| `chk.answers.warn` | The registration questions were not answered (older account). | पंजीकरण के सवालों के जवाब नहीं दिए गए (पुराना खाता)। | ನೋಂದಣಿಯ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರ ನೀಡಿಲ್ಲ (ಹಳೆಯ ಖಾತೆ). | ☐ |
| `chk.area.ok` | Area {area} fits the address. | इलाका {area} पते से मेल खाता है। | ಪ್ರದೇಶ {area} ವಿಳಾಸಕ್ಕೆ ಹೊಂದುತ್ತದೆ. | ☐ |
| `chk.area.warn` | The address names {named}, but the area chosen is {area}. Ask which is right. | पते में {named} लिखा है, पर चुना गया इलाका {area} है। पूछें कि सही कौन-सा है। | ವಿಳಾಸದಲ್ಲಿ {named} ಇದೆ, ಆದರೆ ಆಯ್ಕೆಮಾಡಿದ ಪ್ರದೇಶ {area}. ಯಾವುದು ಸರಿ ಎಂದು ಕೇಳಿ. | ☐ |
| `chk.areaFar.warn` | The map spot is {km} km from the middle of {area}. Check the area. | मानचित्र का स्थान {area} के बीच से {km} किमी दूर है। इलाका जाँचें। | ನಕ್ಷೆಯ ಸ್ಥಳವು {area} ಮಧ್ಯದಿಂದ {km} ಕಿಮೀ ದೂರದಲ್ಲಿದೆ. ಪ್ರದೇಶವನ್ನು ಪರಿಶೀಲಿಸಿ. | ☐ |
| `chk.capacity.ok` | Collection capacity ({cap} meals a day) fits the {served} people it serves a day. | संग्रह क्षमता (रोज़ {cap} भोजन) रोज़ सेवा किए जाने वाले {served} लोगों के अनुरूप है। | ಸಂಗ್ರಹ ಸಾಮರ್ಥ್ಯ (ದಿನಕ್ಕೆ {cap} ಊಟ) ದಿನಕ್ಕೆ ಸೇವೆ ನೀಡುವ {served} ಜನರಿಗೆ ಹೊಂದುತ್ತದೆ. | ☐ |
| `chk.capacity.warn` | It says it can collect {cap} meals a day but serves only {served} people a day. Ask how. | कहा है कि रोज़ {cap} भोजन ले सकते हैं, पर रोज़ सिर्फ़ {served} लोगों को सेवा देते हैं। पूछें कैसे। | ದಿನಕ್ಕೆ {cap} ಊಟ ಸಂಗ್ರಹಿಸಬಹುದು ಎನ್ನುತ್ತಾರೆ, ಆದರೆ ದಿನಕ್ಕೆ {served} ಜನರಿಗೆ ಮಾತ್ರ ಸೇವೆ ನೀಡುತ್ತಾರೆ. ಹೇಗೆಂದು ಕೇಳಿ. | ☐ |
| `chk.docs.bad` | No documents attached. Ask for the licence or registration certificate. | कोई दस्तावेज़ नहीं लगा। लाइसेंस या पंजीकरण प्रमाणपत्र माँगें। | ಯಾವುದೇ ದಾಖಲೆ ಲಗತ್ತಿಸಿಲ್ಲ. ಪರವಾನಗಿ ಅಥವಾ ನೋಂದಣಿ ಪ್ರಮಾಣಪತ್ರ ಕೇಳಿ. | ☐ |
| `chk.docs.ok` | {n} document(s) attached. | {n} दस्तावेज़ लगे हैं। | {n} ದಾಖಲೆ(ಗಳು) ಲಗತ್ತಿಸಲಾಗಿದೆ. | ☐ |
| `chk.docsMissing.bad` | {n} uploaded document(s) can no longer be opened. Ask the applicant to upload them again. | {n} अपलोड किए दस्तावेज़ अब नहीं खुल रहे। आवेदक से दोबारा अपलोड करने को कहें। | ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ {n} ದಾಖಲೆ(ಗಳು) ಇನ್ನು ತೆರೆಯುತ್ತಿಲ್ಲ. ಅರ್ಜಿದಾರರಿಗೆ ಮತ್ತೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ತಿಳಿಸಿ. | ☐ |
| `chk.dup.bad` | {who} already uses the same {what}. | {who} पहले से यही {what} इस्तेमाल करता है। | {who} ಈಗಾಗಲೇ ಇದೇ {what} ಬಳಸುತ್ತದೆ. | ☐ |
| `chk.dup.ok` | No other registration shares this phone, e-mail, licence number or name. | किसी और पंजीकरण में यही फ़ोन, ई-मेल, लाइसेंस नंबर या नाम नहीं है। | ಬೇರೆ ಯಾವ ನೋಂದಣಿಯೂ ಇದೇ ಫೋನ್, ಇ-ಮೇಲ್, ಪರವಾನಗಿ ಸಂಖ್ಯೆ ಅಥವಾ ಹೆಸರನ್ನು ಬಳಸುವುದಿಲ್ಲ. | ☐ |
| `chk.dup.warn` | {who} uses the same {what}. | {who} का {what} यही है। | {who} ಇದೇ {what} ಬಳಸುತ್ತದೆ. | ☐ |
| `chk.eightyG.bad` | 80G certificate {number} expired on {date}. | 80G प्रमाणपत्र {number} {date} को खत्म हो चुका है। | 80G ಪ್ರಮಾಣಪತ್ರ {number} {date} ರಂದು ಮುಗಿದಿದೆ. | ☐ |
| `chk.eightyG.ok` | 80G certificate {number} valid until {date}. | 80G प्रमाणपत्र {number} {date} तक मान्य है। | 80G ಪ್ರಮಾಣಪತ್ರ {number} {date} ವರೆಗೆ ಮಾನ್ಯವಾಗಿದೆ. | ☐ |
| `chk.eightyG.warn` | No 80G certificate: donation receipts will not be tax-eligible. | 80G प्रमाणपत्र नहीं है: दान की रसीदें कर-योग्य नहीं होंगी। | 80G ಪ್ರಮಾಣಪತ್ರ ಇಲ್ಲ: ದಾನದ ರಸೀದಿಗಳಿಗೆ ತೆರಿಗೆ ವಿನಾಯಿತಿ ಇರುವುದಿಲ್ಲ. | ☐ |
| `chk.email.ok` | E-mail {email} was verified by Google. | ई-मेल {email} Google ने सत्यापित किया। | ಇ-ಮೇಲ್ {email} ಅನ್ನು Google ಪರಿಶೀಲಿಸಿದೆ. | ☐ |
| `chk.email.warn` | E-mail {email} was typed in and is not verified. | ई-मेल {email} खुद लिखा गया है, सत्यापित नहीं है। | ಇ-ಮೇಲ್ {email} ಅನ್ನು ಟೈಪ್ ಮಾಡಲಾಗಿದೆ, ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ. | ☐ |
| `chk.emailNone.warn` | No e-mail address was given. | कोई ई-मेल पता नहीं दिया गया। | ಇ-ಮೇಲ್ ವಿಳಾಸ ನೀಡಿಲ್ಲ. | ☐ |
| `chk.fssai.bad` | FSSAI number “{number}” does not have 14 digits. | FSSAI नंबर “{number}” में 14 अंक नहीं हैं। | FSSAI ಸಂಖ್ಯೆ “{number}” ನಲ್ಲಿ 14 ಅಂಕೆಗಳಿಲ್ಲ. | ☐ |
| `chk.fssai.ok` | FSSAI number has 14 digits ({number}). | FSSAI नंबर में 14 अंक हैं ({number})। | FSSAI ಸಂಖ್ಯೆಯಲ್ಲಿ 14 ಅಂಕೆಗಳಿವೆ ({number}). | ☐ |
| `chk.help` | The app checked what it can. Read the problems and warnings first. | ऐप ने जो जाँचा जा सकता था जाँच लिया। पहले समस्याएँ और चेतावनियाँ पढ़ें। | ಆ್ಯಪ್ ಪರಿಶೀಲಿಸಬಹುದಾದುದನ್ನು ಪರಿಶೀಲಿಸಿದೆ. ಮೊದಲು ಸಮಸ್ಯೆಗಳು ಮತ್ತು ಎಚ್ಚರಿಕೆಗಳನ್ನು ಓದಿ. | ☐ |
| `chk.how.gps` | from the phone's location | फ़ोन की लोकेशन से | ಫೋನ್‌ನ ಸ್ಥಳದಿಂದ | ☐ |
| `chk.how.pin` | picked on a map | नक्शे पर चुनी गई | ನಕ್ಷೆಯಲ್ಲಿ ಆರಿಸಿದ್ದು | ☐ |
| `chk.idProof.ok` | A PAN or an NGO Darpan ID was given. | PAN या NGO दर्पण आईडी दी गई है। | PAN ಅಥವಾ NGO ದರ್ಪಣ್ ಐಡಿ ನೀಡಲಾಗಿದೆ. | ☐ |
| `chk.idProof.warn` | Neither a PAN nor an NGO Darpan ID was given. | न PAN दिया गया, न NGO दर्पण आईडी। | PAN ಅಥವಾ NGO ದರ್ಪಣ್ ಐಡಿ ಯಾವುದೂ ನೀಡಿಲ್ಲ. | ☐ |
| `chk.level.bad` | Problem | समस्या | ಸಮಸ್ಯೆ | ☐ |
| `chk.level.ok` | OK | ठीक | ಸರಿ | ☐ |
| `chk.level.warn` | Check | जाँचें | ಪರಿಶೀಲಿಸಿ | ☐ |
| `chk.licence.bad` | Food licence expired on {date}. | खाद्य लाइसेंस {date} को खत्म हो चुका है। | ಆಹಾರ ಪರವಾನಗಿ {date} ರಂದು ಮುಗಿದಿದೆ. | ☐ |
| `chk.licence.ok` | Food licence valid until {date}. | खाद्य लाइसेंस {date} तक मान्य है। | ಆಹಾರ ಪರವಾನಗಿ {date} ವರೆಗೆ ಮಾನ್ಯವಾಗಿದೆ. | ☐ |
| `chk.licence.warn` | Food licence runs out in {days} days ({date}). | खाद्य लाइसेंस {days} दिन में खत्म होगा ({date})। | ಆಹಾರ ಪರವಾನಗಿ {days} ದಿನಗಳಲ್ಲಿ ಮುಗಿಯಲಿದೆ ({date}). | ☐ |
| `chk.licenceNone.warn` | No food licence expiry date was given. | खाद्य लाइसेंस की समाप्ति तिथि नहीं दी गई। | ಆಹಾರ ಪರವಾನಗಿಯ ಮುಕ್ತಾಯ ದಿನಾಂಕ ನೀಡಿಲ್ಲ. | ☐ |
| `chk.phone.ok` | Phone number {phone} was confirmed with a real text-message code. | फ़ोन नंबर {phone} असली टेक्स्ट-संदेश कोड से पक्का किया गया। | ಫೋನ್ ಸಂಖ್ಯೆ {phone} ಅನ್ನು ನಿಜವಾದ ಪಠ್ಯ-ಸಂದೇಶ ಕೋಡ್‌ನಿಂದ ದೃಢೀಕರಿಸಲಾಗಿದೆ. | ☐ |
| `chk.phone.warn` | Phone number {phone} was not confirmed by a real text message (demo code). Call it before approving. | फ़ोन नंबर {phone} असली टेक्स्ट संदेश से पक्का नहीं हुआ (डेमो कोड)। मंज़ूरी से पहले फ़ोन करें। | ಫೋನ್ ಸಂಖ್ಯೆ {phone} ನಿಜವಾದ ಪಠ್ಯ ಸಂದೇಶದಿಂದ ದೃಢಪಟ್ಟಿಲ್ಲ (ಡೆಮೊ ಕೋಡ್). ಅನುಮೋದಿಸುವ ಮೊದಲು ಕರೆ ಮಾಡಿ. | ☐ |
| `chk.place.ok` | Spot confirmed on the map ({how}) at {lat}, {lng}: {address}. | जगह नक्शे पर पक्की की गई ({how}) {lat}, {lng}: {address}। | ಸ್ಥಳವನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ ({how}) {lat}, {lng}: {address}. | ☐ |
| `chk.place.warn` | The spot was never confirmed on a map, so Directions use the address as typed: “{address}”. Open it in Maps to check it is the right place. | जगह नक्शे पर कभी पक्की नहीं की गई, इसलिए दिशा-निर्देश लिखे हुए पते “{address}” से बनते हैं। Maps में खोलकर देखें कि सही जगह है। | ಸ್ಥಳವನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ಎಂದಿಗೂ ದೃಢೀಕರಿಸಿಲ್ಲ, ಆದ್ದರಿಂದ ದಿಕ್ಕುಗಳು ಟೈಪ್ ಮಾಡಿದ ವಿಳಾಸ “{address}” ಬಳಸುತ್ತವೆ. ಸರಿಯಾದ ಸ್ಥಳವೇ ಎಂದು Maps ನಲ್ಲಿ ತೆರೆದು ನೋಡಿ. | ☐ |
| `chk.placeOpen` | Open this place in Google Maps | इस जगह को Google Maps में खोलें | ಈ ಸ್ಥಳವನ್ನು Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ | ☐ |
| `chk.regno.ok` | Registration number {number}. | पंजीकरण संख्या {number}। | ನೋಂದಣಿ ಸಂಖ್ಯೆ {number}. | ☐ |
| `chk.regno.warn` | No registration number was given. | पंजीकरण संख्या नहीं दी गई। | ನೋಂದಣಿ ಸಂಖ್ಯೆ ನೀಡಿಲ್ಲ. | ☐ |
| `chk.title` | Automatic checks | अपने-आप जाँच | ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆ | ☐ |
| `chk.upi.ok` | Payout UPI {upi} looks valid. | भुगतान UPI {upi} सही लगता है। | ಪಾವತಿ UPI {upi} ಸರಿಯಾಗಿ ಕಾಣುತ್ತದೆ. | ☐ |
| `chk.upi.warn` | Payout UPI “{upi}” does not look like a UPI address. | भुगतान UPI “{upi}” UPI पते जैसा नहीं दिखता। | ಪಾವತಿ UPI “{upi}” UPI ವಿಳಾಸದಂತೆ ಕಾಣುವುದಿಲ್ಲ. | ☐ |
| `chk.verdict.check` | {warn} thing(s) to check before you approve. | मंज़ूरी से पहले {warn} बात(ें) जाँचें। | ಅನುಮೋದಿಸುವ ಮೊದಲು {warn} ವಿಷಯ(ಗಳನ್ನು) ಪರಿಶೀಲಿಸಿ. | ☐ |
| `chk.verdict.problems` | {bad} problem(s) found: do not approve yet. {warn} more to check. | {bad} समस्या(एँ) मिलीं: अभी मंज़ूर न करें। {warn} और जाँचें। | {bad} ಸಮಸ್ಯೆ(ಗಳು) ಸಿಕ್ಕಿವೆ: ಇನ್ನೂ ಅನುಮೋದಿಸಬೇಡಿ. ಇನ್ನೂ {warn} ಪರಿಶೀಲಿಸಿ. | ☐ |
| `chk.verdict.ready` | Everything checks out. | सब कुछ ठीक है। | ಎಲ್ಲವೂ ಸರಿಯಾಗಿದೆ. | ☐ |
| `chk.what.email` | e-mail | ई-मेल | ಇ-ಮೇಲ್ | ☐ |
| `chk.what.fssai` | FSSAI number | FSSAI नंबर | FSSAI ಸಂಖ್ಯೆ | ☐ |
| `chk.what.name` | name | नाम | ಹೆಸರು | ☐ |
| `chk.what.phone` | phone number | फ़ोन नंबर | ಫೋನ್ ಸಂಖ್ಯೆ | ☐ |
| `chk.what.regno` | registration number | पंजीकरण संख्या | ನೋಂದಣಿ ಸಂಖ್ಯೆ | ☐ |

## common

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `common.add` | Add | जोड़ें | ಸೇರಿಸಿ | ☐ |
| `common.apply` | Apply | लागू करें | ಅನ್ವಯಿಸಿ | ☐ |
| `common.back` | Back | वापस | ಹಿಂದೆ | ☐ |
| `common.cancel` | Cancel | रद्द करें | ರದ್ದುಮಾಡಿ | ☐ |
| `common.close` | Close | बंद करें | ಮುಚ್ಚಿ | ☐ |
| `common.confirm` | Confirm | पुष्टि करें | ದೃಢೀಕರಿಸಿ | ☐ |
| `common.connecting` | Connecting… | जुड़ रहा है… | ಸಂಪರ್ಕಿಸುತ್ತಿದೆ… | ☐ |
| `common.copied` | Copied | कॉपी हो गया | ನಕಲಿಸಲಾಗಿದೆ | ☐ |
| `common.copy` | Copy | कॉपी करें | ನಕಲಿಸಿ | ☐ |
| `common.download` | Download | डाउनलोड करें | ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ | ☐ |
| `common.edit` | Edit | बदलें | ಬದಲಿಸಿ | ☐ |
| `common.empty` | Nothing here yet. | यहाँ अभी कुछ नहीं है। | ಇಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. | ☐ |
| `common.ended` | Ended | समाप्त | ಮುಗಿದಿದೆ | ☐ |
| `common.error` | Something went wrong. Please try again. | कुछ गड़बड़ हो गई। कृपया फिर कोशिश करें। | ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `common.findFood` | Find food nearby | पास में खाना खोजें | ಹತ್ತಿರದ ಆಹಾರ ಹುಡುಕಿ | ☐ |
| `common.hoursMinutes` | {h} h {m} min | {h} घंटे {m} मिनट | {h} ಗಂ {m} ನಿಮಿ | ☐ |
| `common.left` | left | बाकी | ಉಳಿದಿದೆ | ☐ |
| `common.loading` | Loading… | लोड हो रहा है… | ಲೋಡ್ ಆಗುತ್ತಿದೆ… | ☐ |
| `common.no` | No | नहीं | ಇಲ್ಲ | ☐ |
| `common.off` | Off | बंद | ಆಫ್ | ☐ |
| `common.on` | On | चालू | ಆನ್ | ☐ |
| `common.optional` | optional | वैकल्पिक | ಐಚ್ಛಿಕ | ☐ |
| `common.remove` | Remove | हटाएँ | ತೆಗೆದುಹಾಕಿ | ☐ |
| `common.retry` | Try again | फिर कोशिश करें | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ | ☐ |
| `common.save` | Save | सहेजें | ಉಳಿಸಿ | ☐ |
| `common.saved` | Saved. | सहेज लिया गया। | ಉಳಿಸಲಾಗಿದೆ. | ☐ |
| `common.saving` | Saving… | सहेजा जा रहा है… | ಉಳಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `common.search` | Search | खोजें | ಹುಡುಕಿ | ☐ |
| `common.sending` | Sending… | भेजा जा रहा है… | ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `common.soldOut` | Sold out | खत्म | ಮುಗಿದಿದೆ | ☐ |
| `common.total` | Total | कुल | ಒಟ್ಟು | ☐ |
| `common.view` | View | देखें | ವೀಕ್ಷಿಸಿ | ☐ |
| `common.working` | Working… | हो रहा है… | ಆಗುತ್ತಿದೆ… | ☐ |
| `common.yes` | Yes | हाँ | ಹೌದು | ☐ |

## credit

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `credit.balance` | Credit balance | क्रेडिट बैलेंस | ಕ್ರೆಡಿಟ್ ಬ್ಯಾಲೆನ್ಸ್ | ☐ |
| `credit.expires` | {amount} expires {date} | {amount} की अवधि {date} को समाप्त | {amount} {date} ರಂದು ಮುಗಿಯುತ್ತದೆ | ☐ |
| `credit.line` | Referral credit | रेफ़रल क्रेडिट | ರೆಫರಲ್ ಕ್ರೆಡಿಟ್ | ☐ |
| `credit.noCredit` | No credit yet | अभी कोई क्रेडिट नहीं | ಇನ್ನೂ ಕ್ರೆಡಿಟ್ ಇಲ್ಲ | ☐ |
| `credit.notCash` | Credit is not cash: it can't be withdrawn, and it pays up to {pct}% of an order. | क्रेडिट नकद नहीं है: इसे निकाला नहीं जा सकता, और इससे ऑर्डर का अधिकतम {pct}% चुकाया जा सकता है। | ಕ್ರೆಡಿಟ್ ನಗದು ಅಲ್ಲ: ಅದನ್ನು ಹಿಂಪಡೆಯಲಾಗದು, ಮತ್ತು ಅದು ಆರ್ಡರ್‌ನ ಗರಿಷ್ಠ {pct}% ಪಾವತಿಸುತ್ತದೆ. | ☐ |
| `credit.title` | Credit and referrals | क्रेडिट और रेफ़रल | ಕ್ರೆಡಿಟ್ ಮತ್ತು ರೆಫರಲ್‌ಗಳು | ☐ |
| `credit.toPay` | To pay | चुकाने के लिए | ಪಾವತಿಸಬೇಕಾದದ್ದು | ☐ |
| `credit.use` | Use {amount} credit | {amount} क्रेडिट इस्तेमाल करें | {amount} ಕ್ರೆಡಿಟ್ ಬಳಸಿ | ☐ |
| `credit.useHelp` | Balance {balance}. Credit can pay up to {pct}% of an order. | बैलेंस {balance}। क्रेडिट से ऑर्डर का अधिकतम {pct}% चुकाया जा सकता है। | ಬ್ಯಾಲೆನ್ಸ್ {balance}. ಕ್ರೆಡಿಟ್‌ನಿಂದ ಆರ್ಡರ್‌ನ ಗರಿಷ್ಠ {pct}% ಪಾವತಿಸಬಹುದು. | ☐ |

## cx

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `cx.activeFilters` | {n} filters on | {n} फ़िल्टर चालू | {n} ಫಿಲ್ಟರ್‌ಗಳು ಆನ್ | ☐ |
| `cx.al.anything` | Anything | कुछ भी | ಏನಾದರೂ | ☐ |
| `cx.al.bad` | This search cannot be saved as an alert. Make it shorter. | यह खोज अलर्ट के रूप में सेव नहीं हो सकती। इसे छोटा करें। | ಈ ಹುಡುಕಾಟವನ್ನು ಅಲರ್ಟ್ ಆಗಿ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ. ಚಿಕ್ಕದಾಗಿಸಿ. | ☐ |
| `cx.al.chip` | Alerts on now: {n} | अलर्ट अभी चालू: {n} | ಅಲರ್ಟ್‌ಗಳು ಈಗ ಲಭ್ಯ: {n} | ☐ |
| `cx.al.create` | Save wish | इच्छा सेव करें | ಆಸೆ ಉಳಿಸಿ | ☐ |
| `cx.al.created` | Saved on this phone. | इस फ़ोन पर सेव हो गया। | ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. | ☐ |
| `cx.al.ended` | This listing has ended | यह लिस्टिंग खत्म हो गई | ಈ ಪಟ್ಟಿ ಮುಗಿದಿದೆ | ☐ |
| `cx.al.follows` | Places you follow | जिन जगहों को आप फ़ॉलो करते हैं | ನೀವು ಅನುಸರಿಸುವ ಸ್ಥಳಗಳು | ☐ |
| `cx.al.followsNone` | None of the places you follow have food on right now. | आप जिन जगहों को फ़ॉलो करते हैं उनमें अभी खाना उपलब्ध नहीं है। | ನೀವು ಅನುಸರಿಸುವ ಸ್ಥಳಗಳಲ್ಲಿ ಈಗ ಆಹಾರ ಇಲ್ಲ. | ☐ |
| `cx.al.full` | You have 12 wishes already. Remove one first. | आपकी 12 इच्छाएँ हो चुकी हैं। पहले एक हटाएँ। | ನಿಮ್ಮ ಬಳಿ ಈಗಾಗಲೇ 12 ಆಸೆಗಳಿವೆ. ಮೊದಲು ಒಂದನ್ನು ತೆಗೆಯಿರಿ. | ☐ |
| `cx.al.maxPrice` | Under ₹ | ₹ से कम | ₹ ಕ್ಕಿಂತ ಕಡಿಮೆ | ☐ |
| `cx.al.needOne` | Say what you want, or a top price. | बताएँ आपको क्या चाहिए, या अधिकतम दाम। | ನಿಮಗೆ ಏನು ಬೇಕು ಅಥವಾ ಗರಿಷ್ಠ ಬೆಲೆ ಹೇಳಿ. | ☐ |
| `cx.al.new` | New wish | नई इच्छा | ಹೊಸ ಆಸೆ | ☐ |
| `cx.al.none` | No wishes yet. Add one below, or tap “Alert me” on a search. | अभी कोई इच्छा नहीं। नीचे जोड़ें, या किसी खोज पर “मुझे बताएँ” दबाएँ। | ಇನ್ನೂ ಆಸೆಗಳಿಲ್ಲ. ಕೆಳಗೆ ಸೇರಿಸಿ, ಅಥವಾ ಹುಡುಕಾಟದಲ್ಲಿ “ನನಗೆ ತಿಳಿಸಿ” ಒತ್ತಿ. | ☐ |
| `cx.al.note` | Your wishes are kept on this phone and checked each time you open the app. There are no push messages yet. | आपकी इच्छाएँ इसी फ़ोन पर रहती हैं और ऐप खोलने पर हर बार जाँची जाती हैं। अभी पुश संदेश नहीं हैं। | ನಿಮ್ಮ ಆಸೆಗಳು ಈ ಫೋನ್‌ನಲ್ಲಿ ಇರುತ್ತವೆ ಮತ್ತು ಆ್ಯಪ್ ತೆರೆದಾಗಲೆಲ್ಲ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ. ಇನ್ನೂ ಪುಶ್ ಸಂದೇಶಗಳಿಲ್ಲ. | ☐ |
| `cx.al.nothingYet` | Nothing yet | अभी कुछ नहीं | ಇನ್ನೂ ಏನೂ ಇಲ್ಲ | ☐ |
| `cx.al.nowOn` | {n} on now | {n} अभी उपलब्ध | {n} ಈಗ ಲಭ್ಯ | ☐ |
| `cx.al.priceHit` | Now {now}: it is at your price | अभी {now}: यह आपके दाम पर है | ಈಗ {now}: ನಿಮ್ಮ ಬೆಲೆಗೆ ಬಂದಿದೆ | ☐ |
| `cx.al.priceLabel` | {title} at {price} or less | {title} {price} या कम में | {title} {price} ಅಥವಾ ಕಡಿಮೆ | ☐ |
| `cx.al.priceWait` | Now {now}. Still waiting. | अभी {now}। अभी इंतज़ार है। | ಈಗ {now}. ಇನ್ನೂ ಕಾಯುತ್ತಿದೆ. | ☐ |
| `cx.al.remove` | Remove alert: {name} | अलर्ट हटाएँ: {name} | ಅಲರ್ಟ್ ತೆಗೆಯಿರಿ: {name} | ☐ |
| `cx.al.same` | You already have this wish. | यह इच्छा आपके पास पहले से है। | ಈ ಆಸೆ ಈಗಾಗಲೇ ಇದೆ. | ☐ |
| `cx.al.saveSearch` | Alert me about this | इसके बारे में मुझे बताएँ | ಇದರ ಬಗ್ಗೆ ನನಗೆ ತಿಳಿಸಿ | ☐ |
| `cx.al.see` | See my alerts | मेरे अलर्ट देखें | ನನ್ನ ಅಲರ್ಟ್‌ಗಳನ್ನು ನೋಡಿ | ☐ |
| `cx.al.seeAll` | See all {n} | सभी {n} देखें | ಎಲ್ಲಾ {n} ನೋಡಿ | ☐ |
| `cx.al.thisSearch` | This search | यह खोज | ಈ ಹುಡುಕಾಟ | ☐ |
| `cx.al.title` | Alerts | अलर्ट | ಅಲರ್ಟ್‌ಗಳು | ☐ |
| `cx.al.under` | under {price} | {price} से कम | {price} ಕ್ಕಿಂತ ಕಡಿಮೆ | ☐ |
| `cx.al.vegOnly` | Veg only | सिर्फ़ शाकाहारी | ಸಸ್ಯಾಹಾರ ಮಾತ್ರ | ☐ |
| `cx.al.what` | What are you waiting for? | आप किसका इंतज़ार कर रहे हैं? | ನೀವು ಯಾವುದಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದ್ದೀರಿ? | ☐ |
| `cx.al.wishes` | Your wishes | आपकी इच्छाएँ | ನಿಮ್ಮ ಆಸೆಗಳು | ☐ |
| `cx.al.within` | Within | दूरी | ಒಳಗೆ | ☐ |
| `cx.allergen.Egg` | Egg | अंडा | ಮೊಟ್ಟೆ | ☐ |
| `cx.allergen.Fish` | Fish | मछली | ಮೀನು | ☐ |
| `cx.allergen.Gluten` | Gluten | ग्लूटेन | ಗ್ಲುಟೆನ್ | ☐ |
| `cx.allergen.Milk` | Milk | दूध | ಹಾಲು | ☐ |
| `cx.allergen.Nuts` | Nuts | मेवे | ಬೀಜಗಳು | ☐ |
| `cx.allergen.Peanuts` | Peanuts | मूँगफली | ಕಡಲೆಕಾಯಿ | ☐ |
| `cx.allergen.Sesame` | Sesame | तिल | ಎಳ್ಳು | ☐ |
| `cx.allergen.Shellfish` | Shellfish | शंख-मछली | ಚಿಪ್ಪುಮೀನು | ☐ |
| `cx.allergen.Soy` | Soy | सोया | ಸೋಯಾ | ☐ |
| `cx.alsoIn` | Also in {areas} | {areas} में भी | {areas} ನಲ್ಲಿಯೂ | ☐ |
| `cx.any` | Any | कोई भी | ಯಾವುದೇ | ☐ |
| `cx.clearAll` | Clear all | सब हटाएँ | ಎಲ್ಲವನ್ನೂ ತೆಗೆಯಿರಿ | ☐ |
| `cx.clearRecent` | Clear recent searches | हाल की खोजें हटाएँ | ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳನ್ನು ತೆಗೆಯಿರಿ | ☐ |
| `cx.clearSearch` | Clear search | खोज हटाएँ | ಹುಡುಕಾಟ ತೆಗೆಯಿರಿ | ☐ |
| `cx.close` | Close | बंद करें | ಮುಚ್ಚಿ | ☐ |
| `cx.closesAt` | Until {when} | {when} तक | {when} ವರೆಗೆ | ☐ |
| `cx.closesIn` | Closes in {n} min | {n} मिनट में बंद | {n} ನಿಮಿಷದಲ್ಲಿ ಮುಚ್ಚುತ್ತದೆ | ☐ |
| `cx.closingN` | {n} closing soon | {n} जल्द बंद हो रहे | {n} ಶೀಘ್ರದಲ್ಲೇ ಮುಚ್ಚುತ್ತಿವೆ | ☐ |
| `cx.closingSoon` | Closing soon | जल्द बंद | ಶೀಘ್ರದಲ್ಲೇ ಮುಚ್ಚುತ್ತದೆ | ☐ |
| `cx.cuisine.american` | Burgers and sandwiches | बर्गर और सैंडविच | ಬರ್ಗರ್ ಮತ್ತು ಸ್ಯಾಂಡ್‌ವಿಚ್ | ☐ |
| `cx.cuisine.bakery` | Bakery | बेकरी | ಬೇಕರಿ | ☐ |
| `cx.cuisine.beverages` | Coffee and tea | कॉफ़ी और चाय | ಕಾಫಿ ಮತ್ತು ಚಹಾ | ☐ |
| `cx.cuisine.chinese` | Chinese | चाइनीज़ | ಚೈನೀಸ್ | ☐ |
| `cx.cuisine.desserts` | Desserts | मिठाई और डेज़र्ट | ಸಿಹಿತಿಂಡಿಗಳು | ☐ |
| `cx.cuisine.healthy` | Healthy | सेहतमंद | ಆರೋಗ್ಯಕರ | ☐ |
| `cx.cuisine.italian` | Italian | इतालवी | ಇಟಾಲಿಯನ್ | ☐ |
| `cx.cuisine.north_indian` | North Indian | उत्तर भारतीय | ಉತ್ತರ ಭಾರತೀಯ | ☐ |
| `cx.cuisine.seafood` | Seafood | समुद्री खाना | ಸಮುದ್ರಾಹಾರ | ☐ |
| `cx.cuisine.snacks` | Snacks | नाश्ता | ತಿಂಡಿಗಳು | ☐ |
| `cx.cuisine.south_indian` | South Indian | दक्षिण भारतीय | ದಕ್ಷಿಣ ಭಾರತೀಯ | ☐ |
| `cx.decide` | Decide for me | मेरे लिए चुनें | ನನಗಾಗಿ ಆರಿಸಿ | ☐ |
| `cx.decide.another` | Show me another | दूसरा दिखाएँ | ಇನ್ನೊಂದನ್ನು ತೋರಿಸಿ | ☐ |
| `cx.decide.go` | Reserve this | इसे रिज़र्व करें | ಇದನ್ನು ಕಾಯ್ದಿರಿಸಿ | ☐ |
| `cx.decide.none` | There is nothing left to suggest with these choices. | इन विकल्पों के साथ सुझाने के लिए अब कुछ नहीं बचा। | ಈ ಆಯ್ಕೆಗಳೊಂದಿಗೆ ಸೂಚಿಸಲು ಇನ್ನೇನೂ ಉಳಿದಿಲ್ಲ. | ☐ |
| `cx.decide.title` | Try this one | इसे आज़माएँ | ಇದನ್ನು ಪ್ರಯತ್ನಿಸಿ | ☐ |
| `cx.decide.why` | Why this one | यही क्यों | ಇದೇ ಏಕೆ | ☐ |
| `cx.diet.egg` | Egg | अंडा | ಮೊಟ್ಟೆ | ☐ |
| `cx.diet.nonveg` | Non-veg | मांसाहारी | ಮಾಂಸಾಹಾರಿ | ☐ |
| `cx.diet.veg` | Veg | शाकाहारी | ಸಸ್ಯಾಹಾರಿ | ☐ |
| `cx.diet.vegan` | Vegan | वीगन | ವೀಗನ್ | ☐ |
| `cx.dish.biryani` | Biryani | बिरयानी | ಬಿರಿಯಾನಿ | ☐ |
| `cx.dish.bread` | Bread | ब्रेड | ಬ್ರೆಡ್ | ☐ |
| `cx.dish.brownie` | Brownie | ब्राउनी | ಬ್ರೌನಿ | ☐ |
| `cx.dish.burger` | Burger | बर्गर | ಬರ್ಗರ್ | ☐ |
| `cx.dish.cake` | Cake and pastry | केक और पेस्ट्री | ಕೇಕ್ ಮತ್ತು ಪೇಸ್ಟ್ರಿ | ☐ |
| `cx.dish.chicken` | Chicken | चिकन | ಚಿಕನ್ | ☐ |
| `cx.dish.coffee` | Coffee | कॉफ़ी | ಕಾಫಿ | ☐ |
| `cx.dish.croissant` | Croissant | क्रोइसैन | ಕ್ರೊಸೆಂಟ್ | ☐ |
| `cx.dish.curry` | Curry | करी | ಕರಿ | ☐ |
| `cx.dish.dosa` | Dosa | डोसा | ದೋಸೆ | ☐ |
| `cx.dish.egg` | Egg | अंडा | ಮೊಟ್ಟೆ | ☐ |
| `cx.dish.fish` | Fish | मछली | ಮೀನು | ☐ |
| `cx.dish.icecream` | Ice cream | आइसक्रीम | ಐಸ್ ಕ್ರೀಮ್ | ☐ |
| `cx.dish.idli` | Idli | इडली | ಇಡ್ಲಿ | ☐ |
| `cx.dish.noodles` | Noodles | नूडल्स | ನೂಡಲ್ಸ್ | ☐ |
| `cx.dish.paneer` | Paneer | पनीर | ಪನೀರ್ | ☐ |
| `cx.dish.pasta` | Pasta | पास्ता | ಪಾಸ್ತಾ | ☐ |
| `cx.dish.pizza` | Pizza | पिज़्ज़ा | ಪಿಜ್ಜಾ | ☐ |
| `cx.dish.rice` | Rice | चावल | ಅನ್ನ | ☐ |
| `cx.dish.roti` | Roti and naan | रोटी और नान | ರೊಟ್ಟಿ ಮತ್ತು ನಾನ್ | ☐ |
| `cx.dish.salad` | Salad and bowls | सलाद और बाउल | ಸಲಾಡ್ ಮತ್ತು ಬೌಲ್ | ☐ |
| `cx.dish.sandwich` | Sandwich | सैंडविच | ಸ್ಯಾಂಡ್‌ವಿಚ್ | ☐ |
| `cx.dish.snack` | Snacks | नाश्ता | ತಿಂಡಿ | ☐ |
| `cx.dish.sweet` | Sweets | मिठाई | ಸಿಹಿ | ☐ |
| `cx.dish.tea` | Tea | चाय | ಚಹಾ | ☐ |
| `cx.dish.thali` | Thali and meals | थाली और भोजन | ಥಾಲಿ ಮತ್ತು ಊಟ | ☐ |
| `cx.dish.vada` | Vada | वड़ा | ವಡೆ | ☐ |
| `cx.dishesOf` | Dishes from {name} | {name} के व्यंजन | {name} ನ ಖಾದ್ಯಗಳು | ☐ |
| `cx.done` | Done | हो गया | ಆಯಿತು | ☐ |
| `cx.dropsTo` | {price} at {when} | {when} पर {price} | {when} ಕ್ಕೆ {price} | ☐ |
| `cx.empty.filtered` | No dish fits these choices right now. Loosen a filter or try another word. | अभी कोई व्यंजन इन विकल्पों में फ़िट नहीं होता। कोई फ़िल्टर ढीला करें या दूसरा शब्द आज़माएँ। | ಈಗ ಯಾವ ಖಾದ್ಯವೂ ಈ ಆಯ್ಕೆಗಳಿಗೆ ಹೊಂದುವುದಿಲ್ಲ. ಒಂದು ಫಿಲ್ಟರ್ ಸಡಿಲಿಸಿ ಅಥವಾ ಬೇರೆ ಪದ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `cx.empty.none` | Restaurants list food as the day goes on. Check back soon. | रेस्तरां दिन भर खाना लिस्ट करते हैं। जल्द फिर देखें। | ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ದಿನವಿಡೀ ಆಹಾರ ಪಟ್ಟಿ ಮಾಡುತ್ತವೆ. ಶೀಘ್ರದಲ್ಲೇ ಮತ್ತೆ ನೋಡಿ. | ☐ |
| `cx.empty.title` | Nothing here yet | यहाँ अभी कुछ नहीं | ಇಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ | ☐ |
| `cx.empty.try` | Try searching for | इन्हें खोजकर देखें | ಇವನ್ನು ಹುಡುಕಿ ನೋಡಿ | ☐ |
| `cx.err.body` | Check your connection and try again. Nothing was lost. | अपना कनेक्शन जाँचें और फिर कोशिश करें। कुछ भी नहीं खोया। | ನಿಮ್ಮ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ಏನೂ ಕಳೆದುಹೋಗಿಲ್ಲ. | ☐ |
| `cx.err.title` | This page did not load | यह पेज लोड नहीं हुआ | ಈ ಪುಟ ಲೋಡ್ ಆಗಲಿಲ್ಲ | ☐ |
| `cx.f.after` | Still open after | इसके बाद भी खुला | ನಂತರವೂ ತೆರೆದಿರುತ್ತದೆ | ☐ |
| `cx.f.area` | Area | इलाका | ಪ್ರದೇಶ | ☐ |
| `cx.f.avoid` | Avoid allergens | एलर्जी वाले तत्व हटाएँ | ಅಲರ್ಜಿ ಪದಾರ್ಥಗಳನ್ನು ಬಿಡಿ | ☐ |
| `cx.f.avoidHint` | Hides dishes that list any you pick. Always check with the restaurant too. | आप जो चुनें वह लिस्ट करने वाले व्यंजन छिपा देता है। रेस्तरां से भी पूछ लें। | ನೀವು ಆರಿಸಿದ್ದನ್ನು ಪಟ್ಟಿ ಮಾಡಿದ ಖಾದ್ಯಗಳನ್ನು ಮರೆಮಾಡುತ್ತದೆ. ರೆಸ್ಟೋರೆಂಟ್‌ನೊಂದಿಗೂ ಪರಿಶೀಲಿಸಿ. | ☐ |
| `cx.f.bags` | Surprise bags | सरप्राइज़ बैग | ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್‌ಗಳು | ☐ |
| `cx.f.by` | Starts by | इस समय तक शुरू | ಈ ಸಮಯದೊಳಗೆ ಶುರು | ☐ |
| `cx.f.category` | Kind of food | खाने की किस्म | ಆಹಾರದ ಬಗೆ | ☐ |
| `cx.f.cuisine` | Cuisine | खाने का प्रकार | ಅಡುಗೆ ವಿಧ | ☐ |
| `cx.f.diet` | Diet | खान-पान | ಆಹಾರ ಪದ್ಧತಿ | ☐ |
| `cx.f.dietHint` | Egg and vegan are worked out from what the restaurant listed. | अंडा और वीगन रेस्तरां की दी जानकारी से तय होते हैं। | ಮೊಟ್ಟೆ ಮತ್ತು ವೀಗನ್ ಅನ್ನು ರೆಸ್ಟೋರೆಂಟ್ ನೀಡಿದ ಮಾಹಿತಿಯಿಂದ ನಿರ್ಧರಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `cx.f.discount` | Discount | छूट | ರಿಯಾಯಿತಿ | ☐ |
| `cx.f.distance` | Distance | दूरी | ದೂರ | ☐ |
| `cx.f.from` | From ₹ | से ₹ | ಇಂದ ₹ | ☐ |
| `cx.f.pickup` | Pickup time | पिकअप का समय | ಪಿಕಪ್ ಸಮಯ | ☐ |
| `cx.f.pickupHint` | Open now, closing soon, or a window that suits you | अभी खुला, जल्द बंद, या आपके अनुकूल समय | ಈಗ ತೆರೆದಿದೆ, ಶೀಘ್ರ ಮುಚ್ಚುತ್ತದೆ, ಅಥವಾ ನಿಮಗೆ ಹೊಂದುವ ಸಮಯ | ☐ |
| `cx.f.price` | Price | कीमत | ಬೆಲೆ | ☐ |
| `cx.f.priceHint` | Prices go up to {max} today | आज कीमतें {max} तक हैं | ಇಂದು ಬೆಲೆಗಳು {max} ವರೆಗೆ ಇವೆ | ☐ |
| `cx.f.rating` | Rating | रेटिंग | ರೇಟಿಂಗ್ | ☐ |
| `cx.f.sort` | Sort by | इसके अनुसार क्रम | ಇದರ ಪ್ರಕಾರ ವಿಂಗಡಿಸಿ | ☐ |
| `cx.f.to` | To ₹ | तक ₹ | ವರೆಗೆ ₹ | ☐ |
| `cx.f.within` | Within {n} km | {n} किमी के भीतर | {n} ಕಿಮೀ ಒಳಗೆ | ☐ |
| `cx.feat.sub` | Walk into a kitchen, or open the menu. | किसी किचन में चलकर जाइए, या मेन्यू खोलिए। | ಅಡುಗೆಮನೆಯೊಳಗೆ ನಡೆದು ಹೋಗಿ, ಅಥವಾ ಮೆನು ತೆರೆಯಿರಿ. | ☐ |
| `cx.feat.title` | Our restaurants | हमारे रेस्टोरेंट | ನಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `cx.filters` | Filters | फ़िल्टर | ಫಿಲ್ಟರ್‌ಗಳು | ☐ |
| `cx.finding` | {dishes} from {places} within {km} km | {km} किमी के भीतर {places} से {dishes} | {km} ಕಿಮೀ ಒಳಗೆ {places} ರಿಂದ {dishes} | ☐ |
| `cx.finding0` | Nothing to rescue with these choices | इन विकल्पों के साथ बचाने के लिए कुछ नहीं | ಈ ಆಯ್ಕೆಗಳೊಂದಿಗೆ ಉಳಿಸಲು ಏನೂ ಇಲ್ಲ | ☐ |
| `cx.fuzzy` | Showing results for similar words | मिलते-जुलते शब्दों के नतीजे दिखा रहे हैं | ಹೋಲುವ ಪದಗಳ ಫಲಿತಾಂಶಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ | ☐ |
| `cx.km` | {n} km | {n} किमी | {n} ಕಿಮೀ | ☐ |
| `cx.kmShort` | {n} km | {n} किमी | {n} ಕಿಮೀ | ☐ |
| `cx.left` | {n} left | {n} बचे | {n} ಉಳಿದಿವೆ | ☐ |
| `cx.loading` | Loading dishes | व्यंजन लोड हो रहे हैं | ಖಾದ್ಯಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ | ☐ |
| `cx.loadingPage` | Opening… | खुल रहा है… | ತೆರೆಯುತ್ತಿದೆ… | ☐ |
| `cx.locating` | Finding you… | आपको ढूँढ रहे हैं… | ನಿಮ್ಮನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ… | ☐ |
| `cx.mood.hot` | Hot now | अभी गरम | ಈಗ ಬಿಸಿ | ☐ |
| `cx.mood.sweet` | Sweet | मीठा | ಸಿಹಿ | ☐ |
| `cx.mood.under150` | Under ₹150 | ₹150 से कम | ₹150 ಕ್ಕಿಂತ ಕಡಿಮೆ | ☐ |
| `cx.mood.veg` | Veg | शाकाहारी | ಸಸ್ಯಾಹಾರಿ | ☐ |
| `cx.mood.walk` | Walking distance | पैदल दूरी | ನಡೆಯುವ ದೂರ | ☐ |
| `cx.moods` | Quick choices | जल्दी के विकल्प | ತ್ವರಿತ ಆಯ್ಕೆಗಳು | ☐ |
| `cx.myLocation` | My location | मेरा स्थान | ನನ್ನ ಸ್ಥಳ | ☐ |
| `cx.nDishes` | {n} dishes | {n} व्यंजन | {n} ಖಾದ್ಯಗಳು | ☐ |
| `cx.nDishes1` | 1 dish | 1 व्यंजन | 1 ಖಾದ್ಯ | ☐ |
| `cx.nPlaces` | {n} restaurants | {n} रेस्तरां | {n} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `cx.nPlaces1` | 1 restaurant | 1 रेस्तरां | 1 ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `cx.nSuggestions` | {n} suggestions | {n} सुझाव | {n} ಸಲಹೆಗಳು | ☐ |
| `cx.noPhotoAlt` | {title} from {restaurant} (no photo yet) | {restaurant} से {title} (अभी फ़ोटो नहीं) | {restaurant} ನಿಂದ {title} (ಇನ್ನೂ ಫೋಟೋ ಇಲ್ಲ) | ☐ |
| `cx.noShow.donate` | This one wasn't collected in time. It happens. The restaurant passes leftover food to a charity partner, so it should still reach someone who needs it. | यह समय पर नहीं लिया जा सका। ऐसा हो जाता है। रेस्टोरेंट बचा हुआ खाना किसी चैरिटी साझेदार को देता है, इसलिए यह किसी ज़रूरतमंद तक पहुँच सकता है। | ಇದನ್ನು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಲಾಗಲಿಲ್ಲ. ಹೀಗೆ ಆಗುತ್ತದೆ. ರೆಸ್ಟೋರೆಂಟ್ ಉಳಿದ ಆಹಾರವನ್ನು ದಾನ ಪಾಲುದಾರರಿಗೆ ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಇದು ಅಗತ್ಯವಿರುವವರನ್ನು ತಲುಪಬಹುದು. | ☐ |
| `cx.noShow.plain` | This one wasn't collected in time. It happens. Next time, tap “Remind me” on your pass for a calendar nudge. | यह समय पर नहीं लिया जा सका। ऐसा हो जाता है। अगली बार अपने पास पर “मुझे याद दिलाएँ” दबाएँ, कैलेंडर आपको याद दिलाएगा। | ಇದನ್ನು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಲಾಗಲಿಲ್ಲ. ಹೀಗೆ ಆಗುತ್ತದೆ. ಮುಂದಿನ ಬಾರಿ ನಿಮ್ಮ ಪಾಸ್‌ನಲ್ಲಿ “ನನಗೆ ನೆನಪಿಸಿ” ಒತ್ತಿ, ಕ್ಯಾಲೆಂಡರ್ ನೆನಪಿಸುತ್ತದೆ. | ☐ |
| `cx.off30` | 30% or more | 30% या ज़्यादा | 30% ಅಥವಾ ಹೆಚ್ಚು | ☐ |
| `cx.off50` | 50% or more | 50% या ज़्यादा | 50% ಅಥವಾ ಹೆಚ್ಚು | ☐ |
| `cx.off60` | 60% or more | 60% या ज़्यादा | 60% ಅಥವಾ ಹೆಚ್ಚು | ☐ |
| `cx.openNow` | Open now | अभी खुला | ಈಗ ತೆರೆದಿದೆ | ☐ |
| `cx.opensAt` | From {when} | {when} से | {when} ರಿಂದ | ☐ |
| `cx.opensIn` | Opens in {n} min | {n} मिनट में खुलेगा | {n} ನಿಮಿಷದಲ್ಲಿ ತೆರೆಯುತ್ತದೆ | ☐ |
| `cx.pa.bad` | Pick a price below {price}. | {price} से कम दाम चुनें। | {price} ಕ್ಕಿಂತ ಕಡಿಮೆ ಬೆಲೆ ಆರಿಸಿ. | ☐ |
| `cx.pa.label` | Tell me when it is this price or less (now {price}) | इस दाम या कम होने पर बताएँ (अभी {price}) | ಈ ಬೆಲೆ ಅಥವಾ ಕಡಿಮೆ ಆದಾಗ ತಿಳಿಸಿ (ಈಗ {price}) | ☐ |
| `cx.pa.note` | Prices are set by the restaurant and step down on a schedule. This is for today's listing only. | दाम रेस्टोरेंट तय करता है और तय समय पर घटते हैं। यह सिर्फ़ आज की लिस्टिंग के लिए है। | ಬೆಲೆಯನ್ನು ರೆಸ್ಟೋರೆಂಟ್ ನಿಗದಿಪಡಿಸುತ್ತದೆ ಮತ್ತು ನಿಗದಿತ ಸಮಯಕ್ಕೆ ಇಳಿಯುತ್ತದೆ. ಇದು ಇಂದಿನ ಪಟ್ಟಿಗೆ ಮಾತ್ರ. | ☐ |
| `cx.pa.open` | Tell me when the price drops | दाम गिरने पर बताएँ | ಬೆಲೆ ಇಳಿದಾಗ ತಿಳಿಸಿ | ☐ |
| `cx.pa.same` | You already have this alert. | यह अलर्ट आपके पास पहले से है। | ಈ ಅಲರ್ಟ್ ಈಗಾಗಲೇ ಇದೆ. | ☐ |
| `cx.pa.save` | Save | सेव करें | ಉಳಿಸಿ | ☐ |
| `cx.pa.saved` | Saved. You will see it in Alerts when it gets there. | सेव हो गया। दाम पहुँचते ही यह अलर्ट में दिखेगा। | ಉಳಿಸಲಾಗಿದೆ. ಆ ಬೆಲೆ ತಲುಪಿದಾಗ ಅಲರ್ಟ್‌ಗಳಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `cx.pass.awake` | Your screen stays on while this is open. | यह खुला रहने तक आपकी स्क्रीन चालू रहेगी। | ಇದು ತೆರೆದಿರುವವರೆಗೆ ನಿಮ್ಮ ಪರದೆ ಆನ್ ಆಗಿರುತ್ತದೆ. | ☐ |
| `cx.pass.close` | Close the pass | पास बंद करें | ಪಾಸ್ ಮುಚ್ಚಿ | ☐ |
| `cx.pass.fullAria` | Pickup pass for {shop} | {shop} के लिए पिकअप पास | {shop} ಗಾಗಿ ಪಿಕಪ್ ಪಾಸ್ | ☐ |
| `cx.pass.here` | I'm here: show my pass | मैं पहुँच गया: मेरा पास दिखाएँ | ನಾನು ಬಂದಿದ್ದೇನೆ: ನನ್ನ ಪಾಸ್ ತೋರಿಸಿ | ☐ |
| `cx.pass.icsBody` | Pickup code {code}, order {ref}. Window {window}. | पिकअप कोड {code}, ऑर्डर {ref}। समय {window}। | ಪಿಕಪ್ ಕೋಡ್ {code}, ಆರ್ಡರ್ {ref}. ಸಮಯ {window}. | ☐ |
| `cx.pass.icsTitle` | Pick up your food at {shop} | {shop} से अपना खाना लें | {shop} ನಲ್ಲಿ ನಿಮ್ಮ ಆಹಾರ ತೆಗೆದುಕೊಳ್ಳಿ | ☐ |
| `cx.pass.near` | You're at {shop} | आप {shop} पर हैं | ನೀವು {shop} ನಲ್ಲಿ ಇದ್ದೀರಿ | ☐ |
| `cx.pass.note` | The reminder alerts you 20 minutes before pickup closes. A calendar alert shows on your lock screen. | रिमाइंडर पिकअप बंद होने से 20 मिनट पहले बताता है। कैलेंडर अलर्ट आपकी लॉक स्क्रीन पर दिखता है। | ಪಿಕಪ್ ಮುಗಿಯುವ 20 ನಿಮಿಷ ಮೊದಲು ನೆನಪಿಸುತ್ತದೆ. ಕ್ಯಾಲೆಂಡರ್ ಎಚ್ಚರಿಕೆ ಲಾಕ್ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `cx.pass.picture` | Save as picture | तस्वीर सेव करें | ಚಿತ್ರವಾಗಿ ಉಳಿಸಿ | ☐ |
| `cx.pass.pictureFailed` | Could not make the picture. Use “I'm here” instead. | तस्वीर नहीं बन सकी। इसके बदले “मैं पहुँच गया” दबाएँ। | ಚಿತ್ರ ಮಾಡಲಾಗಲಿಲ್ಲ. ಬದಲಿಗೆ “ನಾನು ಬಂದಿದ್ದೇನೆ” ಬಳಸಿ. | ☐ |
| `cx.pass.pictureFoot` | Order {ref}. Show this at the counter. | ऑर्डर {ref}। काउंटर पर यह दिखाएँ। | ಆರ್ಡರ್ {ref}. ಕೌಂಟರ್‌ನಲ್ಲಿ ಇದನ್ನು ತೋರಿಸಿ. | ☐ |
| `cx.pass.pictureSaved` | Picture saved. Keep it in your photos: it works with no signal. | तस्वीर सेव हो गई। इसे फ़ोटो में रखें: बिना नेटवर्क भी चलती है। | ಚಿತ್ರ ಉಳಿಸಲಾಗಿದೆ. ಫೋಟೋಗಳಲ್ಲಿ ಇಟ್ಟುಕೊಳ್ಳಿ: ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ. | ☐ |
| `cx.pass.remind` | Remind me | मुझे याद दिलाएँ | ನನಗೆ ನೆನಪಿಸಿ | ☐ |
| `cx.pass.reminderSaved` | Reminder file saved: open it to add it to your calendar. | रिमाइंडर फ़ाइल सेव हो गई: कैलेंडर में जोड़ने के लिए खोलें। | ನೆನಪಿನ ಫೈಲ್ ಉಳಿಸಲಾಗಿದೆ: ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಲು ತೆರೆಯಿರಿ. | ☐ |
| `cx.pass.show` | Show pass | पास दिखाएँ | ಪಾಸ್ ತೋರಿಸಿ | ☐ |
| `cx.popular` | Popular near you now | अभी आपके पास लोकप्रिय | ಈಗ ನಿಮ್ಮ ಹತ್ತಿರ ಜನಪ್ರಿಯ | ☐ |
| `cx.pp.empty` | No stamps yet. Your first rescue earns one. | अभी कोई मुहर नहीं। आपका पहला रेस्क्यू एक मुहर दिलाएगा। | ಇನ್ನೂ ಮುದ್ರೆಗಳಿಲ್ಲ. ನಿಮ್ಮ ಮೊದಲ ರಕ್ಷಣೆ ಒಂದನ್ನು ತರುತ್ತದೆ. | ☐ |
| `cx.pp.hood` | {hood}, this month | {hood}, इस महीने | {hood}, ಈ ತಿಂಗಳು | ☐ |
| `cx.pp.hoodFew` | Neighbours in {hood} are rescuing food too. Every meal you rescue adds to it. | {hood} के पड़ोसी भी खाना बचा रहे हैं। आपका बचाया हर भोजन इसमें जुड़ता है। | {hood} ನ ನೆರೆಯವರೂ ಆಹಾರ ಉಳಿಸುತ್ತಿದ್ದಾರೆ. ನೀವು ಉಳಿಸುವ ಪ್ರತಿ ಊಟ ಇದಕ್ಕೆ ಸೇರುತ್ತದೆ. | ☐ |
| `cx.pp.hoodLine` | {hood} rescued {n} meals in the last 30 days. Your share: {mine}. | {hood} ने पिछले 30 दिनों में {n} भोजन बचाए। आपका हिस्सा: {mine}। | {hood} ಕಳೆದ 30 ದಿನಗಳಲ್ಲಿ {n} ಊಟ ಉಳಿಸಿದೆ. ನಿಮ್ಮ ಪಾಲು: {mine}. | ☐ |
| `cx.pp.hoodLine0` | {hood} rescued {n} meals in the last 30 days. Join in with your next one. | {hood} ने पिछले 30 दिनों में {n} भोजन बचाए। अपने अगले भोजन से जुड़ें। | {hood} ಕಳೆದ 30 ದಿನಗಳಲ್ಲಿ {n} ಊಟ ಉಳಿಸಿದೆ. ನಿಮ್ಮ ಮುಂದಿನ ಊಟದೊಂದಿಗೆ ಸೇರಿ. | ☐ |
| `cx.pp.impact` | Your full impact and badges | आपका पूरा प्रभाव और बैज | ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಪರಿಣಾಮ ಮತ್ತು ಬ್ಯಾಡ್ಜ್‌ಗಳು | ☐ |
| `cx.pp.last` | Last: {date} | आखिरी: {date} | ಕೊನೆಯದು: {date} | ☐ |
| `cx.pp.meals` | {n} meals rescued | {n} भोजन बचाए | {n} ಊಟ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.pp.meals1` | 1 meal rescued | 1 भोजन बचाया | 1 ಊಟ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.pp.next` | Places to stamp next | अगली मुहर के लिए जगहें | ಮುಂದಿನ ಮುದ್ರೆಗೆ ಸ್ಥಳಗಳು | ☐ |
| `cx.pp.nextNote` | With food on right now. | अभी खाने के साथ। | ಈಗ ಆಹಾರದೊಂದಿಗೆ. | ☐ |
| `cx.pp.people` | {n} neighbours took part. | {n} पड़ोसी शामिल हुए। | {n} ನೆರೆಯವರು ಭಾಗವಹಿಸಿದ್ದಾರೆ. | ☐ |
| `cx.pp.places` | {n} places stamped | {n} जगहों की मुहर | {n} ಸ್ಥಳಗಳ ಮುದ್ರೆ | ☐ |
| `cx.pp.places1` | 1 place stamped | 1 जगह की मुहर | 1 ಸ್ಥಳದ ಮುದ್ರೆ | ☐ |
| `cx.pp.rescue1` | 1 rescue | 1 बार बचाया | 1 ಬಾರಿ ಉಳಿಸಿದ್ದು | ☐ |
| `cx.pp.rescues` | {n} rescues | {n} बार बचाया | {n} ಬಾರಿ ಉಳಿಸಿದ್ದು | ☐ |
| `cx.pp.shareText` | I have rescued {meals} meals from {places} places on SAVE A PLATE | मैंने SAVE A PLATE पर {places} जगहों से {meals} भोजन बचाए हैं | ನಾನು SAVE A PLATE ನಲ್ಲಿ {places} ಸ್ಥಳಗಳಿಂದ {meals} ಊಟ ಉಳಿಸಿದ್ದೇನೆ | ☐ |
| `cx.pp.shareText1` | I have rescued a meal on SAVE A PLATE | मैंने SAVE A PLATE पर एक भोजन बचाया है | ನಾನು SAVE A PLATE ನಲ್ಲಿ ಒಂದು ಊಟ ಉಳಿಸಿದ್ದೇನೆ | ☐ |
| `cx.pp.shareTextPlace` | I have rescued {meals} meals from one place on SAVE A PLATE | मैंने SAVE A PLATE पर एक जगह से {meals} भोजन बचाए हैं | ನಾನು SAVE A PLATE ನಲ್ಲಿ ಒಂದು ಸ್ಥಳದಿಂದ {meals} ಊಟ ಉಳಿಸಿದ್ದೇನೆ | ☐ |
| `cx.pp.stamps` | Your stamps | आपकी मुहरें | ನಿಮ್ಮ ಮುದ್ರೆಗಳು | ☐ |
| `cx.pp.streakGentle` | A missed week never takes anything away. Your best is {n} weeks. | छूटा हुआ हफ़्ता कुछ नहीं छीनता। आपका सबसे अच्छा {n} हफ़्ते है। | ತಪ್ಪಿದ ವಾರ ಏನನ್ನೂ ಕಿತ್ತುಕೊಳ್ಳುವುದಿಲ್ಲ. ನಿಮ್ಮ ಅತ್ಯುತ್ತಮ {n} ವಾರಗಳು. | ☐ |
| `cx.pp.streakGentle1` | A missed week never takes anything away. Your best is 1 week. | छूटा हुआ हफ़्ता कुछ नहीं छीनता। आपका सबसे अच्छा 1 हफ़्ता है। | ತಪ್ಪಿದ ವಾರ ಏನನ್ನೂ ಕಿತ್ತುಕೊಳ್ಳುವುದಿಲ್ಲ. ನಿಮ್ಮ ಅತ್ಯುತ್ತಮ 1 ವಾರ. | ☐ |
| `cx.pp.streakNone` | Rescue a meal to start a streak | स्ट्रीक शुरू करने के लिए एक भोजन बचाएँ | ಸ್ಟ್ರೀಕ್ ಆರಂಭಿಸಲು ಒಂದು ಊಟ ಉಳಿಸಿ | ☐ |
| `cx.pp.streakOn` | {n} weeks in a row | लगातार {n} हफ़्ते | ಸತತ {n} ವಾರಗಳು | ☐ |
| `cx.pp.streakOn1` | 1 week in a row | लगातार 1 हफ़्ता | ಸತತ 1 ವಾರ | ☐ |
| `cx.pp.sub` | A stamp for every restaurant you have rescued food from. | हर उस रेस्टोरेंट के लिए एक मुहर जिससे आपने खाना बचाया। | ನೀವು ಆಹಾರ ಉಳಿಸಿದ ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಒಂದು ಮುದ್ರೆ. | ☐ |
| `cx.pp.thisWeekDone` | You have rescued this week already. | आप इस हफ़्ते खाना बचा चुके हैं। | ನೀವು ಈ ವಾರ ಈಗಾಗಲೇ ಉಳಿಸಿದ್ದೀರಿ. | ☐ |
| `cx.pp.thisWeekOpen` | Rescue one this week to keep it going. | इसे जारी रखने के लिए इस हफ़्ते एक बचाएँ। | ಮುಂದುವರಿಸಲು ಈ ವಾರ ಒಂದನ್ನು ಉಳಿಸಿ. | ☐ |
| `cx.pp.title` | Rescue passport | रेस्क्यू पासपोर्ट | ರಕ್ಷಣಾ ಪಾಸ್‌ಪೋರ್ಟ್ | ☐ |
| `cx.r.back` | Back to explore | खोज पर वापस | ಹುಡುಕಾಟಕ್ಕೆ ಹಿಂತಿರುಗಿ | ☐ |
| `cx.r.details` | See the full dish page | पूरा व्यंजन पेज देखें | ಪೂರ್ಣ ಖಾದ್ಯ ಪುಟ ನೋಡಿ | ☐ |
| `cx.r.empty.body` | {name} lists food when it has surplus. Follow it to hear when it does. | {name} बचा हुआ खाना होने पर लिस्ट करता है। लिस्ट होने पर पता चलने के लिए फ़ॉलो करें। | {name} ಹೆಚ್ಚುವರಿ ಆಹಾರ ಇದ್ದಾಗ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ. ಪಟ್ಟಿ ಮಾಡಿದಾಗ ತಿಳಿಯಲು ಅನುಸರಿಸಿ. | ☐ |
| `cx.r.empty.title` | Nothing listed right now | अभी कुछ लिस्ट नहीं है | ಈಗ ಏನೂ ಪಟ್ಟಿ ಮಾಡಿಲ್ಲ | ☐ |
| `cx.r.hours` | Hours {hours} | समय {hours} | ಸಮಯ {hours} | ☐ |
| `cx.r.openHint` | Open to reserve | रिज़र्व करने के लिए खोलें | ಕಾಯ್ದಿರಿಸಲು ತೆರೆಯಿರಿ | ☐ |
| `cx.r.outlets` | Other outlets | अन्य आउटलेट | ಇತರ ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `cx.r.reserve` | Reserve | रिज़र्व करें | ಕಾಯ್ದಿರಿಸಿ | ☐ |
| `cx.r.sections` | Menu sections | मेन्यू के हिस्से | ಮೆನು ವಿಭಾಗಗಳು | ☐ |
| `cx.r.soldOut` | Sold out for now | अभी खत्म | ಈಗ ಮಾರಾಟವಾಗಿದೆ | ☐ |
| `cx.r.soldOutChip` | Sold out | खत्म | ಮಾರಾಟವಾಗಿದೆ | ☐ |
| `cx.r.soldOutNote` | These were listed today and are gone. The restaurant may list more. | ये आज लिस्ट हुए थे और खत्म हो गए। रेस्तरां और लिस्ट कर सकता है। | ಇವನ್ನು ಇಂದು ಪಟ್ಟಿ ಮಾಡಲಾಗಿತ್ತು, ಈಗ ಖಾಲಿ. ರೆಸ್ಟೋರೆಂಟ್ ಇನ್ನಷ್ಟು ಪಟ್ಟಿ ಮಾಡಬಹುದು. | ☐ |
| `cx.r.stats` | {dishes} · {units} left in all · up to {pct}% off | {dishes} · कुल {units} बचे · {pct}% तक की छूट | {dishes} · ಒಟ್ಟು {units} ಉಳಿದಿವೆ · {pct}% ವರೆಗೆ ರಿಯಾಯಿತಿ | ☐ |
| `cx.rate3` | 3 and up | 3 और ऊपर | 3 ಮತ್ತು ಹೆಚ್ಚು | ☐ |
| `cx.rate4` | 4 and up | 4 और ऊपर | 4 ಮತ್ತು ಹೆಚ್ಚು | ☐ |
| `cx.rate45` | 4.5 and up | 4.5 और ऊपर | 4.5 ಮತ್ತು ಹೆಚ್ಚು | ☐ |
| `cx.ratingWord` | Rating | रेटिंग | ರೇಟಿಂಗ್ | ☐ |
| `cx.recent` | Recent searches | हाल की खोजें | ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳು | ☐ |
| `cx.retry` | Try again | फिर कोशिश करें | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ | ☐ |
| `cx.rs.aria` | Pickup complete. You saved {n} meals. | पिकअप पूरा हुआ। आपने {n} भोजन बचाए। | ಪಿಕಪ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ನೀವು {n} ಊಟ ಉಳಿಸಿದಿರಿ. | ☐ |
| `cx.rs.aria1` | Pickup complete. You saved 1 meal. | पिकअप पूरा हुआ। आपने 1 भोजन बचाया। | ಪಿಕಪ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ನೀವು 1 ಊಟ ಉಳಿಸಿದಿರಿ. | ☐ |
| `cx.rs.cardFoot` | Good food, on a plate, not in the bin | अच्छा खाना, थाली में, कचरे में नहीं | ಒಳ್ಳೆಯ ಆಹಾರ, ತಟ್ಟೆಯಲ್ಲಿ, ಕಸದಲ್ಲಿ ಅಲ್ಲ | ☐ |
| `cx.rs.cardHead` | Rescued with SAVE A PLATE | SAVE A PLATE से बचाया | SAVE A PLATE ನಿಂದ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.rs.cardMeal1` | meal saved | भोजन बचाया | ಊಟ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.rs.cardMeals` | meals saved | भोजन बचाए | ಊಟಗಳು ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.rs.kgLine` | About {kg} kg of food kept out of the bin | लगभग {kg} किलो खाना कचरे में जाने से बचा | ಸುಮಾರು {kg} ಕೆಜಿ ಆಹಾರ ಕಸಕ್ಕೆ ಹೋಗುವುದು ತಪ್ಪಿತು | ☐ |
| `cx.rs.passport` | See my rescue passport | मेरा रेस्क्यू पासपोर्ट देखें | ನನ್ನ ರಕ್ಷಣಾ ಪಾಸ್‌ಪೋರ್ಟ್ ನೋಡಿ | ☐ |
| `cx.rs.picture` | Save card as picture | कार्ड को तस्वीर में सेव करें | ಕಾರ್ಡ್ ಅನ್ನು ಚಿತ್ರವಾಗಿ ಉಳಿಸಿ | ☐ |
| `cx.rs.pictureFailed` | Could not make the picture. Use Share instead. | तस्वीर नहीं बन सकी। इसके बदले शेयर करें। | ಚಿತ್ರ ಮಾಡಲಾಗಲಿಲ್ಲ. ಬದಲಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ. | ☐ |
| `cx.rs.pictureSaved` | Picture saved. Share it anywhere. | तस्वीर सेव हो गई। कहीं भी शेयर करें। | ಚಿತ್ರ ಉಳಿಸಲಾಗಿದೆ. ಎಲ್ಲಿ ಬೇಕಾದರೂ ಹಂಚಿಕೊಳ್ಳಿ. | ☐ |
| `cx.rs.shareText` | I just rescued {n} meals from {restaurant} with SAVE A PLATE | मैंने अभी SAVE A PLATE से {restaurant} के {n} भोजन बचाए | ನಾನು SAVE A PLATE ಮೂಲಕ {restaurant} ನ {n} ಊಟ ಉಳಿಸಿದೆ | ☐ |
| `cx.rs.shareText1` | I just rescued a meal from {restaurant} with SAVE A PLATE | मैंने अभी SAVE A PLATE से {restaurant} का एक भोजन बचाया | ನಾನು SAVE A PLATE ಮೂಲಕ {restaurant} ನ ಒಂದು ಊಟ ಉಳಿಸಿದೆ | ☐ |
| `cx.rs.streak` | {n} weeks in a row | लगातार {n} हफ़्ते | ಸತತ {n} ವಾರಗಳು | ☐ |
| `cx.rs.sub` | {restaurant} · about {kg} kg of food kept out of the bin | {restaurant} · लगभग {kg} किलो खाना कचरे में जाने से बचा | {restaurant} · ಸುಮಾರು {kg} ಕೆಜಿ ಆಹಾರ ಕಸಕ್ಕೆ ಹೋಗುವುದು ತಪ್ಪಿತು | ☐ |
| `cx.rs.title` | You saved {n} meals | आपने {n} भोजन बचाए | ನೀವು {n} ಊಟ ಉಳಿಸಿದಿರಿ | ☐ |
| `cx.rs.title1` | You saved 1 meal | आपने 1 भोजन बचाया | ನೀವು 1 ಊಟ ಉಳಿಸಿದಿರಿ | ☐ |
| `cx.rs.total` | {total} meals rescued so far | अब तक {total} भोजन बचाए | ಇಲ್ಲಿಯವರೆಗೆ {total} ಊಟ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.rs.total1` | 1 meal rescued so far | अब तक 1 भोजन बचाया | ಇಲ್ಲಿಯವರೆಗೆ 1 ಊಟ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.ru.again` | Order again · {price} | फिर से ऑर्डर करें · {price} | ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ · {price} | ☐ |
| `cx.ru.reserve` | Reserve my usual | मेरी हमेशा वाली रिज़र्व करें | ನನ್ನ ಸಾಮಾನ್ಯ ಆಯ್ಕೆ ಕಾದಿರಿಸಿ | ☐ |
| `cx.ru.title` | Your usual | आपकी हमेशा वाली | ನಿಮ್ಮ ಸಾಮಾನ್ಯ ಆಯ್ಕೆ | ☐ |
| `cx.saved.delete` | Delete {name} | {name} हटाएँ | {name} ಅಳಿಸಿ | ☐ |
| `cx.saved.hint` | Keep this set of choices to use again. | विकल्पों का यह सेट दोबारा इस्तेमाल के लिए रखें। | ಈ ಆಯ್ಕೆಗಳ ಸೆಟ್ ಅನ್ನು ಮತ್ತೆ ಬಳಸಲು ಇಟ್ಟುಕೊಳ್ಳಿ. | ☐ |
| `cx.saved.name` | Name, like “Dinner under ₹150” | नाम, जैसे “₹150 से कम का डिनर” | ಹೆಸರು, ಉದಾ “₹150 ಕ್ಕಿಂತ ಕಡಿಮೆ ಊಟ” | ☐ |
| `cx.saved.save` | Save | सहेजें | ಉಳಿಸಿ | ☐ |
| `cx.saved.title` | Saved filters | सहेजे फ़िल्टर | ಉಳಿಸಿದ ಫಿಲ್ಟರ್‌ಗಳು | ☐ |
| `cx.searchLabel` | Search dishes, restaurants or cuisines | व्यंजन, रेस्तरां या खाने के प्रकार खोजें | ಖಾದ್ಯ, ರೆಸ್ಟೋರೆಂಟ್ ಅಥವಾ ಅಡುಗೆ ವಿಧ ಹುಡುಕಿ | ☐ |
| `cx.searchPlaceholder` | Search pizza, biryani, a restaurant… | पिज़्ज़ा, बिरयानी, कोई रेस्तरां खोजें… | ಪಿಜ್ಜಾ, ಬಿರಿಯಾನಿ, ರೆಸ್ಟೋರೆಂಟ್ ಹುಡುಕಿ… | ☐ |
| `cx.seeAll` | See all {n} | सभी {n} देखें | ಎಲ್ಲಾ {n} ನೋಡಿ | ☐ |
| `cx.share.button` | Share | शेयर करें | ಹಂಚಿಕೊಳ್ಳಿ | ☐ |
| `cx.share.copied` | Link copied | लिंक कॉपी हो गया | ಲಿಂಕ್ ನಕಲಾಗಿದೆ | ☐ |
| `cx.share.copyBy` | Copy this link | यह लिंक कॉपी करें | ಈ ಲಿಂಕ್ ನಕಲಿಸಿ | ☐ |
| `cx.share.text` | {title} from {restaurant}, rescued for {price} on SAVE A PLATE | {restaurant} का {title}, SAVE A PLATE पर {price} में बचाया | {restaurant} ನ {title}, SAVE A PLATE ನಲ್ಲಿ {price} ಗೆ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `cx.showMore` | Show {n} more | {n} और दिखाएँ | {n} ಇನ್ನಷ್ಟು ತೋರಿಸಿ | ☐ |
| `cx.showN` | Show {n} dishes | {n} व्यंजन दिखाएँ | {n} ಖಾದ್ಯಗಳನ್ನು ತೋರಿಸಿ | ☐ |
| `cx.sort` | Sort | क्रम | ವಿಂಗಡಣೆ | ☐ |
| `cx.sort.cheapest` | Cheapest | सबसे सस्ता | ಅಗ್ಗದ | ☐ |
| `cx.sort.discount` | Biggest discount | सबसे बड़ी छूट | ಅತಿ ದೊಡ್ಡ ರಿಯಾಯಿತಿ | ☐ |
| `cx.sort.nearest` | Nearest | सबसे पास | ಹತ್ತಿರದ | ☐ |
| `cx.sort.popular` | Most popular | सबसे लोकप्रिय | ಅತ್ಯಂತ ಜನಪ್ರಿಯ | ☐ |
| `cx.sort.rated` | Best rated | सबसे अच्छी रेटिंग | ಉತ್ತಮ ರೇಟಿಂಗ್ | ☐ |
| `cx.sort.recommended` | Recommended | सुझाया हुआ | ಶಿಫಾರಸು ಮಾಡಿದ | ☐ |
| `cx.sort.soonest` | Pickup soonest | जल्द पिकअप | ಬೇಗ ಪಿಕಪ್ | ☐ |
| `cx.st.banner` | Walk the street | गली में घूमें | ಬೀದಿಯಲ್ಲಿ ನಡೆಯಿರಿ | ☐ |
| `cx.st.bannerBody` | Step into restaurants with their own look | अपने अलग रूप वाले रेस्टोरेंट में कदम रखें | ತಮ್ಮದೇ ವಿಶೇಷ ರೂಪದ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಹೆಜ್ಜೆ ಇಡಿ | ☐ |
| `cx.st.bannerQ` | See {q} on the street | गली में {q} देखें | ಬೀದಿಯಲ್ಲಿ {q} ನೋಡಿ | ☐ |
| `cx.st.clear` | Whole street | पूरी गली | ಪೂರ್ಣ ಬೀದಿ | ☐ |
| `cx.st.closed` | Nothing listed right now | अभी कुछ लिस्ट नहीं है | ಈಗ ಏನೂ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ | ☐ |
| `cx.st.demo` | Test weather | टेस्ट मौसम | ಪರೀಕ್ಷಾ ಹವಾಮಾನ | ☐ |
| `cx.st.demo.clear` | Sunny | धूप | ಬಿಸಿಲು | ☐ |
| `cx.st.demo.dusk` | Evening | शाम | ಸಂಜೆ | ☐ |
| `cx.st.demo.live` | Live | लाइव | ಲೈವ್ | ☐ |
| `cx.st.demo.night` | Night | रात | ರಾತ್ರಿ | ☐ |
| `cx.st.demo.rain` | Rain | बारिश | ಮಳೆ | ☐ |
| `cx.st.demo.storm` | Storm | तूफ़ान | ಬಿರುಗಾಳಿ | ☐ |
| `cx.st.enter` | Enter | अंदर जाएँ | ಒಳಗೆ ಹೋಗಿ | ☐ |
| `cx.st.enterShop` | Go into {name} | {name} के अंदर जाएँ | {name} ಒಳಗೆ ಹೋಗಿ | ☐ |
| `cx.st.explore` | Explore everything | सब कुछ एक्सप्लोर करें | ಎಲ್ಲವನ್ನೂ ಎಕ್ಸ್‌ಪ್ಲೋರ್ ಮಾಡಿ | ☐ |
| `cx.st.hint` | Scroll to walk the street, drag to look around | गली में चलने के लिए स्क्रॉल करें, चारों ओर देखने के लिए खींचें | ಬೀದಿಯಲ್ಲಿ ನಡೆಯಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ, ಸುತ್ತಲೂ ನೋಡಲು ಎಳೆಯಿರಿ | ☐ |
| `cx.st.jump` | Jump to a shop | किसी दुकान पर जाएँ | ಒಂದು ಅಂಗಡಿಗೆ ಹೋಗಿ | ☐ |
| `cx.st.lane` | Back to the street | गली पर वापस | ಬೀದಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `cx.st.laneAria` | The street: swipe sideways to pass the shops | गली: दुकानें देखने के लिए बगल में स्वाइप करें | ಬೀದಿ: ಅಂಗಡಿಗಳನ್ನು ನೋಡಲು ಪಕ್ಕಕ್ಕೆ ಸ್ವೈಪ್ ಮಾಡಿ | ☐ |
| `cx.st.light.dawn` | Early morning | सुबह-सवेरे | ಮುಂಜಾನೆ | ☐ |
| `cx.st.light.day` | Daytime | दिन | ಹಗಲು | ☐ |
| `cx.st.light.dusk` | Evening | शाम | ಸಂಜೆ | ☐ |
| `cx.st.light.night` | Night | रात | ರಾತ್ರಿ | ☐ |
| `cx.st.listTitle` | All shops on this street | इस गली की सभी दुकानें | ಈ ಬೀದಿಯ ಎಲ್ಲಾ ಅಂಗಡಿಗಳು | ☐ |
| `cx.st.look` | Look around | चारों ओर देखें | ಸುತ್ತಲೂ ನೋಡಿ | ☐ |
| `cx.st.lookCentre` | Look straight ahead | सीधे देखें | ನೇರವಾಗಿ ನೋಡಿ | ☐ |
| `cx.st.lookDown` | Look down | नीचे देखें | ಕೆಳಗೆ ನೋಡಿ | ☐ |
| `cx.st.lookLeft` | Look left | बाईं ओर देखें | ಎಡಕ್ಕೆ ನೋಡಿ | ☐ |
| `cx.st.lookRight` | Look right | दाईं ओर देखें | ಬಲಕ್ಕೆ ನೋಡಿ | ☐ |
| `cx.st.lookUp` | Look up | ऊपर देखें | ಮೇಲೆ ನೋಡಿ | ☐ |
| `cx.st.menu` | Menu | मेन्यू | ಮೆನು | ☐ |
| `cx.st.next` | Next shops | अगली दुकानें | ಮುಂದಿನ ಅಂಗಡಿಗಳು | ☐ |
| `cx.st.none` | No shops on the street yet | गली में अभी कोई दुकान नहीं | ಬೀದಿಯಲ್ಲಿ ಇನ್ನೂ ಅಂಗಡಿಗಳಿಲ್ಲ | ☐ |
| `cx.st.noneBody` | Restaurants with their own look will appear here. | अपने अलग रूप वाले रेस्टोरेंट यहाँ दिखेंगे। | ತಮ್ಮದೇ ವಿಶೇಷ ರೂಪದ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `cx.st.noneQ` | No shop on the street has {q} today | आज गली की किसी दुकान में {q} नहीं है | ಇಂದು ಬೀದಿಯ ಯಾವ ಅಂಗಡಿಯಲ್ಲೂ {q} ಇಲ್ಲ | ☐ |
| `cx.st.noneQBody` | Try another dish, or look through everything on Explore. | कोई और डिश आज़माएँ, या एक्सप्लोर में सब कुछ देखें। | ಬೇರೆ ಖಾದ್ಯ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಎಕ್ಸ್‌ಪ್ಲೋರ್‌ನಲ್ಲಿ ಎಲ್ಲವನ್ನೂ ನೋಡಿ. | ☐ |
| `cx.st.noneQOthers` | Other restaurants with it are listed below. | इसे बेचने वाले दूसरे रेस्टोरेंट नीचे हैं। | ಅದು ಇರುವ ಇತರ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಕೆಳಗಿವೆ. | ☐ |
| `cx.st.opening` | Opening the Walking Street… | वॉकिंग स्ट्रीट खुल रही है… | ವಾಕಿಂಗ್ ಸ್ಟ್ರೀಟ್ ತೆರೆಯುತ್ತಿದೆ… | ☐ |
| `cx.st.openingNote` | Photographs of the road, the walls and the sky are on their way. | सड़क, दीवारों और आसमान की तस्वीरें आ रही हैं। | ರಸ್ತೆ, ಗೋಡೆಗಳು ಮತ್ತು ಆಕಾಶದ ಚಿತ್ರಗಳು ಬರುತ್ತಿವೆ. | ☐ |
| `cx.st.others` | Other restaurants with {q} | {q} वाले दूसरे रेस्टोरेंट | {q} ಇರುವ ಇತರ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `cx.st.othersNote` | These have no walk-in. Open one for its menu. | इनमें वॉक-इन नहीं है। मेन्यू देखने के लिए खोलें। | ಇವುಗಳಿಗೆ ವಾಕ್-ಇನ್ ಇಲ್ಲ. ಮೆನು ನೋಡಲು ತೆರೆಯಿರಿ. | ☐ |
| `cx.st.prev` | Previous shops | पिछली दुकानें | ಹಿಂದಿನ ಅಂಗಡಿಗಳು | ☐ |
| `cx.st.sceneFailed` | The 3D street could not load, so here is the plain street. You can try the 3D street again from the button below. | 3D गली लोड नहीं हो सकी, इसलिए सादी गली दिखाई जा रही है। नीचे के बटन से 3D गली फिर आज़मा सकते हैं। | 3D ಬೀದಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಸರಳ ಬೀದಿಯನ್ನು ತೋರಿಸಲಾಗಿದೆ. ಕೆಳಗಿನ ಬಟನ್‌ನಿಂದ 3D ಬೀದಿಯನ್ನು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು. | ☐ |
| `cx.st.search` | Search | खोजें | ಹುಡುಕಿ | ☐ |
| `cx.st.searchLabel` | Search the street | गली में खोजें | ಬೀದಿಯಲ್ಲಿ ಹುಡುಕಿ | ☐ |
| `cx.st.searchPlaceholder` | Pizza, biryani, coffee… | पिज़्ज़ा, बिरयानी, कॉफ़ी… | ಪಿಜ್ಜಾ, ಬಿರಿಯಾನಿ, ಕಾಫಿ… | ☐ |
| `cx.st.seeAll` | See all {q} results | {q} के सभी नतीजे देखें | {q} ಎಲ್ಲಾ ಫಲಿತಾಂಶ ನೋಡಿ | ☐ |
| `cx.st.shops` | {n} shops | {n} दुकानें | {n} ಅಂಗಡಿಗಳು | ☐ |
| `cx.st.shops1` | {n} shop | {n} दुकान | {n} ಅಂಗಡಿ | ☐ |
| `cx.st.sky.clear` | Clear | साफ़ | ಸ್ಪಷ್ಟ | ☐ |
| `cx.st.sky.cloudy` | Cloudy | बादल | ಮೋಡ | ☐ |
| `cx.st.sky.fog` | Fog | कोहरा | ಮಂಜು | ☐ |
| `cx.st.sky.rain` | Rain | बारिश | ಮಳೆ | ☐ |
| `cx.st.sky.storm` | Storm | तूफ़ान | ಬಿರುಗಾಳಿ | ☐ |
| `cx.st.soon` | Coming soon | जल्द आ रहा है | ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ | ☐ |
| `cx.st.soundOff` | Turn off the street sound | सड़क की आवाज़ बंद करें | ಬೀದಿಯ ಶಬ್ದ ಆಫ್ ಮಾಡಿ | ☐ |
| `cx.st.soundOn` | Turn on the street sound | सड़क की आवाज़ चालू करें | ಬೀದಿಯ ಶಬ್ದ ಆನ್ ಮಾಡಿ | ☐ |
| `cx.st.sub` | The restaurants you can walk into, with more to come. Step through any door. | वे रेस्टोरेंट जिनमें आप अंदर जा सकते हैं, और भी आने वाले हैं। किसी भी दरवाज़े से अंदर जाइए। | ನೀವು ಒಳಗೆ ನಡೆದು ಹೋಗಬಹುದಾದ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು, ಇನ್ನೂ ಬರಲಿವೆ. ಯಾವ ಬಾಗಿಲಿನಿಂದಲೂ ಒಳಗೆ ಹೋಗಿ. | ☐ |
| `cx.st.subQ` | Shops with {q} on offer today. | जिन दुकानों में आज {q} है। | ಇಂದು {q} ಇರುವ ಅಂಗಡಿಗಳು. | ☐ |
| `cx.st.threeAria` | The Walking Street in 3D. Scroll to walk along it, drag to look around. | 3D वॉकिंग स्ट्रीट। चलने के लिए स्क्रॉल करें, चारों ओर देखने के लिए खींचें। | 3D ವಾಕಿಂಗ್ ಸ್ಟ್ರೀಟ್. ನಡೆಯಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ, ಸುತ್ತಲೂ ನೋಡಲು ಎಳೆಯಿರಿ. | ☐ |
| `cx.st.title` | Walking Street | वॉकिंग स्ट्रीट | ವಾಕಿಂಗ್ ಸ್ಟ್ರೀಟ್ | ☐ |
| `cx.st.titleQ` | {q} street | {q} वाली गली | {q} ಬೀದಿ | ☐ |
| `cx.st.walk3d` | Walk it in 3D | 3D में घूमें | 3D ಯಲ್ಲಿ ನಡೆಯಿರಿ | ☐ |
| `cx.st.weatherAria` | Weather over the street: {what} | गली का मौसम: {what} | ಬೀದಿಯ ಹವಾಮಾನ: {what} | ☐ |
| `cx.suggested` | Suggestions | सुझाव | ಸಲಹೆಗಳು | ☐ |
| `cx.surpriseOnly` | Surprise bags only | सिर्फ़ सरप्राइज़ बैग | ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್‌ಗಳು ಮಾತ್ರ | ☐ |
| `cx.surpriseWorth` | Surprise bag worth {worth} | {worth} का सरप्राइज़ बैग | {worth} ಮೌಲ್ಯದ ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್ | ☐ |
| `cx.tab.explore` | Explore | खोजें | ಹುಡುಕಿ | ☐ |
| `cx.tab.label` | Main sections | मुख्य हिस्से | ಮುಖ್ಯ ವಿಭಾಗಗಳು | ☐ |
| `cx.tab.live` | Live list | लाइव | ಲೈವ್ | ☐ |
| `cx.tab.orders` | Orders | ऑर्डर | ಆರ್ಡರ್‌ಗಳು | ☐ |
| `cx.tab.street` | Street | गली | ಬೀದಿ | ☐ |
| `cx.tab.you` | You | आप | ನೀವು | ☐ |
| `cx.title` | What would you like to rescue? | आप क्या बचाना चाहेंगे? | ನೀವು ಏನನ್ನು ಉಳಿಸಲು ಬಯಸುತ್ತೀರಿ? | ☐ |
| `cx.underN` | Under {n} | {n} से कम | {n} ಕ್ಕಿಂತ ಕಡಿಮೆ | ☐ |
| `cx.upTo` | Up to {pct}% off | {pct}% तक की छूट | {pct}% ವರೆಗೆ ರಿಯಾಯಿತಿ | ☐ |
| `cx.updating` | Updating… | अपडेट हो रहा है… | ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `cx.useMyLocation` | Use my location | मेरा स्थान इस्तेमाल करें | ನನ್ನ ಸ್ಥಳ ಬಳಸಿ | ☐ |
| `cx.view.dishes` | Dishes | व्यंजन | ಖಾದ್ಯಗಳು | ☐ |
| `cx.view.label` | How to show results | नतीजे कैसे दिखाएँ | ಫಲಿತಾಂಶಗಳನ್ನು ಹೇಗೆ ತೋರಿಸಬೇಕು | ☐ |
| `cx.view.map` | Map | नक्शा | ನಕ್ಷೆ | ☐ |
| `cx.view.restaurants` | Restaurants | रेस्तरां | ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `cx.voice.denied` | The microphone is blocked. Allow it in your browser to search by voice. | माइक्रोफ़ोन बंद है। बोलकर खोजने के लिए ब्राउज़र में उसे अनुमति दें। | ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿತವಾಗಿದೆ. ಧ್ವನಿಯಿಂದ ಹುಡುಕಲು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ. | ☐ |
| `cx.voice.failed` | Voice search is not working right now. Type instead. | अभी बोलकर खोज नहीं चल रही। टाइप करें। | ಈಗ ಧ್ವನಿ ಹುಡುಕಾಟ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ. ಬದಲಿಗೆ ಟೈಪ್ ಮಾಡಿ. | ☐ |
| `cx.voice.listening` | Listening… say a dish or a restaurant | सुन रहे हैं… कोई डिश या रेस्टोरेंट बोलें | ಆಲಿಸುತ್ತಿದೆ… ಒಂದು ಖಾದ್ಯ ಅಥವಾ ರೆಸ್ಟೋರೆಂಟ್ ಹೇಳಿ | ☐ |
| `cx.voice.none` | Didn't catch that. Try again. | सुनाई नहीं दिया। फिर से कोशिश करें। | ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `cx.voice.start` | Search by voice | बोलकर खोजें | ಧ್ವನಿಯಿಂದ ಹುಡುಕಿ | ☐ |
| `cx.voice.stop` | Stop listening | सुनना बंद करें | ಆಲಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ | ☐ |
| `cx.w.also` | Also today {n} | आज और भी {n} | ಇಂದು ಇನ್ನೂ {n} | ☐ |
| `cx.w.alsoNote` | More from {name} today that are not on the walk. | {name} से आज और भी, जो वॉक में नहीं हैं। | ಇಂದು {name} ನಿಂದ ಇನ್ನಷ್ಟು, ವಾಕ್‌ನಲ್ಲಿ ಇಲ್ಲದವು. | ☐ |
| `cx.w.alsoTitle` | Also on offer today | आज और भी उपलब्ध | ಇಂದು ಇನ್ನೂ ಲಭ್ಯ | ☐ |
| `cx.w.aria` | Walk through the kitchen of {name} | {name} की रसोई में चलें | {name} ಅಡುಗೆಮನೆಯಲ್ಲಿ ನಡೆಯಿರಿ | ☐ |
| `cx.w.back` | Back to the menu | मेन्यू पर वापस | ಮೆನುಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `cx.w.backStreet` | Back to the street | गली पर वापस | ಬೀದಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `cx.w.contains` | Contains | इसमें है | ಇದರಲ್ಲಿದೆ | ☐ |
| `cx.w.dishes` | Today's dishes | आज के व्यंजन | ಇಂದಿನ ಖಾದ್ಯಗಳು | ☐ |
| `cx.w.howMany` | How many do you want to reserve? | आप कितने रिज़र्व करना चाहते हैं? | ನೀವು ಎಷ್ಟು ಕಾಯ್ದಿರಿಸಲು ಬಯಸುತ್ತೀರಿ? | ☐ |
| `cx.w.menuPrice` | Menu price ₹{price} | मेन्यू कीमत ₹{price} | ಮೆನು ಬೆಲೆ ₹{price} | ☐ |
| `cx.w.noneHint` | Nothing is listed today, but you can still walk through the kitchen and look at every dish. | आज कुछ लिस्ट नहीं है, फिर भी आप किचन में घूमकर हर डिश देख सकते हैं। | ಇಂದು ಏನೂ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ, ಆದರೂ ನೀವು ಅಡುಗೆಮನೆಯಲ್ಲಿ ನಡೆದು ಪ್ರತಿ ಖಾದ್ಯವನ್ನು ನೋಡಬಹುದು. | ☐ |
| `cx.w.notToday` | Not listed today | आज लिस्ट नहीं | ಇಂದು ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ | ☐ |
| `cx.w.notTodayBody` | This one is not listed today. Follow {name} to hear when it is. | यह आज लिस्ट नहीं है। यह कब लिस्ट होता है, जानने के लिए {name} को फ़ॉलो करें। | ಇದು ಇಂದು ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ. ಇದು ಯಾವಾಗ ಬರುತ್ತದೆ ಎಂದು ತಿಳಿಯಲು {name} ಅನ್ನು ಅನುಸರಿಸಿ. | ☐ |
| `cx.w.nothing` | Nothing listed right now | अभी कुछ लिस्ट नहीं है | ಈಗ ಏನೂ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ | ☐ |
| `cx.w.off` | Animations off | एनिमेशन बंद | ಅನಿಮೇಷನ್ ಆಫ್ | ☐ |
| `cx.w.unavail` | Not available right now | अभी उपलब्ध नहीं | ಈಗ ಲಭ್ಯವಿಲ್ಲ | ☐ |
| `cx.w.unlistedNote` | {name} has not listed these today. You can still see them in its kitchen. | {name} ने आज इन्हें लिस्ट नहीं किया है। आप इन्हें उसके किचन में फिर भी देख सकते हैं। | {name} ಇವುಗಳನ್ನು ಇಂದು ಪಟ್ಟಿ ಮಾಡಿಲ್ಲ. ನೀವು ಅವುಗಳನ್ನು ಅದರ ಅಡುಗೆಮನೆಯಲ್ಲಿ ನೋಡಬಹುದು. | ☐ |
| `cx.w.unlistedTitle` | Not listed today | आज लिस्ट नहीं | ಇಂದು ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ | ☐ |
| `cx.w.walkIn` | Walk in | अंदर चलें | ಒಳಗೆ ನಡೆಯಿರಿ | ☐ |
| `cx.w.walkInHint` | Step through the door and walk the kitchen | दरवाज़े से अंदर जाएँ और रसोई में घूमें | ಬಾಗಿಲಿನಿಂದ ಒಳಗೆ ಹೋಗಿ ಅಡುಗೆಮನೆಯಲ್ಲಿ ನಡೆಯಿರಿ | ☐ |
| `cx.where` | Where are you? | आप कहाँ हैं? | ನೀವು ಎಲ್ಲಿದ್ದೀರಿ? | ☐ |
| `cx.why.closing` | It closes soon | यह जल्द बंद होता है | ಇದು ಶೀಘ್ರದಲ್ಲೇ ಮುಚ್ಚುತ್ತದೆ | ☐ |
| `cx.why.deal` | A big discount | बड़ी छूट | ದೊಡ್ಡ ರಿಯಾಯಿತಿ | ☐ |
| `cx.why.nearest` | It is the closest | यह सबसे पास है | ಇದು ಅತಿ ಹತ್ತಿರ | ☐ |
| `cx.why.opensSoon` | Opens soon | जल्द खुलेगा | ಶೀಘ್ರದಲ್ಲೇ ತೆರೆಯುತ್ತದೆ | ☐ |
| `cx.why.popular` | Popular right now | अभी लोकप्रिय | ಈಗ ಜನಪ್ರಿಯ | ☐ |
| `cx.why.rated` | Well rated | अच्छी रेटिंग | ಉತ್ತಮ ರೇಟಿಂಗ್ | ☐ |
| `cx.why.taste` | Like what you ordered before | जैसा आपने पहले मँगाया | ನೀವು ಮೊದಲು ಆರ್ಡರ್ ಮಾಡಿದಂತೆ | ☐ |
| `cx.you.alertsSub` | Wishes and price waits, checked when you open the app | इच्छाएँ और दाम का इंतज़ार, ऐप खोलने पर जाँचे जाते हैं | ಆಸೆಗಳು ಮತ್ತು ಬೆಲೆ ಕಾಯುವಿಕೆ, ಆ್ಯಪ್ ತೆರೆದಾಗ ಪರಿಶೀಲನೆ | ☐ |
| `cx.you.followingSub` | Restaurants you follow | जिन रेस्तरां को आप फ़ॉलो करते हैं | ನೀವು ಅನುಸರಿಸುವ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `cx.you.impactSub` | Meals you saved and the difference it made | आपके बचाए भोजन और उसका असर | ನೀವು ಉಳಿಸಿದ ಊಟ ಮತ್ತು ಅದರ ಪರಿಣಾಮ | ☐ |
| `cx.you.passportSub` | Stamps, streaks and your neighbourhood | मुहरें, स्ट्रीक और आपका मोहल्ला | ಮುದ್ರೆಗಳು, ಸ್ಟ್ರೀಕ್ ಮತ್ತು ನಿಮ್ಮ ನೆರೆಹೊರೆ | ☐ |
| `cx.you.referralsSub` | Invite a friend and both of you get credit | दोस्त को बुलाएँ और दोनों को क्रेडिट मिलता है | ಸ್ನೇಹಿತರನ್ನು ಆಹ್ವಾನಿಸಿ, ಇಬ್ಬರಿಗೂ ಕ್ರೆಡಿಟ್ ಸಿಗುತ್ತದೆ | ☐ |

## deliv

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `deliv.cancel` | Cancel delivery | डिलीवरी रद्द करें | ಡೆಲಿವರಿ ರದ್ದುಮಾಡಿ | ☐ |
| `deliv.fee` | About {fee} via {provider} | {provider} से लगभग {fee} | {provider} ಮೂಲಕ ಸುಮಾರು {fee} | ☐ |
| `deliv.note` | A rider collects it from the vendor with your collection code. The food counts as collected only when the vendor verifies that code. | राइडर आपके संग्रह कोड के साथ वेंडर से इसे लेता है। खाना तभी लिया गया माना जाएगा जब वेंडर वह कोड सत्यापित करे। | ರೈಡರ್ ನಿಮ್ಮ ಸಂಗ್ರಹ ಕೋಡ್‌ನೊಂದಿಗೆ ವೆಂಡರ್‌ನಿಂದ ಅದನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತಾರೆ. ವೆಂಡರ್ ಆ ಕೋಡ್ ಪರಿಶೀಲಿಸಿದಾಗ ಮಾತ್ರ ಆಹಾರ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ ಎಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `deliv.request` | Request a rider | राइडर बुलाएँ | ರೈಡರ್ ಕರೆಯಿರಿ | ☐ |
| `deliv.retry` | Try again | फिर कोशिश करें | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ | ☐ |
| `deliv.status.Cancelled` | Cancelled | रद्द | ರದ್ದಾಗಿದೆ | ☐ |
| `deliv.status.Delivered` | Delivered | पहुँचा दिया गया | ತಲುಪಿಸಲಾಗಿದೆ | ☐ |
| `deliv.status.Failed` | Delivery failed | डिलीवरी विफल | ಡೆಲಿವರಿ ವಿಫಲ | ☐ |
| `deliv.status.No rider found` | No rider found | कोई राइडर नहीं मिला | ರೈಡರ್ ಸಿಗಲಿಲ್ಲ | ☐ |
| `deliv.status.Picked up` | Picked up | उठा लिया गया | ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ | ☐ |
| `deliv.status.Requested` | Looking for a rider | राइडर ढूँढा जा रहा है | ರೈಡರ್ ಹುಡುಕಲಾಗುತ್ತಿದೆ | ☐ |
| `deliv.status.Rider assigned` | Rider on the way | राइडर रास्ते में | ರೈಡರ್ ದಾರಿಯಲ್ಲಿ | ☐ |
| `deliv.title` | Delivery | डिलीवरी | ಡೆಲಿವರಿ | ☐ |

## diet

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `diet.Non-vegetarian` | Non-vegetarian | मांसाहारी | ಮಾಂಸಾಹಾರ | ☐ |
| `diet.Vegetarian` | Vegetarian | शाकाहारी | ಸಸ್ಯಾಹಾರ | ☐ |
| `diet.nonVeg` | NON-VEG | मांसाहारी | ಮಾಂಸಾಹಾರ | ☐ |
| `diet.veg` | VEG | शाकाहारी | ಸಸ್ಯಾಹಾರ | ☐ |

## disc

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `disc.active` | active | चालू | ಸಕ್ರಿಯ | ☐ |
| `disc.after` | Pickup open after | इसके बाद पिकअप खुला | ಇದರ ನಂತರ ಪಿಕಪ್ ತೆರೆದಿರುವುದು | ☐ |
| `disc.all` | All | सभी | ಎಲ್ಲಾ | ☐ |
| `disc.any` | Any | कोई भी | ಯಾವುದಾದರೂ | ☐ |
| `disc.by` | Pickup starts by | पिकअप शुरू होने का समय (तक) | ಪಿಕಪ್ ಆರಂಭವಾಗುವ ಸಮಯ (ಒಳಗೆ) | ☐ |
| `disc.category` | Category | श्रेणी | ವರ್ಗ | ☐ |
| `disc.clear` | Clear filters | फ़िल्टर हटाएँ | ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ | ☐ |
| `disc.count_one` | {n} listing within {km} km | {km} किमी के भीतर {n} लिस्टिंग | {km} ಕಿಮೀ ಒಳಗೆ {n} ಲಿಸ್ಟಿಂಗ್ | ☐ |
| `disc.count_other` | {n} listings within {km} km | {km} किमी के भीतर {n} लिस्टिंग | {km} ಕಿಮೀ ಒಳಗೆ {n} ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `disc.diet` | Diet | खान-पान | ಆಹಾರ ಪದ್ಧತಿ | ☐ |
| `disc.dietAll` | Veg + non-veg | शाकाहारी + मांसाहारी | ಸಸ್ಯಾಹಾರ + ಮಾಂಸಾಹಾರ | ☐ |
| `disc.dietNonVeg` | Non-vegetarian only | सिर्फ़ मांसाहारी | ಮಾಂಸಾಹಾರ ಮಾತ್ರ | ☐ |
| `disc.dietVeg` | Vegetarian only | सिर्फ़ शाकाहारी | ಸಸ್ಯಾಹಾರ ಮಾತ್ರ | ☐ |
| `disc.distance` | Distance: {km} km | दूरी: {km} किमी | ದೂರ: {km} ಕಿಮೀ | ☐ |
| `disc.emptyBody` | Widen the distance, clear filters, or check back closer to closing time. | दूरी बढ़ाएँ, फ़िल्टर हटाएँ, या बंद होने के समय के करीब दोबारा देखें। | ದೂರ ಹೆಚ್ಚಿಸಿ, ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ, ಅಥವಾ ಮುಚ್ಚುವ ಸಮಯದ ಹತ್ತಿರ ಮತ್ತೆ ನೋಡಿ. | ☐ |
| `disc.emptyTitle` | Nothing nearby matches right now | अभी पास में कुछ नहीं मिला | ಈಗ ಹತ್ತಿರದಲ್ಲಿ ಹೊಂದಿಕೆಯಾಗುವುದು ಏನೂ ಇಲ್ಲ | ☐ |
| `disc.eyebrow` | Near you | आपके पास | ನಿಮ್ಮ ಹತ್ತಿರ | ☐ |
| `disc.filters` | Filters | फ़िल्टर | ಫಿಲ್ಟರ್‌ಗಳು | ☐ |
| `disc.gpsDenied` | Location permission denied. Choose a neighbourhood instead. | स्थान की अनुमति नहीं मिली। इसकी जगह कोई इलाक़ा चुनें। | ಸ್ಥಳದ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬದಲಿಗೆ ಒಂದು ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ. | ☐ |
| `disc.gpsOk` | Using your current location. | आपका मौजूदा स्थान इस्तेमाल हो रहा है। | ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಲಾಗುತ್ತಿದೆ. | ☐ |
| `disc.gpsUnavailable` | Location is not available in this browser. Choose a neighbourhood. | इस ब्राउज़र में स्थान उपलब्ध नहीं है। कोई इलाक़ा चुनें। | ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ. ಒಂದು ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ. | ☐ |
| `disc.heading` | RESCUE SOMETHING TASTY | कुछ स्वादिष्ट बचाइए | ರುಚಿಕರವಾದದ್ದನ್ನು ಉಳಿಸಿ | ☐ |
| `disc.hideFilters` | Hide filters | फ़िल्टर छिपाएँ | ಫಿಲ್ಟರ್ ಮರೆಮಾಡಿ | ☐ |
| `disc.list` | List | सूची | ಪಟ್ಟಿ | ☐ |
| `disc.location` | Location | स्थान | ಸ್ಥಳ | ☐ |
| `disc.map` | Map | नक्शा | ನಕ್ಷೆ | ☐ |
| `disc.maxPrice` | Max price | अधिकतम कीमत | ಗರಿಷ್ಠ ಬೆಲೆ | ☐ |
| `disc.myLocation` | My location | मेरा स्थान | ನನ್ನ ಸ್ಥಳ | ☐ |
| `disc.pickup` | Pickup {window} · {category} | पिकअप {window} · {category} | ಪಿಕಪ್ {window} · {category} | ☐ |
| `disc.searchPh` | Food, category or restaurant | खाना, श्रेणी या रेस्तरां | ಆಹಾರ, ವರ್ಗ ಅಥವಾ ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `disc.showFilters` | Search & filters | खोजें और फ़िल्टर | ಹುಡುಕಾಟ ಮತ್ತು ಫಿಲ್ಟರ್‌ಗಳು | ☐ |
| `disc.upTo` | Up to {amount} | {amount} तक | {amount} ವರೆಗೆ | ☐ |
| `disc.updating` | Updating… | अपडेट हो रहा है… | ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತಿದೆ… | ☐ |
| `disc.useMyLocation` | Use my current location | मेरा मौजूदा स्थान इस्तेमाल करें | ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ | ☐ |
| `disc.view` | View | दृश्य | ನೋಟ | ☐ |

## dist

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `dist.add` | Log distribution | वितरण दर्ज करें | ವಿತರಣೆ ದಾಖಲಿಸಿ | ☐ |
| `dist.attached` | {n} photo(s) attached. | {n} तस्वीर जुड़ी। | {n} ಫೋಟೋ ಸೇರಿಸಲಾಗಿದೆ. | ☐ |
| `dist.centre` | Centre or place served | केंद्र या स्थान जहाँ परोसा गया | ಬಡಿಸಿದ ಕೇಂದ್ರ ಅಥವಾ ಸ್ಥಳ | ☐ |
| `dist.logged` | Distribution logged | वितरण दर्ज हो गया | ವಿತರಣೆ ದಾಖಲಾಗಿದೆ | ☐ |
| `dist.noFaces` | Please don't photograph people's faces. Photos of the food, the setting or the serving table are enough. | कृपया लोगों के चेहरों की तस्वीर न लें। खाने, जगह या परोसने की मेज़ की तस्वीरें काफ़ी हैं। | ದಯವಿಟ್ಟು ಜನರ ಮುಖಗಳ ಫೋಟೋ ತೆಗೆಯಬೇಡಿ. ಆಹಾರ, ಸ್ಥಳ ಅಥವಾ ಬಡಿಸುವ ಮೇಜಿನ ಫೋಟೋ ಸಾಕು. | ☐ |
| `dist.none` | No distribution logs yet. | अभी कोई वितरण लॉग नहीं। | ಇನ್ನೂ ವಿತರಣಾ ಲಾಗ್‌ಗಳಿಲ್ಲ. | ☐ |
| `dist.notes` | Notes | टिप्पणी | ಟಿಪ್ಪಣಿಗಳು | ☐ |
| `dist.people` | People reached | पहुँचे लोग | ತಲುಪಿದ ಜನರು | ☐ |
| `dist.photos` | Photos | तस्वीरें | ಫೋಟೋಗಳು | ☐ |
| `dist.save` | Save log | लॉग सहेजें | ಲಾಗ್ ಉಳಿಸಿ | ☐ |
| `dist.servings` | Servings distributed | बाँटे गए भोजन | ಹಂಚಿದ ಊಟಗಳು | ☐ |
| `dist.summary` | {servings} servings · {people} people · {centre} | {servings} भोजन · {people} लोग · {centre} | {servings} ಊಟ · {people} ಜನರು · {centre} | ☐ |
| `dist.title` | How was this food used? | यह खाना कैसे इस्तेमाल हुआ? | ಈ ಆಹಾರ ಹೇಗೆ ಬಳಕೆಯಾಯಿತು? | ☐ |
| `dist.vendorTitle` | Where your donations went | आपके दान कहाँ गए | ನಿಮ್ಮ ದಾನಗಳು ಎಲ್ಲಿಗೆ ಹೋದವು | ☐ |

## err

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `err.goHome` | Go home | होम पर जाएँ | ಮುಖಪುಟಕ್ಕೆ ಹೋಗಿ | ☐ |
| `err.notFoundBody` | This page or item doesn't exist, or you don't have access to it. | यह पेज या चीज़ मौजूद नहीं है, या आपके पास इसकी पहुँच नहीं है। | ಈ ಪುಟ ಅಥವಾ ವಸ್ತು ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ, ಅಥವಾ ನಿಮಗೆ ಪ್ರವೇಶವಿಲ್ಲ. | ☐ |
| `err.notFoundTitle` | NOT FOUND | नहीं मिला | ಸಿಗಲಿಲ್ಲ | ☐ |

## eta

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `eta.arriving` | Arriving now | अभी पहुँच रहे हैं | ಈಗ ತಲುಪುತ್ತಿದ್ದಾರೆ | ☐ |
| `eta.denied` | Location is off, so choose the minutes yourself. | लोकेशन बंद है, इसलिए मिनट खुद चुनें। | ಸ್ಥಳ ಆಫ್ ಆಗಿದೆ, ಆದ್ದರಿಂದ ನಿಮಿಷಗಳನ್ನು ನೀವೇ ಆರಿಸಿ. | ☐ |
| `eta.help` | Tell the vendor roughly when you'll arrive. We only send the number of minutes, never your location. | वेंडर को मोटा-मोटा बताएँ कि आप कब पहुँचेंगे। हम केवल मिनटों की संख्या भेजते हैं, आपकी लोकेशन कभी नहीं। | ನೀವು ಯಾವಾಗ ತಲುಪುತ್ತೀರಿ ಎಂದು ವೆಂಡರ್‌ಗೆ ಅಂದಾಜಿಸಿ ಹೇಳಿ. ನಾವು ಕೇವಲ ನಿಮಿಷಗಳ ಸಂಖ್ಯೆಯನ್ನು ಕಳುಹಿಸುತ್ತೇವೆ, ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಎಂದಿಗೂ ಅಲ್ಲ. | ☐ |
| `eta.manual` | Or choose minutes | या मिनट खुद चुनें | ಅಥವಾ ನಿಮಿಷಗಳನ್ನು ಆರಿಸಿ | ☐ |
| `eta.minutes` | {n} min | {n} मिनट | {n} ನಿಮಿಷ | ☐ |
| `eta.notYet` | Available from 90 minutes before pickup opens. | पिकअप शुरू होने से 90 मिनट पहले से उपलब्ध। | ಪಿಕಪ್ ಆರಂಭಕ್ಕೆ 90 ನಿಮಿಷ ಮೊದಲಿನಿಂದ ಲಭ್ಯ. | ☐ |
| `eta.privacy` | Your phone works out the time and shares only minutes, while this page is open. Your location is not sent or stored. | आपका फ़ोन समय निकालता है और इस पेज के खुले रहने तक केवल मिनट साझा करता है। आपकी लोकेशन न भेजी जाती है, न सहेजी जाती है। | ನಿಮ್ಮ ಫೋನ್ ಸಮಯವನ್ನು ಲೆಕ್ಕ ಹಾಕಿ, ಈ ಪುಟ ತೆರೆದಿರುವಾಗ ಮಾತ್ರ ನಿಮಿಷಗಳನ್ನು ಹಂಚುತ್ತದೆ. ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಕಳುಹಿಸುವುದೂ ಇಲ್ಲ, ಉಳಿಸುವುದೂ ಇಲ್ಲ. | ☐ |
| `eta.sharing` | Sharing: about {n} min | साझा हो रहा है: लगभग {n} मिनट | ಹಂಚಿಕೆ: ಸುಮಾರು {n} ನಿಮಿಷ | ☐ |
| `eta.stop` | Stop sharing | साझा करना बंद करें | ಹಂಚಿಕೆ ನಿಲ್ಲಿಸಿ | ☐ |
| `eta.title` | I'm on my way | मैं आ रहा/रही हूँ | ನಾನು ಬರುತ್ತಿದ್ದೇನೆ | ☐ |
| `eta.updated` | Updated {s}s ago | {s} सेकंड पहले अपडेट हुआ | {s} ಸೆಕೆಂಡ್ ಹಿಂದೆ ನವೀಕರಿಸಲಾಗಿದೆ | ☐ |
| `eta.useLocation` | Estimate from my location | मेरी लोकेशन से अनुमान लगाएँ | ನನ್ನ ಸ್ಥಳದಿಂದ ಅಂದಾಜಿಸಿ | ☐ |
| `eta.vendor` | On the way · ~{n} min | रास्ते में · ~{n} मिनट | ದಾರಿಯಲ್ಲಿ · ~{n} ನಿಮಿಷ | ☐ |
| `eta.vendorStale` | On the way · ~{n} min (last updated {m} min ago) | रास्ते में · ~{n} मिनट (आख़िरी अपडेट {m} मिनट पहले) | ದಾರಿಯಲ್ಲಿ · ~{n} ನಿಮಿಷ (ಕೊನೆಯ ನವೀಕರಣ {m} ನಿಮಿಷ ಹಿಂದೆ) | ☐ |

## follow

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `follow.emptyBody` | Follow restaurants from a listing page and we'll tell you when they post. | लिस्टिंग पेज से रेस्तरां को फ़ॉलो करें, जब वे कुछ डालेंगे तो हम आपको बताएँगे। | ಲಿಸ್ಟಿಂಗ್ ಪುಟದಿಂದ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳನ್ನು ಫಾಲೋ ಮಾಡಿ, ಅವರು ಹೊಸದಾಗಿ ಹಾಕಿದಾಗ ನಾವು ತಿಳಿಸುತ್ತೇವೆ. | ☐ |
| `follow.emptyTitle` | You aren't following anyone yet | आप अभी किसी को फ़ॉलो नहीं कर रहे | ನೀವು ಇನ್ನೂ ಯಾರನ್ನೂ ಫಾಲೋ ಮಾಡುತ್ತಿಲ್ಲ | ☐ |
| `follow.follow` | Follow | फ़ॉलो करें | ಫಾಲೋ ಮಾಡಿ | ☐ |
| `follow.followAria` | Follow this restaurant | इस रेस्तरां को फ़ॉलो करें | ಈ ರೆಸ್ಟೋರೆಂಟ್ ಅನ್ನು ಫಾಲೋ ಮಾಡಿ | ☐ |
| `follow.following` | Following | फ़ॉलो कर रहे हैं | ಫಾಲೋ ಮಾಡುತ್ತಿದ್ದೀರಿ | ☐ |
| `follow.hint` | Get an alert when this restaurant lists food within 10 km. | यह रेस्तरां 10 किमी के भीतर खाना लिस्ट करे तो आपको सूचना मिलेगी। | ಈ ರೆಸ್ಟೋರೆಂಟ್ 10 ಕಿಮೀ ಒಳಗೆ ಆಹಾರ ಪಟ್ಟಿ ಮಾಡಿದಾಗ ನಿಮಗೆ ಅಲರ್ಟ್ ಸಿಗುತ್ತದೆ. | ☐ |
| `follow.live` | {n} live now | {n} अभी चालू | {n} ಈಗ ಲೈವ್ ಆಗಿವೆ | ☐ |
| `follow.none` | nothing live right now | अभी कुछ चालू नहीं | ಈಗ ಯಾವುದೂ ಲೈವ್ ಇಲ್ಲ | ☐ |
| `follow.title` | FOLLOWING | फ़ॉलो किए हुए | ಫಾಲೋ ಮಾಡಿದವರು | ☐ |
| `follow.unfollow` | Unfollow | फ़ॉलो हटाएँ | ಅನ್‌ಫಾಲೋ ಮಾಡಿ | ☐ |
| `follow.unfollowAria` | Unfollow this restaurant | इस रेस्तरां को फ़ॉलो करना बंद करें | ಈ ರೆಸ್ಟೋರೆಂಟ್ ಅನ್‌ಫಾಲೋ ಮಾಡಿ | ☐ |

## footer

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `footer.demoNote` | Demo build: all restaurants, NGOs, ratings and approvals are fictional; payments are simulated or Razorpay TEST mode. Impact counts treat one listed unit as one meal and count only completed handovers. | डेमो संस्करण: सभी रेस्तराँ, एनजीओ, रेटिंग और अनुमोदन काल्पनिक हैं; भुगतान नकली हैं या Razorpay TEST मोड में। प्रभाव की गिनती में एक लिस्ट की गई इकाई को एक भोजन माना जाता है और केवल पूरे हुए हैंडओवर गिने जाते हैं। | ಡೆಮೊ ಆವೃತ್ತಿ: ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು, ಎನ್‌ಜಿಒಗಳು, ರೇಟಿಂಗ್‌ಗಳು ಮತ್ತು ಅನುಮೋದನೆಗಳು ಕಾಲ್ಪನಿಕ; ಪಾವತಿಗಳು ನಕಲಿ ಅಥವಾ Razorpay TEST ಮೋಡ್‌ನಲ್ಲಿವೆ. ಪರಿಣಾಮದ ಲೆಕ್ಕದಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಿದ ಒಂದು ಘಟಕವನ್ನು ಒಂದು ಊಟವೆಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಪೂರ್ಣಗೊಂಡ ಹಸ್ತಾಂತರಗಳನ್ನು ಮಾತ್ರ ಎಣಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `footer.tagline` | RESCUING GOOD FOOD, REDUCING WASTE, AND MAKING EVERY MEAL COUNT. · EST. 2026 | अच्छा खाना बचाएँ, बर्बादी घटाएँ, हर निवाले को सार्थक बनाएँ। · स्थापना 2026 | ಒಳ್ಳೆಯ ಆಹಾರ ಉಳಿಸಿ, ವ್ಯರ್ಥ ಕಡಿಮೆ ಮಾಡಿ, ಪ್ರತಿ ಊಟಕ್ಕೂ ಅರ್ಥ ತನ್ನಿ. · ಸ್ಥಾಪನೆ 2026 | ☐ |

## header

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `header.account` | Account | खाता | ಖಾತೆ | ☐ |
| `header.demoBanner` | DEMO MODE · fictional businesses · simulated payments | डेमो मोड · काल्पनिक व्यवसाय · नकली भुगतान | ಡೆಮೊ ಮೋಡ್ · ಕಾಲ್ಪನಿಕ ವ್ಯವಹಾರಗಳು · ನಕಲಿ ಪಾವತಿಗಳು | ☐ |
| `header.demoClock` | Demo clock: | डेमो घड़ी: | ಡೆಮೊ ಗಡಿಯಾರ: | ☐ |
| `header.demoTools` | Demo tools | डेमो टूल | ಡೆಮೊ ಸಾಧನಗಳು | ☐ |
| `header.home` | SAVE A PLATE home | SAVE A PLATE होम | SAVE A PLATE ಮುಖಪುಟ | ☐ |
| `header.main` | Main | मुख्य | ಮುಖ್ಯ | ☐ |
| `header.menu` | Menu | मेन्यू | ಮೆನು | ☐ |
| `header.myAccount` | My account | मेरा खाता | ನನ್ನ ಖಾತೆ | ☐ |
| `header.notif` | Notifications | सूचनाएँ | ಅಧಿಸೂಚನೆಗಳು | ☐ |
| `header.notifNone` | Nothing yet. | अभी कुछ नहीं। | ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. | ☐ |
| `header.notifTitle` | Notifications (in-app) | सूचनाएँ (ऐप में) | ಅಧಿಸೂಚನೆಗಳು (ಆ್ಯಪ್‌ನಲ್ಲಿ) | ☐ |
| `header.notifUnread` | Notifications, {n} unread | सूचनाएँ, {n} अनपढ़ी | ಅಧಿಸೂಚನೆಗಳು, {n} ಓದದಿರುವುದು | ☐ |
| `header.plus15` | +15 min | +15 मिनट | +15 ನಿಮಿ | ☐ |
| `header.plus1h` | +1 h | +1 घंटा | +1 ಗಂ | ☐ |
| `header.realTime` | Real time | असली समय | ನಿಜವಾದ ಸಮಯ | ☐ |
| `header.resetConfirm` | Reset all demo data? | सारा डेमो डेटा रीसेट करें? | ಎಲ್ಲಾ ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಬೇಕೇ? | ☐ |
| `header.resetData` | Reset demo data | डेमो डेटा रीसेट करें | ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ | ☐ |
| `header.role.admin` | Admin | एडमिन | ಅಡ್ಮಿನ್ | ☐ |
| `header.role.customer` | Customer | ग्राहक | ಗ್ರಾಹಕ | ☐ |
| `header.role.ngo` | Charity | संस्था | ಸಂಸ್ಥೆ | ☐ |
| `header.role.vendor` | Vendor | वेंडर | ವೆಂಡರ್ | ☐ |
| `header.serverTime` | Server time {time} IST | सर्वर समय {time} IST | ಸರ್ವರ್ ಸಮಯ {time} IST | ☐ |
| `header.signIn` | Sign in | साइन इन | ಸೈನ್ ಇನ್ | ☐ |
| `header.switchRole` | Switch role | भूमिका बदलें | ಪಾತ್ರ ಬದಲಿಸಿ | ☐ |

## hood

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `hood.HSR Layout` | HSR Layout | एचएसआर लेआउट | ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್ | ☐ |
| `hood.Indiranagar` | Indiranagar | इंदिरानगर | ಇಂದಿರಾನಗರ | ☐ |
| `hood.Jayanagar` | Jayanagar | जयनगर | ಜಯನಗರ | ☐ |
| `hood.Koramangala` | Koramangala | कोरमंगला | ಕೋರಮಂಗಲ | ☐ |
| `hood.Whitefield` | Whitefield | व्हाइटफ़ील्ड | ವೈಟ್‌ಫೀಲ್ಡ್ | ☐ |

## impact

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `impact.badge.first_rescue.hint` | Pick up your first order | अपना पहला ऑर्डर लें | ನಿಮ್ಮ ಮೊದಲ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಿ | ☐ |
| `impact.badge.first_rescue.label` | First rescue | पहला बचाव | ಮೊದಲ ಉಳಿತಾಯ | ☐ |
| `impact.badge.five_rescues.hint` | 5 rescues | 5 बचाव | 5 ಉಳಿತಾಯಗಳು | ☐ |
| `impact.badge.five_rescues.label` | Plate Saver | प्लेट सेवर | ಪ್ಲೇಟ್ ಸೇವರ್ | ☐ |
| `impact.badge.saved_500.hint` | Save ₹500 vs. original prices | असली कीमत के मुकाबले ₹500 बचाएँ | ಮೂಲ ಬೆಲೆಗಳಿಗೆ ಹೋಲಿಸಿದರೆ ₹500 ಉಳಿಸಿ | ☐ |
| `impact.badge.saved_500.label` | ₹500 saved | ₹500 बचाए | ₹500 ಉಳಿತಾಯ | ☐ |
| `impact.badge.streak_2.hint` | Rescue in 2 weeks in a row | लगातार 2 हफ़्ते खाना बचाएँ | ಸತತ 2 ವಾರ ಆಹಾರ ಉಳಿಸಿ | ☐ |
| `impact.badge.streak_2.label` | On a roll | लगातार जारी | ಸತತವಾಗಿ ಮುಂದುವರಿದಿದೆ | ☐ |
| `impact.badge.ten_rescues.hint` | 10 rescues | 10 बचाव | 10 ಉಳಿತಾಯಗಳು | ☐ |
| `impact.badge.ten_rescues.label` | Food Hero | फ़ूड हीरो | ಫುಡ್ ಹೀರೋ | ☐ |
| `impact.badges` | Badges | बैज | ಬ್ಯಾಡ್ಜ್‌ಗಳು | ☐ |
| `impact.best_one` | Best: {n} week | सबसे अच्छा: {n} हफ़्ता | ಅತ್ಯುತ್ತಮ: {n} ವಾರ | ☐ |
| `impact.best_other` | Best: {n} weeks | सबसे अच्छा: {n} हफ़्ते | ಅತ್ಯುತ್ತಮ: {n} ವಾರಗಳು | ☐ |
| `impact.co2` | kg CO₂e avoided | किलो CO₂e उत्सर्जन से बचाव | ಕೆಜಿ CO₂e ತಪ್ಪಿಸಲಾಗಿದೆ | ☐ |
| `impact.earned` | Earned | मिल गया | ಗಳಿಸಿದ್ದು | ☐ |
| `impact.emptyBody` | Pick up your first order and your impact shows up here. | अपना पहला ऑर्डर ले लें, फिर आपका असर यहाँ दिखेगा। | ನಿಮ್ಮ ಮೊದಲ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಿ, ನಿಮ್ಮ ಪರಿಣಾಮ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `impact.emptyTitle` | No rescues yet | अभी तक कुछ नहीं बचाया | ಇನ್ನೂ ಏನನ್ನೂ ಉಳಿಸಿಲ್ಲ | ☐ |
| `impact.kg` | kg food rescued | किलो खाना बचाया | ಕೆಜಿ ಆಹಾರ ಉಳಿಸಲಾಗಿದೆ | ☐ |
| `impact.meals` | meals rescued | बचाए गए भोजन | ಉಳಿಸಿದ ಊಟಗಳು | ☐ |
| `impact.method` | Estimate: 1 meal ≈ {kg} kg of food; 1 kg of food ≈ {co2} kg CO₂e. | अनुमान: 1 भोजन ≈ {kg} किलो खाना; 1 किलो खाना ≈ {co2} किलो CO₂e। | ಅಂದಾಜು: 1 ಊಟ ≈ {kg} ಕೆಜಿ ಆಹಾರ; 1 ಕೆಜಿ ಆಹಾರ ≈ {co2} ಕೆಜಿ CO₂e. | ☐ |
| `impact.noStreak` | No streak yet | अभी कोई लगातार कड़ी नहीं | ಇನ್ನೂ ಸತತ ಸರಣಿ ಇಲ್ಲ | ☐ |
| `impact.saved` | saved vs. original price | असली कीमत के मुकाबले बचत | ಮೂಲ ಬೆಲೆಗೆ ಹೋಲಿಸಿದರೆ ಉಳಿತಾಯ | ☐ |
| `impact.streak` | {n}-week streak | {n} हफ़्तों की लगातार कड़ी | {n} ವಾರಗಳ ಸತತ ಸರಣಿ | ☐ |
| `impact.title` | Your impact | आपका असर | ನಿಮ್ಮ ಪರಿಣಾಮ | ☐ |

## kitchen

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `kitchen.add` | Add to cart | कार्ट में जोड़ें | ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ | ☐ |
| `kitchen.added` | Added to cart | कार्ट में जोड़ा गया | ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ | ☐ |
| `kitchen.anim.off` | Animations off | एनिमेशन बंद | ಅನಿಮೇಷನ್ ಆಫ್ | ☐ |
| `kitchen.anim.on` | Walk the kitchen | रसोई में घूमें | ಅಡುಗೆಮನೆಯಲ್ಲಿ ನಡೆಯಿರಿ | ☐ |
| `kitchen.backOutlets` | Back to outlets | आउटलेट पर वापस जाएँ | ಔಟ್‌ಲೆಟ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `kitchen.board.orders` | Live orders | लाइव ऑर्डर | ಲೈವ್ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `kitchen.cart` | Cart | कार्ट | ಕಾರ್ಟ್ | ☐ |
| `kitchen.cart.empty` | Nothing yet. Tap a dish. | अभी कुछ नहीं। किसी डिश को छुएँ। | ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. ಖಾದ್ಯವನ್ನು ಒತ್ತಿ. | ☐ |
| `kitchen.cart.open` | View cart | कार्ट देखें | ಕಾರ್ಟ್ ನೋಡಿ | ☐ |
| `kitchen.cart.summary` | {dishes} dishes · {qty} portions | {dishes} डिश · {qty} पोर्शन | {dishes} ಖಾದ್ಯ · {qty} ಭಾಗ | ☐ |
| `kitchen.cart.title` | Your cart | आपका कार्ट | ನಿಮ್ಮ ಕಾರ್ಟ್ | ☐ |
| `kitchen.close` | Close | बंद करें | ಮುಚ್ಚಿ | ☐ |
| `kitchen.contains` | Contains (tap to change) | इसमें है (बदलने के लिए छुएँ) | ಇದರಲ್ಲಿ ಇದೆ (ಬದಲಿಸಲು ಒತ್ತಿ) | ☐ |
| `kitchen.credits` | Photo credits | फ़ोटो श्रेय | ಫೋಟೋ ಕ್ರೆಡಿಟ್‌ಗಳು | ☐ |
| `kitchen.credits.intro` | These demo photos were generated with Google Gemini. A restaurant's own photos replace them. | ये डेमो फ़ोटो Google Gemini से बनाई गई हैं। रेस्तरां की अपनी फ़ोटो इनकी जगह लेंगी। | ಈ ಡೆಮೊ ಫೋಟೋಗಳನ್ನು Google Gemini ಮೂಲಕ ರಚಿಸಲಾಗಿದೆ. ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸ್ವಂತ ಫೋಟೋಗಳು ಇವನ್ನು ಬದಲಾಯಿಸುತ್ತವೆ. | ☐ |
| `kitchen.dash.back` | Back to restaurants (test) | रेस्तरां पर वापस जाएँ (टेस्ट) | ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ (ಟೆಸ್ಟ್) | ☐ |
| `kitchen.dashboard` | See live orders and units left | लाइव ऑर्डर और बचे यूनिट देखें | ಲೈವ್ ಆರ್ಡರ್ ಮತ್ತು ಉಳಿದ ಯೂನಿಟ್ ನೋಡಿ | ☐ |
| `kitchen.dish.brisketSmash.about` | A pickled-onion smash patty topped with BBQ braised brisket, American cheese and smash sauce. | अचारी प्याज़ वाली स्मैश पैटी पर BBQ में धीमी आँच पर पका ब्रिस्केट, अमेरिकन चीज़ और स्मैश सॉस। | ಉಪ್ಪಿನಕಾಯಿ ಈರುಳ್ಳಿಯ ಸ್ಮ್ಯಾಶ್ ಪ್ಯಾಟಿಯ ಮೇಲೆ BBQ ಯಲ್ಲಿ ನಿಧಾನವಾಗಿ ಬೇಯಿಸಿದ ಬ್ರಿಸ್ಕೆಟ್, ಅಮೆರಿಕನ್ ಚೀಸ್ ಮತ್ತು ಸ್ಮ್ಯಾಶ್ ಸಾಸ್. | ☐ |
| `kitchen.dish.brisketSmash.name` | 8 Hr Braised Brisket | 8 घंटे ब्रेज़्ड ब्रिस्केट बर्गर | 8 ಗಂಟೆಯ ಬ್ರೇಸ್ಡ್ ಬ್ರಿಸ್ಕೆಟ್ ಬರ್ಗರ್ | ☐ |
| `kitchen.dish.chickenCafreal.about` | Goan-style cafreal chicken, confit garlic, red onion, sun-dried tomato and mozzarella. 8-inch. | गोवा-स्टाइल कैफ़्रील चिकन, कॉन्फ़ित लहसुन, लाल प्याज़, सन-ड्राइड टमाटर और मोज़रेला। 8 इंच। | ಗೋವಾ ಶೈಲಿಯ ಕ್ಯಾಫ್ರೀಲ್ ಚಿಕನ್, ಕಾನ್ಫಿ ಬೆಳ್ಳುಳ್ಳಿ, ಕೆಂಪು ಈರುಳ್ಳಿ, ಒಣಗಿದ ಟೊಮೆಟೊ ಮತ್ತು ಮೊಝರೆಲ್ಲಾ. 8 ಇಂಚು. | ☐ |
| `kitchen.dish.chickenCafreal.name` | Spicy Chicken Cafreal | स्पाइसी चिकन कैफ़्रील | ಸ್ಪೈಸಿ ಚಿಕನ್ ಕ್ಯಾಫ್ರೀಲ್ | ☐ |
| `kitchen.dish.chilliCheeseSmash.about` | Two smash patties under chilli cheese sauce, American cheese, homemade chilli sofrito and smash sauce. | चिली चीज़ सॉस में डूबी दो स्मैश पैटी, अमेरिकन चीज़, घर की बनी चिली सोफ्रिटो और स्मैश सॉस। | ಚಿಲ್ಲಿ ಚೀಸ್ ಸಾಸ್‌ನಲ್ಲಿ ಮುಳುಗಿದ ಎರಡು ಸ್ಮ್ಯಾಶ್ ಪ್ಯಾಟಿ, ಅಮೆರಿಕನ್ ಚೀಸ್, ಮನೆಯಲ್ಲೇ ಮಾಡಿದ ಚಿಲ್ಲಿ ಸೊಫ್ರಿಟೊ ಮತ್ತು ಸ್ಮ್ಯಾಶ್ ಸಾಸ್. | ☐ |
| `kitchen.dish.chilliCheeseSmash.name` | Chilli Cheese Smash | Chilli Cheese Smash बर्गर | ಚಿಲ್ಲಿ ಚೀಸ್ ಸ್ಮ್ಯಾಶ್ ಬರ್ಗರ್ | ☐ |
| `kitchen.dish.colette.about` | Roasted mushrooms, ratatouille and fresh basil pesto. | भुने मशरूम, रैटटुई और ताज़ा बेसिल पेस्टो। | ಹುರಿದ ಅಣಬೆ, ರ್ಯಾಟಟೂಯಿ ಮತ್ತು ತಾಜಾ ಬೇಸಿಲ್ ಪೆಸ್ಟೊ. | ☐ |
| `kitchen.dish.colette.name` | Colette panini | Colette पैनिनी | Colette ಪ್ಯಾನಿನಿ | ☐ |
| `kitchen.dish.fourCheese.about` | Fior di latte mozzarella, jalapeño, a splash of smoked blue cheese, feta and parmesan. 8-inch. | फ़ियोर दी लाटे मोज़रेला, हलापीन्यो, स्मोक्ड ब्लू चीज़ की छींट, फ़ेटा और परमेसन। 8 इंच। | ಫಿಯೋರ್ ದಿ ಲಾಟೆ ಮೊಝರೆಲ್ಲಾ, ಹಲಪೀನೊ, ಸ್ವಲ್ಪ ಸ್ಮೋಕ್ಡ್ ಬ್ಲೂ ಚೀಸ್, ಫೆಟಾ ಮತ್ತು ಪರ್ಮೆಸಾನ್. 8 ಇಂಚು. | ☐ |
| `kitchen.dish.fourCheese.name` | Four Cheese | फ़ोर चीज़ | ಫೋರ್ ಚೀಸ್ | ☐ |
| `kitchen.dish.lambPepp.about` | Pepperoni (pork), crumbled lamb, onion, jalapeño and mozzarella. The one to try. 8-inch. | पेपरोनी (पोर्क), कीमा किया हुआ मटन, प्याज़, हलापीन्यो और मोज़रेला। ज़रूर चखने वाला। 8 इंच। | ಪೆಪ್ಪೆರೋನಿ (ಹಂದಿ), ಪುಡಿ ಮಾಡಿದ ಕುರಿ ಮಾಂಸ, ಈರುಳ್ಳಿ, ಹಲಪೀನೊ ಮತ್ತು ಮೊಝರೆಲ್ಲಾ. ಖಂಡಿತ ಸವಿಯಬೇಕಾದದ್ದು. 8 ಇಂಚು. | ☐ |
| `kitchen.dish.lambPepp.name` | Lamb and Pepp Pizza | लैम्ब एंड पेप पिज़्ज़ा | ಲ್ಯಾಮ್ ಅಂಡ್ ಪೆಪ್ ಪಿಜ್ಜಾ | ☐ |
| `kitchen.dish.laura.about` | Fresh mozzarella, sun-dried tomatoes and creamy basil pesto. | ताज़ा मोज़ारेला, सन-ड्राइड टमाटर और मलाईदार बेसिल पेस्टो। | ತಾಜಾ ಮೊಝ್ಝರೆಲ್ಲಾ, ಒಣಗಿದ ಟೊಮೆಟೊ ಮತ್ತು ಕೆನೆಯಂತಹ ಬೇಸಿಲ್ ಪೆಸ್ಟೊ. | ☐ |
| `kitchen.dish.laura.name` | Laura panini | Laura पैनिनी | Laura ಪ್ಯಾನಿನಿ | ☐ |
| `kitchen.dish.macCheese.about` | Creamy macaroni in a saucy cheddar cheese sauce. | गाढ़े चेडर चीज़ सॉस में मलाईदार मैक्रोनी। | ದಪ್ಪ ಚೆಡ್ಡರ್ ಚೀಸ್ ಸಾಸ್‌ನಲ್ಲಿ ಕೆನೆಯಂತಹ ಮ್ಯಾಕರೋನಿ. | ☐ |
| `kitchen.dish.macCheese.name` | Mac & Cheese | मैक एंड चीज़ | ಮ್ಯಾಕ್ ಅಂಡ್ ಚೀಸ್ | ☐ |
| `kitchen.dish.margherita.about` | Fior di latte mozzarella, San Marzano tomato sauce and basil on wood-fired sourdough. 8-inch. | वुड-फ़ायर्ड सावरडो पर फ़ियोर दी लाटे मोज़रेला, सैन मार्ज़ानो टमाटर सॉस और तुलसी। 8 इंच। | ಕಟ್ಟಿಗೆ ಒಲೆಯಲ್ಲಿ ಬೇಯಿಸಿದ ಸೋರ್‌ಡೋ ಮೇಲೆ ಫಿಯೋರ್ ದಿ ಲಾಟೆ ಮೊಝರೆಲ್ಲಾ, ಸ್ಯಾನ್ ಮಾರ್ಜಾನೊ ಟೊಮೆಟೊ ಸಾಸ್ ಮತ್ತು ತುಳಸಿ. 8 ಇಂಚು. | ☐ |
| `kitchen.dish.margherita.name` | Italian Margherita | इटैलियन मार्गरीटा | ಇಟಾಲಿಯನ್ ಮಾರ್ಗರಿಟಾ | ☐ |
| `kitchen.dish.mathieu.about` | Chicken dipped in french gravy, onion rings, lettuce, sliced onions and garlic aioli. | फ्रेंच ग्रेवी में डुबोया चिकन, प्याज़ के रिंग, लेट्यूस, कटे प्याज़ और लहसुन एयोली। | ಫ್ರೆಂಚ್ ಗ್ರೇವಿಯಲ್ಲಿ ಅದ್ದಿದ ಚಿಕನ್, ಈರುಳ್ಳಿ ರಿಂಗ್, ಲೆಟ್ಯೂಸ್, ಹೆಚ್ಚಿದ ಈರುಳ್ಳಿ ಮತ್ತು ಬೆಳ್ಳುಳ್ಳಿ ಏಯೋಲಿ. | ☐ |
| `kitchen.dish.mathieu.name` | Mathieu panini | Mathieu पैनिनी | Mathieu ಪ್ಯಾನಿನಿ | ☐ |
| `kitchen.dish.nashvilleChicken.about` | Nashville-spiced fried chicken dipped in hot oil, chilli sofrito, pickles and garlic aioli. | नैशविल मसालों वाला कुरकुरा फ्राइड चिकन, गर्म तेल में डुबोया हुआ, चिली सोफ्रिटो, पिकल्स और गार्लिक आयोली के साथ। | ನ್ಯಾಶ್ವಿಲ್ ಮಸಾಲೆಯ ಗರಿಗರಿ ಫ್ರೈಡ್ ಚಿಕನ್, ಬಿಸಿ ಎಣ್ಣೆಯಲ್ಲಿ ಅದ್ದಿದ್ದು, ಚಿಲ್ಲಿ ಸೊಫ್ರಿಟೊ, ಪಿಕಲ್ಸ್ ಮತ್ತು ಗಾರ್ಲಿಕ್ ಆಯೋಲಿ. | ☐ |
| `kitchen.dish.nashvilleChicken.name` | Nashville Chicken | Nashville चिकन बर्गर | ನ್ಯಾಶ್ವಿಲ್ ಚಿಕನ್ ಬರ್ಗರ್ | ☐ |
| `kitchen.dish.ogSmash.about` | Two smash patties, double American cheese, pickles, white onions and mustard. | दो स्मैश पैटी, डबल अमेरिकन चीज़, पिकल्स, सफ़ेद प्याज़ और सरसों। | ಎರಡು ಸ್ಮ್ಯಾಶ್ ಪ್ಯಾಟಿ, ಡಬಲ್ ಅಮೆರಿಕನ್ ಚೀಸ್, ಪಿಕಲ್ಸ್, ಬಿಳಿ ಈರುಳ್ಳಿ ಮತ್ತು ಸಾಸಿವೆ. | ☐ |
| `kitchen.dish.ogSmash.name` | OG Smash | OG Smash बर्गर | OG ಸ್ಮ್ಯಾಶ್ ಬರ್ಗರ್ | ☐ |
| `kitchen.dish.oklahomaSmash.about` | Two white-onion smash patties, American cheese, chimichurri, pickles, lettuce and smash sauce. | प्याज़ वाली दो स्मैश पैटी, अमेरिकन चीज़, चिमिचुरी, पिकल्स, लेट्यूस और स्मैश सॉस। | ಈರುಳ್ಳಿ ಸೇರಿಸಿದ ಎರಡು ಸ್ಮ್ಯಾಶ್ ಪ್ಯಾಟಿ, ಅಮೆರಿಕನ್ ಚೀಸ್, ಚಿಮಿಚುರಿ, ಪಿಕಲ್ಸ್, ಲೆಟ್ಯೂಸ್ ಮತ್ತು ಸ್ಮ್ಯಾಶ್ ಸಾಸ್. | ☐ |
| `kitchen.dish.oklahomaSmash.name` | Oklahoma Smash | Oklahoma Smash बर्गर | ಒಕ್ಲಹೋಮ ಸ್ಮ್ಯಾಶ್ ಬರ್ಗರ್ | ☐ |
| `kitchen.dish.periPeri.about` | Peri-peri chicken, fresh mozzarella, sliced onions, lettuce and garlic aioli. | पेरी-पेरी चिकन, ताज़ा मोज़ारेला, कटे प्याज़, लेट्यूस और लहसुन एयोली। | ಪೆರಿ-ಪೆರಿ ಚಿಕನ್, ತಾಜಾ ಮೊಝ್ಝರೆಲ್ಲಾ, ಹೆಚ್ಚಿದ ಈರುಳ್ಳಿ, ಲೆಟ್ಯೂಸ್ ಮತ್ತು ಬೆಳ್ಳುಳ್ಳಿ ಏಯೋಲಿ. | ☐ |
| `kitchen.dish.periPeri.name` | Peri-Peri Chicken & Mozzarella wrap | पेरी-पेरी चिकन और मोज़ारेला रैप | ಪೆರಿ-ಪೆರಿ ಚಿಕನ್ ಮತ್ತು ಮೊಝ್ಝರೆಲ್ಲಾ ರ‍್ಯಾಪ್ | ☐ |
| `kitchen.dish.popoLasagna.about` | Handmade pasta sheets layered with roasted vegetables, pomodoro sauce and grated parmesan. | हाथ से बनी पास्ता शीट्स की परतें, भुनी सब्ज़ियाँ, पोमोदोरो सॉस और कद्दूकस किया परमेसन। | ಕೈಯಿಂದ ಮಾಡಿದ ಪಾಸ್ತಾ ಹಾಳೆಗಳ ಪದರಗಳು, ಹುರಿದ ತರಕಾರಿಗಳು, ಪೊಮೊಡೊರೊ ಸಾಸ್ ಮತ್ತು ತುರಿದ ಪರ್ಮೆಸಾನ್. | ☐ |
| `kitchen.dish.popoLasagna.name` | Popo's Lasagna | पोपो'ज़ लज़ान्या | ಪೋಪೋಸ್ ಲಸಾನ್ಯ | ☐ |
| `kitchen.dish.stuffedGarlicBread.about` | Sourdough filled with caramelised onion and mozzarella, with garlic aioli (the dip has egg; an eggless dip is on request). | कैरामलाइज़्ड प्याज़ और मोज़रेला से भरी सावरडो ब्रेड, साथ में गार्लिक एयोली (डिप में अंडा है; बिना अंडे का डिप माँगने पर)। | ಕ್ಯಾರಮೆಲೈಸ್ ಮಾಡಿದ ಈರುಳ್ಳಿ ಮತ್ತು ಮೊಝರೆಲ್ಲಾ ತುಂಬಿದ ಸೋರ್‌ಡೋ, ಜೊತೆಗೆ ಗಾರ್ಲಿಕ್ ಐಯೋಲಿ (ಡಿಪ್‌ನಲ್ಲಿ ಮೊಟ್ಟೆ ಇದೆ; ಮೊಟ್ಟೆ ಇಲ್ಲದ ಡಿಪ್ ಕೇಳಿದರೆ ಸಿಗುತ್ತದೆ). | ☐ |
| `kitchen.dish.stuffedGarlicBread.name` | Classic Stuffed Garlic Bread | क्लासिक स्टफ्ड गार्लिक ब्रेड | ಕ್ಲಾಸಿಕ್ ಸ್ಟಫ್ಡ್ ಗಾರ್ಲಿಕ್ ಬ್ರೆಡ್ | ☐ |
| `kitchen.dish.truffleFries.about` | Crispy fries with truffle mayo, parmesan and parsley. | कुरकुरे फ्राइज़ पर ट्रफल मेयो, परमेसन और पार्सले। | ಗರಿಗರಿ ಫ್ರೈಸ್ ಮೇಲೆ ಟ್ರಫಲ್ ಮೇಯೋ, ಪರ್ಮೆಸಾನ್ ಮತ್ತು ಪಾರ್ಸ್ಲಿ. | ☐ |
| `kitchen.dish.truffleFries.name` | Truffle Fries | ट्रफल फ्राइज़ | ಟ್ರಫಲ್ ಫ್ರೈಸ್ | ☐ |
| `kitchen.dish.truffledFunghi.about` | Roasted button and oyster mushrooms, caramelised onion, red paprika, truffle oil and mozzarella. 8-inch. | भुने बटन और ऑयस्टर मशरूम, कैरामलाइज़्ड प्याज़, लाल पैपरिका, ट्रफल ऑयल और मोज़रेला। 8 इंच। | ಹುರಿದ ಬಟನ್ ಮತ್ತು ಆಯ್ಸ್ಟರ್ ಅಣಬೆ, ಕ್ಯಾರಮೆಲೈಸ್ ಮಾಡಿದ ಈರುಳ್ಳಿ, ಕೆಂಪು ಪ್ಯಾಪ್ರಿಕಾ, ಟ್ರಫಲ್ ಎಣ್ಣೆ ಮತ್ತು ಮೊಝರೆಲ್ಲಾ. 8 ಇಂಚು. | ☐ |
| `kitchen.dish.truffledFunghi.name` | Truffled Funghi Misti | ट्रफल्ड फ़ंघी मिस्टी | ಟ್ರಫಲ್ಡ್ ಫಂಗಿ ಮಿಸ್ಟಿ | ☐ |
| `kitchen.dish.vegWrap.about` | Ratatouille, mozzarella, jalapeño, lettuce and olive tapenade. | रैटटुई, मोज़ारेला, जलापेनो, लेट्यूस और ऑलिव टैपेनेड। | ರ್ಯಾಟಟೂಯಿ, ಮೊಝ್ಝರೆಲ್ಲಾ, ಹಲಪೆನೊ, ಲೆಟ್ಯೂಸ್ ಮತ್ತು ಆಲಿವ್ ಟ್ಯಾಪೆನೇಡ್. | ☐ |
| `kitchen.dish.vegWrap.name` | Roasted Veggies & Mozzarella wrap | रोस्टेड सब्ज़ियाँ और मोज़ारेला रैप | ರೋಸ್ಟೆಡ್ ತರಕಾರಿ ಮತ್ತು ಮೊಝ್ಝರೆಲ್ಲಾ ರ‍್ಯಾಪ್ | ☐ |
| `kitchen.done` | Merci! Your food is live. | धन्यवाद! आपका खाना लाइव है। | ಧನ್ಯವಾದ! ನಿಮ್ಮ ಆಹಾರ ಲೈವ್ ಆಗಿದೆ. | ☐ |
| `kitchen.doneBody` | Now visible to customers and charities: {n}. | {n} लिस्टिंग अब ग्राहकों और चैरिटी को दिख रही हैं। | {n} ಪಟ್ಟಿಗಳು ಈಗ ಗ್ರಾಹಕರು ಮತ್ತು ಚಾರಿಟಿಗಳಿಗೆ ಕಾಣಿಸುತ್ತಿವೆ. | ☐ |
| `kitchen.door.aria` | Door of {brand}. Push it open to walk into the kitchen. | {brand} का दरवाज़ा। रसोई में जाने के लिए इसे धकेलकर खोलें। | {brand} ಬಾಗಿಲು. ಅಡುಗೆಮನೆಗೆ ಹೋಗಲು ತಳ್ಳಿ ತೆರೆಯಿರಿ. | ☐ |
| `kitchen.door.enter` | Push to enter | धक्का देकर अंदर जाएँ | ತಳ್ಳಿ ಒಳಗೆ ಹೋಗಿ | ☐ |
| `kitchen.door.hint` | Press and push the door, or tap the button | दरवाज़े को दबाकर धकेलें, या बटन छुएँ | ಬಾಗಿಲನ್ನು ಒತ್ತಿ ತಳ್ಳಿ, ಅಥವಾ ಬಟನ್ ಒತ್ತಿ | ☐ |
| `kitchen.door.push` | PUSH | धकेलें | ತಳ್ಳಿ | ☐ |
| `kitchen.door.skip` | Skip | छोड़ें | ಬಿಟ್ಟುಬಿಡಿ | ☐ |
| `kitchen.exactTimes` | Pick exact times | सटीक समय चुनें | ನಿಖರ ಸಮಯ ಆರಿಸಿ | ☐ |
| `kitchen.failed` | Could not publish {name}: {error} | {name} प्रकाशित नहीं हो सका: {error} | {name} ಪ್ರಕಟಿಸಲಾಗಲಿಲ್ಲ: {error} | ☐ |
| `kitchen.hint.look` | Drag sideways to look around | इधर-उधर देखने के लिए साइड में खींचें | ಸುತ್ತಲೂ ನೋಡಲು ಪಕ್ಕಕ್ಕೆ ಎಳೆಯಿರಿ | ☐ |
| `kitchen.hint.walk` | Scroll or swipe to walk. Stop to look at a dish. | चलने के लिए स्क्रॉल या स्वाइप करें। किसी डिश को देखने के लिए रुकें। | ನಡೆಯಲು ಸ್ಕ್ರಾಲ್ ಅಥವಾ ಸ್ವೈಪ್ ಮಾಡಿ. ಖಾದ್ಯ ನೋಡಲು ನಿಲ್ಲಿ. | ☐ |
| `kitchen.hours` | {n} h | {n} घंटे | {n} ಗಂಟೆ | ☐ |
| `kitchen.howMany` | How many portions to list? | कितने पोर्शन लिस्ट करने हैं? | ಎಷ್ಟು ಭಾಗಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಬೇಕು? | ☐ |
| `kitchen.list.title` | Tonight's menu | आज रात का मेनू | ಇಂದು ರಾತ್ರಿಯ ಮೆನು | ☐ |
| `kitchen.listMore` | List another item | कोई और आइटम लिस्ट करें | ಇನ್ನೊಂದು ಐಟಂ ಪಟ್ಟಿ ಮಾಡಿ | ☐ |
| `kitchen.listMoreLeave` | Leave the kitchen to list another item? The cart here will be emptied. | दूसरा आइटम लिस्ट करने के लिए रसोई छोड़ें? यहाँ का कार्ट खाली हो जाएगा। | ಇನ್ನೊಂದು ಐಟಂ ಪಟ್ಟಿ ಮಾಡಲು ಅಡುಗೆಮನೆ ಬಿಡುವಿರಾ? ಇಲ್ಲಿನ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗುತ್ತದೆ. | ☐ |
| `kitchen.loading` | Warming up the kitchen… | रसोई गरम हो रही है… | ಅಡುಗೆಮನೆ ಬಿಸಿಯಾಗುತ್ತಿದೆ… | ☐ |
| `kitchen.look` | Look | देखें | ನೋಡಿ | ☐ |
| `kitchen.mustTry` | Must-try | ज़रूर चखें | ಖಂಡಿತ ಸವಿಯಿರಿ | ☐ |
| `kitchen.ngo.aria` | NGO only (free): {name} | सिर्फ़ NGO के लिए (मुफ़्त): {name} | NGO ಗಳಿಗೆ ಮಾತ್ರ (ಉಚಿತ): {name} | ☐ |
| `kitchen.ngo.done` | Listed for NGOs only: {n}. Customers cannot see these. | सिर्फ़ NGO के लिए लिस्ट किए गए: {n}। ग्राहकों को ये नहीं दिखते। | NGO ಗಳಿಗೆ ಮಾತ್ರ ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ: {n}. ಇವು ಗ್ರಾಹಕರಿಗೆ ಕಾಣಿಸುವುದಿಲ್ಲ. | ☐ |
| `kitchen.ngo.price` | Free for verified NGOs. Customers will not see it. | सत्यापित NGO के लिए मुफ़्त। ग्राहकों को नहीं दिखेगा। | ಪರಿಶೀಲಿತ NGO ಗಳಿಗೆ ಉಚಿತ. ಗ್ರಾಹಕರಿಗೆ ಕಾಣಿಸುವುದಿಲ್ಲ. | ☐ |
| `kitchen.ngo.toggle` | NGO only (free) | सिर्फ़ NGO के लिए (मुफ़्त) | NGO ಗಳಿಗೆ ಮಾತ್ರ (ಉಚಿತ) | ☐ |
| `kitchen.ngo.total` | {qty} portions free, for NGOs only | {qty} पोर्शन मुफ़्त, सिर्फ़ NGO के लिए | {qty} ಭಾಗ ಉಚಿತ, NGO ಗಳಿಗೆ ಮಾತ್ರ | ☐ |
| `kitchen.noWebgl` | This device cannot show the 3D kitchen, so here is the simple menu. | यह डिवाइस 3D रसोई नहीं दिखा सकता, इसलिए सरल मेनू दिखाया है। | ಈ ಸಾಧನ 3D ಅಡುಗೆಮನೆಯನ್ನು ತೋರಿಸಲಾಗದು, ಆದ್ದರಿಂದ ಸರಳ ಮೆನು ಇಲ್ಲಿದೆ. | ☐ |
| `kitchen.nonveg` | Non-vegetarian | मांसाहारी | ಮಾಂಸಾಹಾರಿ | ☐ |
| `kitchen.openFor` | Open for | खुला रहेगा | ತೆರೆದಿರುತ್ತದೆ | ☐ |
| `kitchen.out.add` | Add an outlet | आउटलेट जोड़ें | ಔಟ್‌ಲೆಟ್ ಸೇರಿಸಿ | ☐ |
| `kitchen.out.address` | Address | पता | ವಿಳಾಸ | ☐ |
| `kitchen.out.cancel` | Cancel | रद्द करें | ರದ್ದುಮಾಡಿ | ☐ |
| `kitchen.out.enter` | Enter kitchen | रसोई में जाएँ | ಅಡುಗೆಮನೆಗೆ ಹೋಗಿ | ☐ |
| `kitchen.out.hood` | Area | इलाका | ಪ್ರದೇಶ | ☐ |
| `kitchen.out.name` | Outlet name | आउटलेट का नाम | ಔಟ್‌ಲೆಟ್ ಹೆಸರು | ☐ |
| `kitchen.out.save` | Add this outlet | यह आउटलेट जोड़ें | ಈ ಔಟ್‌ಲೆಟ್ ಸೇರಿಸಿ | ☐ |
| `kitchen.out.stats` | {live} live · {units} units left | {live} लाइव · {units} यूनिट बचे | {live} ಲೈವ್ · {units} ಯೂನಿಟ್ ಉಳಿದಿವೆ | ☐ |
| `kitchen.out.waiting` | {n} orders waiting | {n} ऑर्डर इंतज़ार में | {n} ಆರ್ಡರ್‌ಗಳು ಕಾಯುತ್ತಿವೆ | ☐ |
| `kitchen.outlet` | Outlet | आउटलेट | ಔಟ್‌ಲೆಟ್ | ☐ |
| `kitchen.photo.count` | Photo {n} of {total} | फ़ोटो {n} / {total} | ಫೋಟೋ {n} / {total} | ☐ |
| `kitchen.photo.credit` | Photo: {author} · {license} | फ़ोटो: {author} · {license} | ಫೋಟೋ: {author} · {license} | ☐ |
| `kitchen.photo.next` | Next photo | अगली फ़ोटो | ಮುಂದಿನ ಫೋಟೋ | ☐ |
| `kitchen.photo.note` | AI-generated demo photo (Google Gemini), not this restaurant's own dish. | AI से बनी डेमो फ़ोटो (Google Gemini), इस रेस्तरां की अपनी डिश नहीं। | AI ಮೂಲಕ ರಚಿಸಿದ ಡೆಮೊ ಫೋಟೋ (Google Gemini), ಈ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸ್ವಂತ ಖಾದ್ಯವಲ್ಲ. | ☐ |
| `kitchen.photo.prev` | Previous photo | पिछली फ़ोटो | ಹಿಂದಿನ ಫೋಟೋ | ☐ |
| `kitchen.photo.tap` | Tap the photo for the next one | अगली फ़ोटो के लिए फ़ोटो को छुएँ | ಮುಂದಿನ ಫೋಟೋಗಾಗಿ ಫೋಟೋವನ್ನು ಒತ್ತಿ | ☐ |
| `kitchen.photos` | See photos ({n}) | फ़ोटो देखें ({n}) | ಫೋಟೋಗಳನ್ನು ನೋಡಿ ({n}) | ☐ |
| `kitchen.price.full` | Full ₹{price} | पूरा ₹{price} | ಪೂರ್ಣ ₹{price} | ☐ |
| `kitchen.price.half` | Half ₹{price} | आधा ₹{price} | ಅರ್ಧ ₹{price} | ☐ |
| `kitchen.publish` | Publish {n} dishes | {n} डिश प्रकाशित करें | {n} ಖಾದ್ಯಗಳನ್ನು ಪ್ರಕಟಿಸಿ | ☐ |
| `kitchen.publishing` | Publishing… | प्रकाशित हो रहा है… | ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `kitchen.qty.less` | Fewer | कम | ಕಡಿಮೆ | ☐ |
| `kitchen.qty.more` | More | ज़्यादा | ಹೆಚ್ಚು | ☐ |
| `kitchen.remove` | Remove | हटाएँ | ತೆಗೆದುಹಾಕಿ | ☐ |
| `kitchen.rescue` | Rescue price ₹{price} (₹{orig}, {pct}% off) | रेस्क्यू मूल्य ₹{price} (₹{orig}, {pct}% छूट) | ರೆಸ್ಕ್ಯೂ ಬೆಲೆ ₹{price} (₹{orig}, {pct}% ರಿಯಾಯಿತಿ) | ☐ |
| `kitchen.rest.add` | Add a restaurant | रेस्तरां जोड़ें | ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ | ☐ |
| `kitchen.rest.addHelp` | A new restaurant starts with its first outlet. | नया रेस्तरां अपने पहले आउटलेट के साथ शुरू होता है। | ಹೊಸ ರೆಸ್ಟೋರೆಂಟ್ ತನ್ನ ಮೊದಲ ಔಟ್‌ಲೆಟ್‌ನೊಂದಿಗೆ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ. | ☐ |
| `kitchen.rest.name` | Restaurant name | रेस्तरां का नाम | ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು | ☐ |
| `kitchen.rest.outlets` | {n} outlets | {n} आउटलेट | {n} ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `kitchen.rest.outlets1` | 1 outlet | 1 आउटलेट | 1 ಔಟ್‌ಲೆಟ್ | ☐ |
| `kitchen.rest.owner` | Restaurant owner | रेस्तरां मालिक | ರೆಸ್ಟೋರೆಂಟ್ ಮಾಲೀಕರು | ☐ |
| `kitchen.rest.save` | Add this restaurant | यह रेस्तरां जोड़ें | ಈ ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ | ☐ |
| `kitchen.rest.soon` | Kitchen coming soon | रसोई जल्द आ रही है | ಅಡುಗೆಮನೆ ಶೀಘ್ರದಲ್ಲೇ | ☐ |
| `kitchen.rest.sub` | Open an outlet's kitchen, or add an outlet or a restaurant. | किसी आउटलेट की रसोई खोलें, या आउटलेट या रेस्तरां जोड़ें। | ಯಾವುದಾದರೂ ಔಟ್‌ಲೆಟ್‌ನ ಅಡುಗೆಮನೆ ತೆರೆಯಿರಿ, ಅಥವಾ ಔಟ್‌ಲೆಟ್ ಅಥವಾ ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ. | ☐ |
| `kitchen.rest.title` | Your restaurants | आपके रेस्तरां | ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `kitchen.safety` | Food-safety declaration is added for you | खाद्य-सुरक्षा घोषणा आपके लिए अपने-आप जुड़ जाती है | ಆಹಾರ ಸುರಕ್ಷತೆಯ ಘೋಷಣೆ ನಿಮಗಾಗಿ ತಾನಾಗಿ ಸೇರುತ್ತದೆ | ☐ |
| `kitchen.safetyRead` | Read it | पढ़ें | ಓದಿ | ☐ |
| `kitchen.scene.aria` | 3D kitchen of {brand}. Scroll to walk and tap a dish. The Animations off button gives a simple menu. | {brand} की 3D रसोई। चलने के लिए स्क्रॉल करें और किसी डिश को छुएँ। "एनिमेशन बंद" बटन सरल मेनू देता है। | {brand} ಅವರ 3D ಅಡುಗೆಮನೆ. ನಡೆಯಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ, ಖಾದ್ಯವನ್ನು ಒತ್ತಿ. "ಅನಿಮೇಷನ್ ಆಫ್" ಬಟನ್ ಸರಳ ಮೆನು ನೀಡುತ್ತದೆ. | ☐ |
| `kitchen.startsIn` | Starts in {n} min | {n} मिनट में शुरू | {n} ನಿಮಿಷದಲ್ಲಿ ಆರಂಭ | ☐ |
| `kitchen.total` | {qty} portions · up to ₹{sum} | {qty} पोर्शन · ज़्यादा से ज़्यादा ₹{sum} | {qty} ಭಾಗ · ಗರಿಷ್ಠ ₹{sum} | ☐ |
| `kitchen.update` | Update cart | कार्ट अपडेट करें | ಕಾರ್ಟ್ ನವೀಕರಿಸಿ | ☐ |
| `kitchen.veg` | Vegetarian | शाकाहारी | ಸಸ್ಯಾಹಾರಿ | ☐ |
| `kitchen.when` | When can people pick up? | लोग कब लेने आ सकते हैं? | ಜನರು ಯಾವಾಗ ತೆಗೆದುಕೊಳ್ಳಬಹುದು? | ☐ |

## land

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `land.continueAs` | Continue as {name} | {name} के रूप में जारी रखें | {name} ಆಗಿ ಮುಂದುವರಿಸಿ | ☐ |
| `land.eyebrow` | Bengaluru pilot · surplus food marketplace | बेंगलुरु पायलट · बचे खाने का बाज़ार | ಬೆಂಗಳೂರು ಪೈಲಟ್ · ಉಳಿದ ಆಹಾರದ ಮಾರುಕಟ್ಟೆ | ☐ |
| `land.headline` | TONIGHT'S SURPLUS, SOMEONE'S DINNER. | आज रात का बचा खाना, किसी का डिनर। | ಇಂದು ರಾತ್ರಿಯ ಉಳಿದ ಆಹಾರ, ಯಾರದೋ ಊಟ. | ☐ |
| `land.headlineAria` | Tonight's surplus, someone's dinner. | आज रात का बचा खाना, किसी का डिनर। | ಇಂದು ರಾತ್ರಿಯ ಉಳಿದ ಆಹಾರ, ಯಾರದೋ ಊಟ. | ☐ |
| `land.hint` | Hover or tap a slice to choose how you want to save a plate. | थाली का कोई हिस्सा छुएँ और चुनें कि आप कैसे खाना बचाना चाहते हैं। | ತಟ್ಟೆಯ ಒಂದು ಭಾಗವನ್ನು ಮುಟ್ಟಿ, ನೀವು ಹೇಗೆ ಆಹಾರ ಉಳಿಸಲು ಬಯಸುತ್ತೀರಿ ಎಂದು ಆರಿಸಿ. | ☐ |
| `land.hubPick` | PICK | चुनें | ಆರಿಸಿ | ☐ |
| `land.hubSide` | YOUR SIDE | अपना पक्ष | ನಿಮ್ಮ ಕಡೆ | ☐ |
| `land.hubSignIn` | → SIGN IN | → साइन इन | → ಸೈನ್ ಇನ್ | ☐ |
| `land.loading` | Loading Save a Plate | SAVE A PLATE लोड हो रहा है | SAVE A PLATE ಲೋಡ್ ಆಗುತ್ತಿದೆ | ☐ |
| `land.orSwitch` | Or switch sides | या दूसरा पक्ष चुनें | ಅಥವಾ ಬೇರೆ ಕಡೆ ಆರಿಸಿ | ☐ |
| `land.pickSide` | Pick your side of the plate | थाली का अपना पक्ष चुनें | ತಟ್ಟೆಯ ನಿಮ್ಮ ಕಡೆ ಆರಿಸಿ | ☐ |
| `land.plateAria` | Pick your side of the plate | थाली का अपना पक्ष चुनें | ತಟ್ಟೆಯ ನಿಮ್ಮ ಕಡೆ ಆರಿಸಿ | ☐ |
| `land.plating` | Plating up | थाली सज रही है | ತಟ್ಟೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ | ☐ |
| `land.s.customer.aria` | Find food near me. Sign in as a customer | पास में खाना खोजें। ग्राहक के रूप में साइन इन करें | ಹತ್ತಿರದಲ್ಲಿ ಆಹಾರ ಹುಡುಕಿ. ಗ್ರಾಹಕರಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `land.s.customer.l1` | FIND FOOD | पास में | ಹತ್ತಿರದಲ್ಲಿ | ☐ |
| `land.s.customer.l2` | NEAR ME | खाना खोजें | ಆಹಾರ ಹುಡುಕಿ | ☐ |
| `land.s.customer.sub` | Grab discounted surplus from kitchens near you tonight. | आज रात अपने पास के किचन से छूट पर बचा खाना पाएँ। | ಇಂದು ರಾತ್ರಿ ನಿಮ್ಮ ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳಿಂದ ರಿಯಾಯಿತಿಯಲ್ಲಿ ಉಳಿದ ಆಹಾರ ಪಡೆಯಿರಿ. | ☐ |
| `land.s.customer.word` | EAT | खाएँ | ತಿನ್ನಿ | ☐ |
| `land.s.ngo.aria` | Collect as an NGO. Sign in as an NGO | संस्था के रूप में खाना लें। संस्था के रूप में साइन इन करें | ಸಂಸ್ಥೆಯಾಗಿ ಆಹಾರ ಪಡೆಯಿರಿ. ಸಂಸ್ಥೆಯಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `land.s.ngo.l1` | COLLECT AS | संस्था बनकर | ಸಂಸ್ಥೆಯಾಗಿ | ☐ |
| `land.s.ngo.l2` | AN NGO | खाना लें | ಆಹಾರ ಪಡೆಯಿರಿ | ☐ |
| `land.s.ngo.sub` | Claim free leftovers and get them to people who need them. | मुफ़्त बचा खाना लें और ज़रूरतमंद लोगों तक पहुँचाएँ। | ಉಚಿತ ಉಳಿದ ಆಹಾರ ಪಡೆದು ಅಗತ್ಯವಿರುವವರಿಗೆ ತಲುಪಿಸಿ. | ☐ |
| `land.s.ngo.word` | FEED | खिलाएँ | ಉಣಿಸಿ | ☐ |
| `land.s.vendor.aria` | List surplus as a vendor. Sign in as a vendor | वेंडर के रूप में बचा खाना लिस्ट करें। वेंडर के रूप में साइन इन करें | ವೆಂಡರ್ ಆಗಿ ಉಳಿದ ಆಹಾರ ಪಟ್ಟಿ ಮಾಡಿ. ವೆಂಡರ್ ಆಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `land.s.vendor.l1` | LIST SURPLUS | बचा खाना | ಉಳಿದ ಆಹಾರ | ☐ |
| `land.s.vendor.l2` | AS A VENDOR | वेंडर बनकर बेचें | ವೆಂಡರ್ ಆಗಿ ಪಟ್ಟಿ ಮಾಡಿ | ☐ |
| `land.s.vendor.sub` | Turn today's extra into rescued meals in under a minute. | आज का बचा हुआ खाना एक मिनट से कम में बचाए गए भोजन में बदलें। | ಇಂದಿನ ಹೆಚ್ಚುವರಿ ಆಹಾರವನ್ನು ಒಂದು ನಿಮಿಷದೊಳಗೆ ಉಳಿಸಿದ ಊಟಗಳಾಗಿ ಬದಲಿಸಿ. | ☐ |
| `land.s.vendor.word` | LIST | बेचें | ಮಾರಿ | ☐ |
| `land.skip` | Skip | छोड़ें | ಬಿಟ್ಟುಬಿಡಿ | ☐ |
| `land.skipAria` | Skip welcome animation | स्वागत एनिमेशन छोड़ें | ಸ್ವಾಗತ ಅನಿಮೇಶನ್ ಬಿಟ್ಟುಬಿಡಿ | ☐ |
| `land.tagline` | Rescuing good food, reducing waste, and making every meal count. | अच्छा खाना बचाएँ, बर्बादी घटाएँ, हर निवाले को सार्थक बनाएँ। | ಒಳ್ಳೆಯ ಆಹಾರ ಉಳಿಸಿ, ವ್ಯರ್ಥ ಕಡಿಮೆ ಮಾಡಿ, ಪ್ರತಿ ಊಟಕ್ಕೂ ಅರ್ಥ ತನ್ನಿ. | ☐ |

## lang

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `lang.label` | Language | भाषा | ಭಾಷೆ | ☐ |

## ledger

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `ledger.note.expired` | Expired after {days} days | {days} दिन बाद अवधि समाप्त | {days} ದಿನಗಳ ನಂತರ ಅವಧಿ ಮುಗಿದಿದೆ | ☐ |
| `ledger.note.referralReward` | Referral reward | रेफ़रल इनाम | ರೆಫರಲ್ ಬಹುಮಾನ | ☐ |
| `ledger.note.referralWelcome` | Referral welcome credit | रेफ़रल स्वागत क्रेडिट | ರೆಫರಲ್ ಸ್ವಾಗತ ಕ್ರೆಡಿಟ್ | ☐ |
| `ledger.note.restored` | Returned: {reason} | लौटाया गया: {reason} | ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ: {reason} | ☐ |
| `ledger.note.usedCheckout` | Used at checkout for {title} | {title} के चेकआउट पर इस्तेमाल हुआ | {title} ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಬಳಸಲಾಗಿದೆ | ☐ |
| `ledger.note.usedOrder` | Used on {ref} | {ref} पर इस्तेमाल हुआ | {ref} ಗೆ ಬಳಸಲಾಗಿದೆ | ☐ |
| `ledger.note.usedPast` | Used on a past order | पिछले ऑर्डर पर इस्तेमाल हुआ | ಹಿಂದಿನ ಆರ್ಡರ್‌ಗೆ ಬಳಸಲಾಗಿದೆ | ☐ |

## legal

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `legal.agree` | By creating an account you agree to these: | खाता बनाकर आप इनसे सहमत होते हैं: | ಖಾತೆ ರಚಿಸುವ ಮೂಲಕ ನೀವು ಇವುಗಳಿಗೆ ಒಪ್ಪುತ್ತೀರಿ: | ☐ |
| `legal.draft` | This is a plain-language draft for the pilot. It has not yet been reviewed by a lawyer. | यह पायलट के लिए सरल भाषा का मसौदा है। किसी वकील ने अभी इसकी जाँच नहीं की है। | ಇದು ಪ್ರಾಯೋಗಿಕ ಹಂತಕ್ಕಾಗಿ ಸರಳ ಭಾಷೆಯ ಕರಡು. ಇದನ್ನು ಇನ್ನೂ ವಕೀಲರು ಪರಿಶೀಲಿಸಿಲ್ಲ. | ☐ |
| `legal.privacy` | Privacy | निजता | ಗೌಪ್ಯತೆ | ☐ |
| `legal.privacy.1.b` | Your name and mobile number, and your e-mail and Google identity if you sign in with Google. Restaurants and charities also give business details, licence or registration numbers, documents and, for restaurants, a payout ID. | आपका नाम और मोबाइल नंबर, और Google से साइन इन करने पर आपका ई-मेल और Google पहचान। रेस्तराँ और संस्थाएँ व्यवसाय का विवरण, लाइसेंस या पंजीकरण नंबर, दस्तावेज़ और (रेस्तराँ) भुगतान आईडी भी देते हैं। | ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಹಾಗೂ Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿದರೆ ನಿಮ್ಮ ಇ-ಮೇಲ್ ಮತ್ತು Google ಗುರುತು. ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಮತ್ತು ಸಂಸ್ಥೆಗಳು ವ್ಯವಹಾರದ ವಿವರಗಳು, ಪರವಾನಗಿ ಅಥವಾ ನೋಂದಣಿ ಸಂಖ್ಯೆಗಳು, ದಾಖಲೆಗಳು ಮತ್ತು (ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು) ಪಾವತಿ ಐಡಿಯನ್ನೂ ನೀಡುತ್ತವೆ. | ☐ |
| `legal.privacy.1.h` | What we collect | हम क्या जानकारी लेते हैं | ನಾವು ಏನನ್ನು ಸಂಗ್ರಹಿಸುತ್ತೇವೆ | ☐ |
| `legal.privacy.2.b` | Orders, pickups, donations, ratings, reports, messages with the admin and the restaurants you follow. We use them to run the service and to count the food rescued. | ऑर्डर, पिकअप, दान, रेटिंग, शिकायतें, एडमिन से संदेश और जिन रेस्तराँ को आप फ़ॉलो करते हैं। इनका उपयोग सेवा चलाने और बचाए गए भोजन की गिनती के लिए होता है। | ಆರ್ಡರ್‌ಗಳು, ಪಿಕಪ್‌ಗಳು, ದೇಣಿಗೆಗಳು, ರೇಟಿಂಗ್‌ಗಳು, ದೂರುಗಳು, ನಿರ್ವಾಹಕರೊಂದಿಗಿನ ಸಂದೇಶಗಳು ಮತ್ತು ನೀವು ಅನುಸರಿಸುವ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು. ಸೇವೆಯನ್ನು ನಡೆಸಲು ಮತ್ತು ಉಳಿಸಿದ ಆಹಾರವನ್ನು ಎಣಿಸಲು ಇವನ್ನು ಬಳಸುತ್ತೇವೆ. | ☐ |
| `legal.privacy.2.h` | What you do on the app | ऐप पर आपकी गतिविधि | ಆ್ಯಪ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಚಟುವಟಿಕೆ | ☐ |
| `legal.privacy.3.b` | We ask for your phone's location only when you tap to use it, to show what is near you or to mark a shop's spot. It may be saved with a restaurant you follow, so alerts stay nearby. The distance shown while you travel to a pickup is worked out on your phone. | हम आपके फ़ोन का स्थान तभी माँगते हैं जब आप उसका उपयोग चुनते हैं: पास की चीज़ें दिखाने या दुकान का स्थान चिह्नित करने के लिए। अलर्ट पास के रहें, इसलिए यह आपके फ़ॉलो किए रेस्तराँ के साथ सहेजा जा सकता है। पिकअप के रास्ते की दूरी आपके फ़ोन पर ही निकाली जाती है। | ನಿಮ್ಮ ಫೋನ್‌ನ ಸ್ಥಳವನ್ನು ನೀವು ಬಳಸಲು ಒತ್ತಿದಾಗ ಮಾತ್ರ ಕೇಳುತ್ತೇವೆ: ಹತ್ತಿರದವುಗಳನ್ನು ತೋರಿಸಲು ಅಥವಾ ಅಂಗಡಿಯ ಸ್ಥಳ ಗುರುತಿಸಲು. ಎಚ್ಚರಿಕೆಗಳು ಹತ್ತಿರದವಾಗಿರಲು ನೀವು ಅನುಸರಿಸುವ ರೆಸ್ಟೋರೆಂಟ್ ಜೊತೆಗೆ ಅದನ್ನು ಉಳಿಸಬಹುದು. ಪಿಕಪ್‌ಗೆ ಹೋಗುವಾಗ ತೋರಿಸುವ ದೂರವನ್ನು ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲೇ ಲೆಕ್ಕಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `legal.privacy.3.h` | Location | स्थान | ಸ್ಥಳ | ☐ |
| `legal.privacy.4.b` | Cookies keep you signed in, remember your language and chosen outlet, and give this browser an anonymous ID so one device cannot claim referral rewards twice. Recent searches, saved filters and wishes stay on your device. We use no advertising trackers. | कुकी आपको साइन इन रखती हैं, भाषा और चुना आउटलेट याद रखती हैं, और इस ब्राउज़र को एक गुमनाम आईडी देती हैं ताकि एक डिवाइस रेफ़रल इनाम दो बार न ले सके। हाल की खोज, सहेजे फ़िल्टर और इच्छाएँ आपके डिवाइस पर रहती हैं। हम विज्ञापन ट्रैकर नहीं लगाते। | ಕುಕೀಗಳು ನಿಮ್ಮನ್ನು ಸೈನ್ ಇನ್ ಆಗಿರಿಸುತ್ತವೆ, ಭಾಷೆ ಮತ್ತು ಆಯ್ಕೆಮಾಡಿದ ಔಟ್‌ಲೆಟ್ ನೆನಪಿಡುತ್ತವೆ, ಹಾಗೂ ಒಂದೇ ಸಾಧನ ರೆಫರಲ್ ಬಹುಮಾನವನ್ನು ಎರಡು ಬಾರಿ ಪಡೆಯದಂತೆ ಈ ಬ್ರೌಸರ್‌ಗೆ ಅನಾಮಧೇಯ ಐಡಿ ನೀಡುತ್ತವೆ. ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳು, ಉಳಿಸಿದ ಫಿಲ್ಟರ್‌ಗಳು ಮತ್ತು ಬಯಕೆಗಳು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ. ನಾವು ಜಾಹೀರಾತು ಟ್ರ್ಯಾಕರ್‌ಗಳನ್ನು ಬಳಸುವುದಿಲ್ಲ. | ☐ |
| `legal.privacy.4.h` | Cookies and your device | कुकी और आपका डिवाइस | ಕುಕೀಗಳು ಮತ್ತು ನಿಮ್ಮ ಸಾಧನ | ☐ |
| `legal.privacy.5.b` | The companies that host the app and its database. OpenStreetMap receives an address typed into the map search, and Google Maps opens when you ask for directions. When these services are switched on, a text-message provider receives your number, Google handles Google sign-in and Razorpay handles online payments. | ऐप और उसका डेटाबेस होस्ट करने वाली कंपनियाँ। मानचित्र खोज में लिखा पता OpenStreetMap को जाता है, और रास्ता माँगने पर Google Maps खुलता है। ये सेवाएँ चालू होने पर SMS सेवा को आपका नंबर मिलता है, Google साइन-इन Google संभालता है और ऑनलाइन भुगतान Razorpay। | ಆ್ಯಪ್ ಮತ್ತು ಅದರ ಡೇಟಾಬೇಸ್ ಅನ್ನು ಹೋಸ್ಟ್ ಮಾಡುವ ಕಂಪನಿಗಳು. ನಕ್ಷೆ ಹುಡುಕಾಟದಲ್ಲಿ ಟೈಪ್ ಮಾಡಿದ ವಿಳಾಸ OpenStreetMap ಗೆ ಹೋಗುತ್ತದೆ, ದಾರಿ ಕೇಳಿದಾಗ Google Maps ತೆರೆಯುತ್ತದೆ. ಈ ಸೇವೆಗಳು ಆನ್ ಇರುವಾಗ SMS ಸೇವೆಗೆ ನಿಮ್ಮ ಸಂಖ್ಯೆ ಸಿಗುತ್ತದೆ, Google ಸೈನ್-ಇನ್ ಅನ್ನು Google ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿಯನ್ನು Razorpay ನಿರ್ವಹಿಸುತ್ತವೆ. | ☐ |
| `legal.privacy.5.h` | Who else receives data | और किसे जानकारी मिलती है | ಇನ್ನೂ ಯಾರಿಗೆ ಮಾಹಿತಿ ಸಿಗುತ್ತದೆ | ☐ |
| `legal.privacy.6.b` | A restaurant sees your name on your order. A restaurant sees which charity claimed its food. The admin sees registrations, documents, reports and the activity record. | रेस्तराँ आपके ऑर्डर पर आपका नाम देखता है। रेस्तराँ देखता है कि किस संस्था ने उसका भोजन लिया। एडमिन पंजीकरण, दस्तावेज़, शिकायतें और गतिविधि रिकॉर्ड देखता है। | ರೆಸ್ಟೋರೆಂಟ್ ನಿಮ್ಮ ಆರ್ಡರ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರನ್ನು ನೋಡುತ್ತದೆ. ತನ್ನ ಆಹಾರವನ್ನು ಯಾವ ಸಂಸ್ಥೆ ಪಡೆಯಿತು ಎಂಬುದನ್ನು ರೆಸ್ಟೋರೆಂಟ್ ನೋಡುತ್ತದೆ. ನಿರ್ವಾಹಕರು ನೋಂದಣಿಗಳು, ದಾಖಲೆಗಳು, ದೂರುಗಳು ಮತ್ತು ಚಟುವಟಿಕೆ ದಾಖಲೆಯನ್ನು ನೋಡುತ್ತಾರೆ. | ☐ |
| `legal.privacy.6.h` | Who sees it inside the app | ऐप के अंदर कौन देखता है | ಆ್ಯಪ್ ಒಳಗೆ ಯಾರು ನೋಡುತ್ತಾರೆ | ☐ |
| `legal.privacy.7.b` | In My account you can change your name and number, or close the account. Closing removes your personal details; orders, donations and receipts stay without them. This pilot does not yet publish a contact address for privacy requests. | मेरा खाता में आप नाम और नंबर बदल सकते हैं या खाता बंद कर सकते हैं। बंद करने पर आपका निजी विवरण हट जाता है; ऑर्डर, दान और रसीदें उसके बिना रहती हैं। इस पायलट ने अभी निजता अनुरोधों के लिए कोई संपर्क पता प्रकाशित नहीं किया है। | ನನ್ನ ಖಾತೆಯಲ್ಲಿ ನೀವು ಹೆಸರು ಮತ್ತು ಸಂಖ್ಯೆ ಬದಲಾಯಿಸಬಹುದು ಅಥವಾ ಖಾತೆ ಮುಚ್ಚಬಹುದು. ಮುಚ್ಚಿದಾಗ ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವಿವರಗಳು ತೆಗೆಯಲ್ಪಡುತ್ತವೆ; ಆರ್ಡರ್‌ಗಳು, ದೇಣಿಗೆಗಳು ಮತ್ತು ರಸೀದಿಗಳು ಅವುಗಳಿಲ್ಲದೆ ಉಳಿಯುತ್ತವೆ. ಗೌಪ್ಯತೆ ವಿನಂತಿಗಳಿಗೆ ಈ ಪ್ರಾಯೋಗಿಕ ಯೋಜನೆ ಇನ್ನೂ ಸಂಪರ್ಕ ವಿಳಾಸ ಪ್ರಕಟಿಸಿಲ್ಲ. | ☐ |
| `legal.privacy.7.h` | Your choices | आपके विकल्प | ನಿಮ್ಮ ಆಯ್ಕೆಗಳು | ☐ |
| `legal.privacy.title` | Privacy | निजता | ಗೌಪ್ಯತೆ | ☐ |
| `legal.terms` | Terms | शर्तें | ನಿಯಮಗಳು | ☐ |
| `legal.terms.1.b` | Save a Plate is a pilot demonstration. Restaurants, charities, ratings and approvals marked as demo are fictional, and payments are simulated or in test mode: no real money moves. | Save a Plate एक पायलट प्रदर्शन है। डेमो के रूप में चिह्नित रेस्तराँ, संस्थाएँ, रेटिंग और मंज़ूरी काल्पनिक हैं, और भुगतान नकली या टेस्ट मोड में हैं: कोई असली पैसा नहीं चलता। | Save a Plate ಒಂದು ಪ್ರಾಯೋಗಿಕ ಪ್ರದರ್ಶನ. ಡೆಮೊ ಎಂದು ಗುರುತಿಸಿದ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು, ಸಂಸ್ಥೆಗಳು, ರೇಟಿಂಗ್‌ಗಳು ಮತ್ತು ಅನುಮೋದನೆಗಳು ಕಾಲ್ಪನಿಕ, ಪಾವತಿಗಳು ಅನುಕರಣೆ ಅಥವಾ ಪರೀಕ್ಷಾ ಮೋಡ್‌ನಲ್ಲಿವೆ: ನಿಜವಾದ ಹಣ ವರ್ಗಾವಣೆಯಾಗುವುದಿಲ್ಲ. | ☐ |
| `legal.terms.1.h` | A pilot service | एक पायलट सेवा | ಪ್ರಾಯೋಗಿಕ ಸೇವೆ | ☐ |
| `legal.terms.2.b` | One mobile number can hold one account on each side (customer, restaurant, charity). Give true details, keep your sign-in and pickup codes private, and tell the admin if someone else uses them. | एक मोबाइल नंबर पर हर पक्ष (ग्राहक, रेस्तराँ, संस्था) में एक खाता हो सकता है। सही विवरण दें, साइन-इन और पिकअप कोड निजी रखें, और कोई और उनका उपयोग करे तो एडमिन को बताएँ। | ಒಂದು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಪ್ರತಿ ಬದಿಯಲ್ಲಿ (ಗ್ರಾಹಕ, ರೆಸ್ಟೋರೆಂಟ್, ಸಂಸ್ಥೆ) ಒಂದು ಖಾತೆ ಇರಬಹುದು. ನಿಜವಾದ ವಿವರ ನೀಡಿ, ಸೈನ್-ಇನ್ ಮತ್ತು ಪಿಕಪ್ ಕೋಡ್‌ಗಳನ್ನು ಗೌಪ್ಯವಾಗಿಡಿ, ಬೇರೆಯವರು ಬಳಸಿದರೆ ನಿರ್ವಾಹಕರಿಗೆ ತಿಳಿಸಿ. | ☐ |
| `legal.terms.2.h` | Your account | आपका खाता | ನಿಮ್ಮ ಖಾತೆ | ☐ |
| `legal.terms.3.b` | Reserve, then collect inside the pickup window with your code. The app shows the cancellation rule before you pay. Uncollected orders count as missed, and repeated misses or misuse can pause an account. | आरक्षित करें, फिर पिकअप समय के भीतर अपने कोड से लें। भुगतान से पहले ऐप रद्द करने का नियम दिखाता है। न लिए गए ऑर्डर छूटे हुए गिने जाते हैं, और बार-बार ऐसा होने या दुरुपयोग पर खाता रोका जा सकता है। | ಕಾಯ್ದಿರಿಸಿ, ನಂತರ ಪಿಕಪ್ ಸಮಯದೊಳಗೆ ನಿಮ್ಮ ಕೋಡ್‌ನೊಂದಿಗೆ ಪಡೆಯಿರಿ. ಪಾವತಿಗೆ ಮೊದಲು ಆ್ಯಪ್ ರದ್ದತಿ ನಿಯಮ ತೋರಿಸುತ್ತದೆ. ಪಡೆಯದ ಆರ್ಡರ್‌ಗಳನ್ನು ತಪ್ಪಿದವು ಎಂದು ಎಣಿಸಲಾಗುತ್ತದೆ; ಪುನರಾವರ್ತಿತವಾದರೆ ಅಥವಾ ದುರುಪಯೋಗವಾದರೆ ಖಾತೆಯನ್ನು ತಡೆಹಿಡಿಯಬಹುದು. | ☐ |
| `legal.terms.3.h` | Orders and pickup | ऑर्डर और पिकअप | ಆರ್ಡರ್ ಮತ್ತು ಪಿಕಪ್ | ☐ |
| `legal.terms.4.b` | The restaurant is responsible for the food and declares it safe when listing it. Check the allergens and the eat-by time, do not eat food that seems unsafe, and report it in the app. | भोजन की ज़िम्मेदारी रेस्तराँ की है और वह सूची बनाते समय उसे सुरक्षित घोषित करता है। एलर्जी और खाने की समय-सीमा जाँचें, असुरक्षित लगने वाला भोजन न खाएँ, और ऐप में शिकायत करें। | ಆಹಾರದ ಹೊಣೆ ರೆಸ್ಟೋರೆಂಟ್‌ನದು; ಪಟ್ಟಿ ಮಾಡುವಾಗ ಅದು ಸುರಕ್ಷಿತ ಎಂದು ಘೋಷಿಸುತ್ತದೆ. ಅಲರ್ಜಿಕಾರಕಗಳು ಮತ್ತು ತಿನ್ನುವ ಸಮಯಮಿತಿ ಪರಿಶೀಲಿಸಿ, ಅಸುರಕ್ಷಿತವೆನಿಸುವ ಆಹಾರ ತಿನ್ನಬೇಡಿ, ಆ್ಯಪ್‌ನಲ್ಲಿ ದೂರು ನೀಡಿ. | ☐ |
| `legal.terms.4.h` | Food safety | भोजन सुरक्षा | ಆಹಾರ ಸುರಕ್ಷತೆ | ☐ |
| `legal.terms.5.b` | You need a valid licence or registration. The admin can approve, ask for more, reject or suspend. Donated food is free and must be collected in time and not sold. | आपके पास वैध लाइसेंस या पंजीकरण होना चाहिए। एडमिन मंज़ूरी दे सकता है, और जानकारी माँग सकता है, अस्वीकार या निलंबित कर सकता है। दान का भोजन मुफ़्त है, समय पर उठाना होता है और बेचा नहीं जा सकता। | ನಿಮ್ಮ ಬಳಿ ಮಾನ್ಯ ಪರವಾನಗಿ ಅಥವಾ ನೋಂದಣಿ ಇರಬೇಕು. ನಿರ್ವಾಹಕರು ಅನುಮೋದಿಸಬಹುದು, ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಕೇಳಬಹುದು, ತಿರಸ್ಕರಿಸಬಹುದು ಅಥವಾ ಅಮಾನತು ಮಾಡಬಹುದು. ದೇಣಿಗೆ ಆಹಾರ ಉಚಿತ; ಸಮಯಕ್ಕೆ ಸಂಗ್ರಹಿಸಬೇಕು, ಮಾರಬಾರದು. | ☐ |
| `legal.terms.5.h` | Restaurants and charities | रेस्तराँ और संस्थाएँ | ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಮತ್ತು ಸಂಸ್ಥೆಗಳು | ☐ |
| `legal.terms.6.b` | You can close your account in My account once nothing is left open. These terms may change as the pilot grows. | कुछ भी बाकी न होने पर आप मेरा खाता में खाता बंद कर सकते हैं। पायलट के बढ़ने के साथ ये शर्तें बदल सकती हैं। | ಯಾವುದೂ ಬಾಕಿ ಇಲ್ಲದಿದ್ದಾಗ ನನ್ನ ಖಾತೆಯಲ್ಲಿ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಮುಚ್ಚಬಹುದು. ಯೋಜನೆ ಬೆಳೆದಂತೆ ಈ ನಿಯಮಗಳು ಬದಲಾಗಬಹುದು. | ☐ |
| `legal.terms.6.h` | Closing and changes | खाता बंद करना और बदलाव | ಮುಚ್ಚುವಿಕೆ ಮತ್ತು ಬದಲಾವಣೆಗಳು | ☐ |
| `legal.terms.title` | Terms of use | उपयोग की शर्तें | ಬಳಕೆಯ ನಿಯಮಗಳು | ☐ |

## listing

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `listing.allergens` | Allergens (vendor-supplied) | एलर्जी वाली चीज़ें (विक्रेता द्वारा दी गई) | ಅಲರ್ಜಿಕಾರಕಗಳು (ಮಾರಾಟಗಾರರು ನೀಡಿದ್ದು) | ☐ |
| `listing.available` | Available | उपलब्ध | ಲಭ್ಯವಿದೆ | ☐ |
| `listing.back` | Back to discover | खोज पर वापस जाएँ | ಹುಡುಕಾಟಕ್ಕೆ ಹಿಂತಿರುಗಿ | ☐ |
| `listing.cancelPolicy` | Cancellation policy. | रद्दीकरण नीति। | ರದ್ದತಿ ನೀತಿ. | ☐ |
| `listing.convenience` | Convenience fee | सुविधा शुल्क | ಅನುಕೂಲ ಶುಲ್ಕ | ☐ |
| `listing.convenienceVal` | ₹0 (pilot) | ₹0 (पायलट) | ₹0 (ಪೈಲಟ್) | ☐ |
| `listing.decrease` | Decrease quantity | मात्रा घटाएँ | ಪ್ರಮಾಣ ಕಡಿಮೆ ಮಾಡಿ | ☐ |
| `listing.directions` | Directions in Google Maps | Google Maps में रास्ता | Google Maps ನಲ್ಲಿ ದಾರಿ | ☐ |
| `listing.eatBy` | Eat by (vendor-supplied) | इससे पहले खाएँ (विक्रेता द्वारा दिया गया) | ಇದರೊಳಗೆ ತಿನ್ನಿ (ಮಾರಾಟಗಾರರು ನೀಡಿದ್ದು) | ☐ |
| `listing.foodSafetyBody` | signed by the vendor for this listing on {date}. | इस लिस्टिंग के लिए विक्रेता ने {date} को हस्ताक्षर किए। | ಈ ಲಿಸ್ಟಿಂಗ್‌ಗಾಗಿ ಮಾರಾಟಗಾರರು {date} ರಂದು ಸಹಿ ಮಾಡಿದ್ದಾರೆ. | ☐ |
| `listing.foodSafetyTitle` | Food-safety declaration | खाद्य-सुरक्षा घोषणा | ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆ | ☐ |
| `listing.increase` | Increase quantity | मात्रा बढ़ाएँ | ಪ್ರಮಾಣ ಹೆಚ್ಚಿಸಿ | ☐ |
| `listing.limits` | Max {max} units per order · up to {active} active reservations · you have {have}. | प्रति ऑर्डर अधिकतम {max} यूनिट · {active} तक सक्रिय आरक्षण · आपके पास {have} हैं। | ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ ಗರಿಷ್ಠ {max} ಯೂನಿಟ್ · {active} ವರೆಗೆ ಸಕ್ರಿಯ ಕಾಯ್ದಿರಿಸುವಿಕೆ · ನಿಮ್ಮಲ್ಲಿ {have} ಇವೆ. | ☐ |
| `listing.maxActive` | You already have {max} active reservations. Collect or cancel one first. | आपके पास पहले से {max} सक्रिय आरक्षण हैं। पहले एक ले लें या रद्द करें। | ನಿಮ್ಮಲ್ಲಿ ಈಗಾಗಲೇ {max} ಸಕ್ರಿಯ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳಿವೆ. ಮೊದಲು ಒಂದನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ ಅಥವಾ ರದ್ದುಮಾಡಿ. | ☐ |
| `listing.noneDeclared` | None declared | कोई नहीं बताई गई | ಯಾವುದನ್ನೂ ತಿಳಿಸಿಲ್ಲ | ☐ |
| `listing.of` | of {total} | {total} में से | {total} ರಲ್ಲಿ | ☐ |
| `listing.payAtPickup` | Pay at pickup | पिकअप पर भुगतान | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ | ☐ |
| `listing.payAtPickupOk` | reserved instantly, pay the vendor at handover. | तुरंत आरक्षित, सामान लेते समय विक्रेता को भुगतान करें। | ತಕ್ಷಣ ಕಾಯ್ದಿರಿಸಲಾಗುತ್ತದೆ, ಹಸ್ತಾಂತರದ ಸಮಯದಲ್ಲಿ ಮಾರಾಟಗಾರರಿಗೆ ಪಾವತಿಸಿ. | ☐ |
| `listing.payNow` | Pay now | अभी भुगतान करें | ಈಗಲೇ ಪಾವತಿಸಿ | ☐ |
| `listing.payNowBody` | UPI / card (test mode). Units held {minutes} minutes while you pay. | UPI / कार्ड (टेस्ट मोड)। भुगतान करते समय यूनिट {minutes} मिनट रोके जाते हैं। | UPI / ಕಾರ್ಡ್ (ಪರೀಕ್ಷಾ ಮೋಡ್). ನೀವು ಪಾವತಿಸುವಾಗ ಯೂನಿಟ್‌ಗಳನ್ನು {minutes} ನಿಮಿಷ ಹಿಡಿದಿಡಲಾಗುತ್ತದೆ. | ☐ |
| `listing.payOff` | Not offered by this vendor. | यह विक्रेता यह विकल्प नहीं देता। | ಈ ಮಾರಾಟಗಾರರು ಇದನ್ನು ನೀಡುವುದಿಲ್ಲ. | ☐ |
| `listing.payment` | Payment | भुगतान | ಪಾವತಿ | ☐ |
| `listing.pickupWindow` | Pickup window | पिकअप का समय | ಪಿಕಪ್ ಸಮಯ | ☐ |
| `listing.prepared` | Prepared | तैयार किया गया | ತಯಾರಿಸಿದ್ದು | ☐ |
| `listing.quantity` | Quantity | मात्रा | ಪ್ರಮಾಣ | ☐ |
| `listing.recentRatings` | Recent ratings | हाल की रेटिंग | ಇತ್ತೀಚಿನ ರೇಟಿಂಗ್‌ಗಳು | ☐ |
| `listing.reservePay` | Reserve & pay ₹{pay} | आरक्षित करें और ₹{pay} चुकाएँ | ಕಾಯ್ದಿರಿಸಿ ಮತ್ತು ₹{pay} ಪಾವತಿಸಿ | ☐ |
| `listing.reservePickup` | Reserve {qty} · pay at pickup | {qty} आरक्षित करें · पिकअप पर भुगतान | {qty} ಕಾಯ್ದಿರಿಸಿ · ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ | ☐ |
| `listing.reservePickupAmt` | Reserve {qty} · pay at pickup (₹{pay}) | {qty} आरक्षित करें · पिकअप पर भुगतान (₹{pay}) | {qty} ಕಾಯ್ದಿರಿಸಿ · ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ (₹{pay}) | ☐ |
| `listing.reserving` | Reserving… | आरक्षित हो रहा है… | ಕಾಯ್ದಿರಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `listing.restaurant` | Restaurant | रेस्तरां | ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `listing.storage` | Storage: {note} | रखने का तरीका: {note} | ಸಂಗ್ರಹಣೆ: {note} | ☐ |
| `listing.suspended` | Reservations are paused until {date} after repeated no-shows. You can still browse. | बार-बार न आने के कारण {date} तक आरक्षण रोके गए हैं। आप फिर भी देख सकते हैं। | ಪದೇ ಪದೇ ಬರದ ಕಾರಣ {date} ವರೆಗೆ ಕಾಯ್ದಿರಿಸುವಿಕೆ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ನೀವು ಇನ್ನೂ ನೋಡಬಹುದು. | ☐ |
| `listing.unavailable` | This listing is no longer available to reserve ({status}). | यह लिस्टिंग अब आरक्षित करने के लिए उपलब्ध नहीं है ({status})। | ಈ ಲಿಸ್ಟಿಂಗ್ ಇನ್ನು ಕಾಯ್ದಿರಿಸಲು ಲಭ್ಯವಿಲ್ಲ ({status}). | ☐ |
| `listing.whatSay` | What customers say | ग्राहक क्या कहते हैं | ಗ್ರಾಹಕರು ಏನು ಹೇಳುತ್ತಾರೆ | ☐ |
| `listing.worthFor` | Worth ₹{worth} for ₹{price}. | ₹{worth} का सामान ₹{price} में। | ₹{worth} ಮೌಲ್ಯದ್ದು ₹{price} ಕ್ಕೆ. | ☐ |

## live

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `live.clear` | Clear search | खोज हटाएँ | ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ | ☐ |
| `live.closing` | Closes in {n} min | {n} मिनट में बंद | {n} ನಿಮಿಷದಲ್ಲಿ ಮುಚ್ಚುತ್ತದೆ | ☐ |
| `live.diet` | Diet | आहार | ಆಹಾರ | ☐ |
| `live.diet.all` | All | सभी | ಎಲ್ಲ | ☐ |
| `live.empty` | No live listings right now | अभी कोई लाइव लिस्टिंग नहीं | ಈಗ ಲೈವ್ ಪಟ್ಟಿಗಳಿಲ್ಲ | ☐ |
| `live.emptyHelp` | New dishes appear here by themselves the moment a restaurant lists them. | रेस्टोरेंट के लिस्ट करते ही नए व्यंजन यहाँ अपने-आप दिखेंगे। | ರೆಸ್ಟೋರೆಂಟ್ ಪಟ್ಟಿ ಮಾಡಿದ ತಕ್ಷಣ ಹೊಸ ಖಾದ್ಯಗಳು ಇಲ್ಲಿ ತಾನಾಗಿಯೇ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `live.emptySearch` | Nothing matches your search | आपकी खोज से कुछ नहीं मिला | ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಏನೂ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ | ☐ |
| `live.emptySearchHelp` | Try fewer words, or clear the search and diet. | कम शब्द आज़माएँ, या खोज और आहार हटा दें। | ಕಡಿಮೆ ಪದಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಹುಡುಕಾಟ ಮತ್ತು ಆಹಾರವನ್ನು ತೆರವುಗೊಳಿಸಿ. | ☐ |
| `live.eyebrow` | Right now | अभी | ಈಗ | ☐ |
| `live.filters` | Filter the live listings | लाइव लिस्टिंग छाँटें | ಲೈವ್ ಪಟ್ಟಿಗಳನ್ನು ಸೋಸಿ | ☐ |
| `live.free` | Free | मुफ़्त | ಉಚಿತ | ☐ |
| `live.goPage` | Go to page {n} | पृष्ठ {n} पर जाएँ | ಪುಟ {n} ಕ್ಕೆ ಹೋಗಿ | ☐ |
| `live.left` | {n} left | {n} बचे | {n} ಉಳಿದಿವೆ | ☐ |
| `live.listLabel` | Live listings | लाइव लिस्टिंग | ಲೈವ್ ಪಟ್ಟಿಗಳು | ☐ |
| `live.next` | Next | अगला | ಮುಂದಿನದು | ☐ |
| `live.none` | No live listings | कोई लाइव लिस्टिंग नहीं | ಲೈವ್ ಪಟ್ಟಿಗಳಿಲ್ಲ | ☐ |
| `live.off` | {n}% off | {n}% छूट | {n}% ರಿಯಾಯಿತಿ | ☐ |
| `live.pageOf` | Page {page} of {pages} | पृष्ठ {page} / {pages} | ಪುಟ {page} / {pages} | ☐ |
| `live.pages` | Pages | पृष्ठ | ಪುಟಗಳು | ☐ |
| `live.per` | Entries per page | प्रति पृष्ठ प्रविष्टियाँ | ಪ್ರತಿ ಪುಟಕ್ಕೆ ನಮೂದುಗಳು | ☐ |
| `live.pickup` | Pick up {window} | लेने का समय {window} | ತೆಗೆದುಕೊಳ್ಳುವ ಸಮಯ {window} | ☐ |
| `live.prev` | Previous | पिछला | ಹಿಂದಿನದು | ☐ |
| `live.reserve` | View and reserve | देखें और आरक्षित करें | ನೋಡಿ ಮತ್ತು ಕಾಯ್ದಿರಿಸಿ | ☐ |
| `live.search` | Search a dish or restaurant | व्यंजन या रेस्टोरेंट खोजें | ಖಾದ್ಯ ಅಥವಾ ರೆಸ್ಟೋರೆಂಟ್ ಹುಡುಕಿ | ☐ |
| `live.searchBtn` | Search | खोजें | ಹುಡುಕಿ | ☐ |
| `live.sort` | Sort by | क्रम | ಕ್ರಮ | ☐ |
| `live.sort.cheapest` | Cheapest first | सबसे सस्ता पहले | ಅಗ್ಗದ್ದು ಮೊದಲು | ☐ |
| `live.sort.closing` | Closing soonest | जल्दी बंद होने वाले पहले | ಮೊದಲು ಮುಚ್ಚುವುದು ಮೊದಲು | ☐ |
| `live.sort.discount` | Biggest discount | सबसे ज़्यादा छूट | ಹೆಚ್ಚು ರಿಯಾಯಿತಿ | ☐ |
| `live.sort.name` | Dish A to Z | व्यंजन अ से ज्ञ | ಖಾದ್ಯ ಅ ದಿಂದ ಹ | ☐ |
| `live.sort.restaurant` | Restaurant A to Z | रेस्टोरेंट अ से ज्ञ | ರೆಸ್ಟೋರೆಂಟ್ ಅ ದಿಂದ ಹ | ☐ |
| `live.sub` | Everything that can be picked up right now, from every restaurant, as a simple list. It updates by itself. | अभी हर रेस्टोरेंट से जो कुछ लिया जा सकता है, एक सरल सूची में। यह अपने-आप अपडेट होती है। | ಈಗ ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ನಿಂದ ತೆಗೆದುಕೊಳ್ಳಬಹುದಾದ ಎಲ್ಲವೂ ಸರಳ ಪಟ್ಟಿಯಲ್ಲಿ. ಇದು ತಾನಾಗಿಯೇ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ. | ☐ |
| `live.summary` | Showing {from}–{to} of {total} live listings from {r} restaurants | {r} रेस्टोरेंट की {total} लाइव लिस्टिंग में से {from}–{to} दिख रही हैं | {r} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ {total} ಲೈವ್ ಪಟ್ಟಿಗಳಲ್ಲಿ {from}–{to} ತೋರಿಸಲಾಗುತ್ತಿದೆ | ☐ |
| `live.title` | Live listings | लाइव लिस्टिंग | ಲೈವ್ ಪಟ್ಟಿಗಳು | ☐ |
| `live.was` | was | पहले | ಮೊದಲು | ☐ |

## loc

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `loc.changed` | You changed the address. Find it on the map again. | आपने पता बदल दिया। नक्शे पर फिर से खोजें। | ನೀವು ವಿಳಾಸ ಬದಲಿಸಿದ್ದೀರಿ. ನಕ್ಷೆಯಲ್ಲಿ ಮತ್ತೆ ಹುಡುಕಿ. | ☐ |
| `loc.check` | Is the pin on the right building? If not, pick another place above. | क्या पिन सही इमारत पर है? नहीं तो ऊपर से दूसरी जगह चुनें। | ಪಿನ್ ಸರಿಯಾದ ಕಟ್ಟಡದ ಮೇಲಿದೆಯೇ? ಇಲ್ಲದಿದ್ದರೆ ಮೇಲಿನಿಂದ ಬೇರೆ ಸ್ಥಳ ಆರಿಸಿ. | ☐ |
| `loc.demoPlace` | Demo restaurant: it has no real address to navigate to. | डेमो रेस्तराँ: रास्ता दिखाने के लिए इसका कोई असली पता नहीं है। | ಡೆಮೊ ರೆಸ್ಟೋರೆಂಟ್: ದಾರಿ ತೋರಿಸಲು ಇದಕ್ಕೆ ನಿಜವಾದ ವಿಳಾಸವಿಲ್ಲ. | ☐ |
| `loc.find` | Find this address on the map | नक्शे पर यह पता खोजें | ನಕ್ಷೆಯಲ್ಲಿ ಈ ವಿಳಾಸ ಹುಡುಕಿ | ☐ |
| `loc.finding` | Looking… | खोज रहे हैं… | ಹುಡುಕುತ್ತಿದೆ… | ☐ |
| `loc.gps` | I am at the shop: use my location | मैं दुकान पर हूँ: मेरी लोकेशन इस्तेमाल करें | ನಾನು ಅಂಗಡಿಯಲ್ಲಿದ್ದೇನೆ: ನನ್ನ ಸ್ಥಳ ಬಳಸಿ | ☐ |
| `loc.gpsFail` | Could not read your location. Allow location access, or find the address instead. | आपकी लोकेशन नहीं पढ़ी जा सकी। लोकेशन की अनुमति दें, या पता खोजें। | ನಿಮ್ಮ ಸ್ಥಳ ಓದಲಾಗಲಿಲ್ಲ. ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ, ಅಥವಾ ವಿಳಾಸ ಹುಡುಕಿ. | ☐ |
| `loc.help` | Customers and drivers get directions to this exact spot. Find your address, then check the map. | ग्राहकों और ड्राइवरों को ठीक इसी जगह का रास्ता मिलता है। अपना पता खोजें, फिर नक्शा जाँचें। | ಗ್ರಾಹಕರು ಮತ್ತು ಚಾಲಕರಿಗೆ ಇದೇ ಸ್ಥಳಕ್ಕೆ ದಾರಿ ಸಿಗುತ್ತದೆ. ನಿಮ್ಮ ವಿಳಾಸ ಹುಡುಕಿ, ನಂತರ ನಕ್ಷೆ ಪರಿಶೀಲಿಸಿ. | ☐ |
| `loc.mapAlt` | Map showing the confirmed spot | पक्की की गई जगह दिखाता नक्शा | ದೃಢೀಕರಿಸಿದ ಸ್ಥಳ ತೋರಿಸುವ ನಕ್ಷೆ | ☐ |
| `loc.needAddress` | Type the address first. | पहले पता लिखें। | ಮೊದಲು ವಿಳಾಸ ಟೈಪ್ ಮಾಡಿ. | ☐ |
| `loc.none` | We could not find that address. Add the street, the area and a landmark, or use your location if you are at the shop. | वह पता नहीं मिला। सड़क, इलाका और कोई पहचान-स्थल जोड़ें, या दुकान पर हों तो अपनी लोकेशन इस्तेमाल करें। | ಆ ವಿಳಾಸ ಸಿಗಲಿಲ್ಲ. ರಸ್ತೆ, ಪ್ರದೇಶ ಮತ್ತು ಗುರುತಿನ ಸ್ಥಳ ಸೇರಿಸಿ, ಅಥವಾ ಅಂಗಡಿಯಲ್ಲಿದ್ದರೆ ನಿಮ್ಮ ಸ್ಥಳ ಬಳಸಿ. | ☐ |
| `loc.pickOne` | Pick the right place | सही जगह चुनें | ಸರಿಯಾದ ಸ್ಥಳ ಆರಿಸಿ | ☐ |
| `loc.pinned` | Spot confirmed: {label} | जगह पक्की हुई: {label} | ಸ್ಥಳ ದೃಢಪಟ್ಟಿದೆ: {label} | ☐ |
| `loc.pinnedGps` | Spot set from your phone's location ({lat}, {lng}). | जगह आपके फ़ोन की लोकेशन से तय हुई ({lat}, {lng})। | ನಿಮ್ಮ ಫೋನ್‌ನ ಸ್ಥಳದಿಂದ ನಿಗದಿಯಾಗಿದೆ ({lat}, {lng}). | ☐ |
| `loc.title` | Where is it on the map? | नक्शे पर यह कहाँ है? | ನಕ್ಷೆಯಲ್ಲಿ ಇದು ಎಲ್ಲಿದೆ? | ☐ |
| `loc.unconfirmed` | No spot confirmed yet. Until you confirm one, directions use the address as typed. | अभी कोई जगह पक्की नहीं हुई। पक्की करने तक दिशा-निर्देश लिखे हुए पते से बनेंगे। | ಇನ್ನೂ ಯಾವ ಸ್ಥಳವೂ ದೃಢಪಟ್ಟಿಲ್ಲ. ದೃಢೀಕರಿಸುವವರೆಗೆ ದಿಕ್ಕುಗಳು ಟೈಪ್ ಮಾಡಿದ ವಿಳಾಸ ಬಳಸುತ್ತವೆ. | ☐ |

## map

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `map.aria` | Demo map with {n} listings | {n} लिस्टिंग वाला डेमो नक्शा | {n} ಲಿಸ್ಟಿಂಗ್‌ಗಳಿರುವ ಡೆಮೊ ನಕ್ಷೆ | ☐ |
| `map.demo` | Demo map · no live map API key configured · positions are fictional demo outlets | डेमो नक्शा · कोई लाइव मैप API कुंजी सेट नहीं · स्थान काल्पनिक डेमो आउटलेट के हैं | ಡೆಮೊ ನಕ್ಷೆ · ಲೈವ್ ನಕ್ಷೆ API ಕೀ ಹೊಂದಿಸಿಲ್ಲ · ಸ್ಥಾನಗಳು ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಔಟ್‌ಲೆಟ್‌ಗಳದ್ದು | ☐ |
| `map.keyDetected` | Map key detected — wire your provider in components/DemoMap.tsx | मैप कुंजी मिली — अपना प्रदाता components/DemoMap.tsx में जोड़ें | ನಕ್ಷೆ ಕೀ ಪತ್ತೆಯಾಗಿದೆ — ನಿಮ್ಮ ಪೂರೈಕೆದಾರರನ್ನು components/DemoMap.tsx ನಲ್ಲಿ ಸೇರಿಸಿ | ☐ |
| `map.marker` | {title}, {vendor}, ₹{price}, {qty} left | {title}, {vendor}, ₹{price}, {qty} बाकी | {title}, {vendor}, ₹{price}, {qty} ಉಳಿದಿವೆ | ☐ |
| `map.markerTitle` | {title} · {vendor} · ₹{price} · {qty} left | {title} · {vendor} · ₹{price} · {qty} बाकी | {title} · {vendor} · ₹{price} · {qty} ಉಳಿದಿವೆ | ☐ |
| `map.markers` | {n} markers · same results as the list | {n} मार्कर · सूची जैसे ही नतीजे | {n} ಮಾರ್ಕರ್‌ಗಳು · ಪಟ್ಟಿಯಂತೆಯೇ ಫಲಿತಾಂಶ | ☐ |

## markdown

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `markdown.addStep` | Add step | चरण जोड़ें | ಹಂತ ಸೇರಿಸಿ | ☐ |
| `markdown.applied` | {n} step(s) already ran. | {n} चरण पहले ही चल चुके हैं। | {n} ಹಂತ(ಗಳು) ಈಗಾಗಲೇ ನಡೆದಿವೆ. | ☐ |
| `markdown.help` | Lower the price automatically as pickup end nears. Up to 3 steps, 30–{max}% off the original price, each deeper than the last. A price only ever goes down. | पिकअप खत्म होने के करीब आने पर कीमत अपने-आप घटाएँ। अधिकतम 3 चरण, मूल कीमत पर 30–{max}% छूट, हर चरण पिछले से गहरा। कीमत केवल घटती है। | ಪಿಕಪ್ ಅಂತ್ಯ ಹತ್ತಿರವಾದಂತೆ ಬೆಲೆಯನ್ನು ತಾನಾಗಿಯೇ ಇಳಿಸಿ. ಗರಿಷ್ಠ 3 ಹಂತಗಳು, ಮೂಲ ಬೆಲೆಯ ಮೇಲೆ 30–{max}% ರಿಯಾಯಿತಿ, ಪ್ರತಿ ಹಂತ ಹಿಂದಿನದಕ್ಕಿಂತ ಹೆಚ್ಚು. ಬೆಲೆ ಕೇವಲ ಇಳಿಯುತ್ತದೆ. | ☐ |
| `markdown.noSuggestion` | No further markdown is suggested for this window and price. | इस समय-सीमा और कीमत के लिए आगे कोई मार्कडाउन नहीं सुझाया गया। | ಈ ಅವಧಿ ಮತ್ತು ಬೆಲೆಗೆ ಹೆಚ್ಚಿನ ಇಳಿಕೆ ಸೂಚಿಸಲಾಗಿಲ್ಲ. | ☐ |
| `markdown.pctOff` | % off | % छूट | % ರಿಯಾಯಿತಿ | ☐ |
| `markdown.removeStep` | Remove step {n} | चरण {n} हटाएँ | ಹಂತ {n} ತೆಗೆದುಹಾಕಿ | ☐ |
| `markdown.stepAt` | Step {n} at | चरण {n} का समय | ಹಂತ {n} ಸಮಯ | ☐ |
| `markdown.stepPrice` | Price becomes {price} | कीमत होगी {price} | ಬೆಲೆ {price} ಆಗುತ್ತದೆ | ☐ |
| `markdown.stepRange` | Enter 30–80 | 30–80 दर्ज करें | 30–80 ನಮೂದಿಸಿ | ☐ |
| `markdown.title` | Auto-markdown schedule (optional) | ऑटो-मार्कडाउन शेड्यूल (वैकल्पिक) | ಸ್ವಯಂ ಬೆಲೆ ಇಳಿಕೆ ವೇಳಾಪಟ್ಟಿ (ಐಚ್ಛಿಕ) | ☐ |
| `markdown.useSuggested` | Use suggested schedule | सुझाया गया शेड्यूल लगाएँ | ಸೂಚಿತ ವೇಳಾಪಟ್ಟಿ ಬಳಸಿ | ☐ |

## mod

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `mod.dismiss` | Dismiss | खारिज करें | ವಜಾಗೊಳಿಸಿ | ☐ |
| `mod.edit` | Save edit | बदलाव सहेजें | ಬದಲಾವಣೆ ಉಳಿಸಿ | ☐ |
| `mod.empty` | Nothing to moderate | मॉडरेट करने को कुछ नहीं | ಮಾಡರೇಟ್ ಮಾಡಲು ಏನೂ ಇಲ್ಲ | ☐ |
| `mod.emptyHelp` | Flagged items appear here. | चिह्नित आइटम यहाँ दिखेंगे। | ಗುರುತಿಸಲಾದ ಐಟಂಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `mod.help` | Listings, reviews and vendors flagged by keyword or by 3 or more reports. Every action needs a reason and is recorded. | कीवर्ड या 3 या अधिक रिपोर्ट से चिह्नित लिस्टिंग, समीक्षाएँ और वेंडर। हर कार्रवाई के लिए कारण ज़रूरी है और दर्ज होता है। | ಕೀವರ್ಡ್ ಅಥವಾ 3 ಅಥವಾ ಹೆಚ್ಚು ವರದಿಗಳಿಂದ ಗುರುತಿಸಲಾದ ಲಿಸ್ಟಿಂಗ್‌ಗಳು, ವಿಮರ್ಶೆಗಳು ಮತ್ತು ವೆಂಡರ್‌ಗಳು. ಪ್ರತಿ ಕ್ರಿಯೆಗೂ ಕಾರಣ ಬೇಕು ಮತ್ತು ದಾಖಲಾಗುತ್ತದೆ. | ☐ |
| `mod.hide` | Hide now | अभी छिपाएँ | ಈಗ ಮರೆಮಾಡಿ | ☐ |
| `mod.history` | Decision history | निर्णय इतिहास | ನಿರ್ಧಾರ ಇತಿಹಾಸ | ☐ |
| `mod.newDescription` | Corrected description | सही विवरण | ಸರಿಪಡಿಸಿದ ವಿವರಣೆ | ☐ |
| `mod.newText` | Replacement text | बदला हुआ पाठ | ಬದಲಿ ಪಠ್ಯ | ☐ |
| `mod.newTitle` | Corrected title | सही शीर्षक | ಸರಿಪಡಿಸಿದ ಶೀರ್ಷಿಕೆ | ☐ |
| `mod.openCount` | {n} need review. | {n} की समीक्षा बाकी। | {n} ಪರಿಶೀಲನೆ ಬಾಕಿ. | ☐ |
| `mod.reason` | Reason (shown to the person affected) | कारण (प्रभावित व्यक्ति को दिखेगा) | ಕಾರಣ (ಪ್ರಭಾವಿತ ವ್ಯಕ್ತಿಗೆ ಕಾಣುತ್ತದೆ) | ☐ |
| `mod.reason.hidden` | Hidden by an administrator | एडमिन द्वारा छिपाया गया | ನಿರ್ವಾಹಕರು ಮರೆಮಾಡಿದ್ದಾರೆ | ☐ |
| `mod.reason.keyword` | Keyword: {words} | कीवर्ड: {words} | ಕೀವರ್ಡ್: {words} | ☐ |
| `mod.reason.reports` | {n} open reports | {n} खुली रिपोर्टें | {n} ತೆರೆದ ವರದಿಗಳು | ☐ |
| `mod.restore` | Restore | बहाल करें | ಮರುಸ್ಥಾಪಿಸಿ | ☐ |
| `mod.review` | Review | समीक्षा करें | ಪರಿಶೀಲಿಸಿ | ☐ |
| `mod.reviewOf` | {rating}★ review of {vendor} | {vendor} की {rating}★ समीक्षा | {vendor} ಕುರಿತು {rating}★ ವಿಮರ್ಶೆ | ☐ |
| `mod.state.hidden` | Hidden | छिपाया गया | ಮರೆಮಾಡಲಾಗಿದೆ | ☐ |
| `mod.state.open` | Needs review | समीक्षा चाहिए | ಪರಿಶೀಲನೆ ಬೇಕು | ☐ |
| `mod.state.resolved` | Reviewed | समीक्षित | ಪರಿಶೀಲಿಸಲಾಗಿದೆ | ☐ |
| `mod.suspend` | Suspend account | खाता निलंबित करें | ಖಾತೆ ಅಮಾನತು ಮಾಡಿ | ☐ |
| `mod.suspendDays` | Suspend for (days) | निलंबन (दिन) | ಅಮಾನತು (ದಿನಗಳು) | ☐ |
| `mod.title` | Moderation | मॉडरेशन | ಮಾಡರೇಶನ್ | ☐ |
| `mod.type.listing` | Listing | लिस्टिंग | ಲಿಸ್ಟಿಂಗ್ | ☐ |
| `mod.type.review` | Review | समीक्षा | ವಿಮರ್ಶೆ | ☐ |
| `mod.type.vendor` | Vendor | वेंडर | ವೆಂಡರ್ | ☐ |
| `mod.warn` | Warn | चेतावनी | ಎಚ್ಚರಿಕೆ | ☐ |

## nav

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `nav.analytics` | Analytics | विश्लेषण | ವಿಶ್ಲೇಷಣೆ | ☐ |
| `nav.approvals` | Approvals | अनुमोदन | ಅನುಮೋದನೆಗಳು | ☐ |
| `nav.cityImpact` | City impact | शहर पर प्रभाव | ನಗರದ ಪರಿಣಾಮ | ☐ |
| `nav.discover` | Discover | खोजें | ಹುಡುಕಿ | ☐ |
| `nav.distributionLog` | Distribution log | वितरण लॉग | ವಿತರಣಾ ಲಾಗ್ | ☐ |
| `nav.donationFeed` | Donation feed | दान फ़ीड | ದಾನ ಫೀಡ್ | ☐ |
| `nav.flagged` | Flagged | चिह्नित | ಗುರುತಿಸಲಾದವು | ☐ |
| `nav.following` | Following | फ़ॉलो किए गए | ಅನುಸರಿಸುತ್ತಿರುವವರು | ☐ |
| `nav.liveListings` | Live listings | लाइव लिस्टिंग | ಲೈವ್ ಪಟ್ಟಿಗಳು | ☐ |
| `nav.moderation` | Moderation | मॉडरेशन | ಮಾಡರೇಶನ್ | ☐ |
| `nav.myImpact` | My impact | मेरा प्रभाव | ನನ್ನ ಪರಿಣಾಮ | ☐ |
| `nav.myOrders` | My orders | मेरे ऑर्डर | ನನ್ನ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `nav.outletProfile` | Outlet profile | आउटलेट प्रोफ़ाइल | ಔಟ್‌ಲೆಟ್ ಪ್ರೊಫೈಲ್ | ☐ |
| `nav.pastListings` | Past listings | पिछली लिस्टिंग | ಹಿಂದಿನ ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `nav.payouts` | Payouts | भुगतान | ಪಾವತಿಗಳು | ☐ |
| `nav.quickList` | Quick list | तुरंत लिस्ट करें | ತ್ವರಿತ ಪಟ್ಟಿ | ☐ |
| `nav.receipts` | Receipts | रसीदें | ರಸೀದಿಗಳು | ☐ |
| `nav.referrals` | Credit and referrals | क्रेडिट और रेफ़रल | ಕ್ರೆಡಿಟ್ ಮತ್ತು ರೆಫರಲ್‌ಗಳು | ☐ |
| `nav.reports` | Reports | रिपोर्ट | ವರದಿಗಳು | ☐ |
| `nav.restaurantRequests` | Restaurant requests | रेस्तरां अनुरोध | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು | ☐ |
| `nav.scan` | Scan & hand over | स्कैन करें और सौंपें | ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಹಸ್ತಾಂತರಿಸಿ | ☐ |
| `nav.settings` | Settings | सेटिंग्स | ಸೆಟ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `nav.team` | Team | टीम | ತಂಡ | ☐ |
| `nav.today` | Today | आज | ಇಂದು | ☐ |
| `nav.verification` | Verification | सत्यापन | ಪರಿಶೀಲನೆ | ☐ |

## navd

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `navd.analytics` | Sales, best hours and certificates | बिक्री, सबसे अच्छे घंटे और प्रमाणपत्र | ಮಾರಾಟ, ಉತ್ತಮ ಸಮಯಗಳು ಮತ್ತು ಪ್ರಮಾಣಪತ್ರಗಳು | ☐ |
| `navd.approvals` | Review vendor and charity applications | वेंडर और संस्था के आवेदन देखें | ವೆಂಡರ್ ಮತ್ತು ಸಂಸ್ಥೆ ಅರ್ಜಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ | ☐ |
| `navd.cityImpact` | Meals rescued across the city | पूरे शहर में बचाए गए भोजन | ನಗರದಾದ್ಯಂತ ಉಳಿಸಿದ ಊಟಗಳು | ☐ |
| `navd.discover` | Find surplus food near you | अपने पास बचा हुआ खाना खोजें | ನಿಮ್ಮ ಹತ್ತಿರದ ಉಳಿದ ಆಹಾರ ಹುಡುಕಿ | ☐ |
| `navd.distributionLog` | Servings and people reached, for every donation you logged | आपके दर्ज किए हर दान के सर्विंग और पहुँचे लोग | ನೀವು ದಾಖಲಿಸಿದ ಪ್ರತಿ ದಾನದ ಸರ್ವಿಂಗ್ ಮತ್ತು ತಲುಪಿದ ಜನರು | ☐ |
| `navd.donationFeed` | Free food you can claim | मुफ़्त खाना जिसे आप ले सकते हैं | ನೀವು ಪಡೆಯಬಹುದಾದ ಉಚಿತ ಆಹಾರ | ☐ |
| `navd.flagged` | Low-rated vendors and repeat no-shows | कम रेटिंग वाले वेंडर और बार-बार न आने वाले | ಕಡಿಮೆ ರೇಟಿಂಗ್ ವೆಂಡರ್‌ಗಳು ಮತ್ತು ಪದೇ ಪದೇ ಬಾರದವರು | ☐ |
| `navd.following` | Restaurants you follow | जिन रेस्तराँ को आप फ़ॉलो करते हैं | ನೀವು ಅನುಸರಿಸುವ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು | ☐ |
| `navd.liveListings` | Every dish you can pick up right now, as a simple list | अभी लेने लायक हर व्यंजन, एक सरल सूची में | ಈಗ ತೆಗೆದುಕೊಳ್ಳಬಹುದಾದ ಪ್ರತಿ ಖಾದ್ಯ, ಸರಳ ಪಟ್ಟಿಯಲ್ಲಿ | ☐ |
| `navd.moderation` | Review flagged listings and reviews | चिह्नित लिस्टिंग और समीक्षाएँ देखें | ಗುರುತಿಸಿದ ಲಿಸ್ಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆಗಳನ್ನು ನೋಡಿ | ☐ |
| `navd.myImpact` | Meals you've saved, money and CO2 | आपके बचाए भोजन, पैसे और CO2 | ನೀವು ಉಳಿಸಿದ ಊಟ, ಹಣ ಮತ್ತು CO2 | ☐ |
| `navd.myOrders` | Your reservations and pickup passes | आपके आरक्षण और पिकअप पास | ನಿಮ್ಮ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಮತ್ತು ಪಿಕಪ್ ಪಾಸ್‌ಗಳು | ☐ |
| `navd.outletProfile` | Your business details | आपके व्यवसाय का विवरण | ನಿಮ್ಮ ವ್ಯವಹಾರದ ವಿವರಗಳು | ☐ |
| `navd.pastListings` | Ended, sold-out and paused listings, with what sold | खत्म, बिक चुकी और रोकी गई लिस्टिंग, बिक्री के साथ | ಮುಗಿದ, ಮಾರಾಟವಾದ ಮತ್ತು ವಿರಾಮದಲ್ಲಿರುವ ಲಿಸ್ಟಿಂಗ್‌ಗಳು, ಮಾರಾಟದ ವಿವರದೊಂದಿಗೆ | ☐ |
| `navd.payouts` | What you earn after the platform fee | प्लैटफ़ॉर्म शुल्क के बाद आपकी कमाई | ವೇದಿಕೆ ಶುಲ್ಕದ ನಂತರ ನಿಮ್ಮ ಗಳಿಕೆ | ☐ |
| `navd.quickList` | Put surplus food on sale in a minute | बचा खाना एक मिनट में बिक्री पर डालें | ಉಳಿದ ಆಹಾರವನ್ನು ಒಂದೇ ನಿಮಿಷದಲ್ಲಿ ಮಾರಾಟಕ್ಕೆ ಹಾಕಿ | ☐ |
| `navd.receipts` | Donation receipts to download | डाउनलोड करने के लिए दान रसीदें | ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ದಾನ ರಸೀದಿಗಳು | ☐ |
| `navd.referrals` | Invite friends and use your credit | दोस्तों को बुलाएँ और क्रेडिट इस्तेमाल करें | ಸ್ನೇಹಿತರನ್ನು ಆಹ್ವಾನಿಸಿ, ಕ್ರೆಡಿಟ್ ಬಳಸಿ | ☐ |
| `navd.reports` | Customer reports to review | देखने के लिए ग्राहक रिपोर्ट | ಪರಿಶೀಲಿಸಬೇಕಾದ ಗ್ರಾಹಕ ವರದಿಗಳು | ☐ |
| `navd.scan` | Hand over an order with its code | कोड से ऑर्डर सौंपें | ಕೋಡ್‌ನಿಂದ ಆರ್ಡರ್ ಹಸ್ತಾಂತರಿಸಿ | ☐ |
| `navd.settings` | Rules, limits and feature switches | नियम, सीमाएँ और फ़ीचर स्विच | ನಿಯಮಗಳು, ಮಿತಿಗಳು ಮತ್ತು ವೈಶಿಷ್ಟ್ಯ ಸ್ವಿಚ್‌ಗಳು | ☐ |
| `navd.team` | Outlets, staff and invites | आउटलेट, स्टाफ़ और आमंत्रण | ಔಟ್‌ಲೆಟ್‌ಗಳು, ಸಿಬ್ಬಂದಿ ಮತ್ತು ಆಹ್ವಾನಗಳು | ☐ |
| `navd.today` | Today's orders and listings | आज के ऑर्डर और लिस्टिंग | ಇಂದಿನ ಆರ್ಡರ್‌ಗಳು ಮತ್ತು ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `navd.verification` | Your charity's verification | आपकी संस्था का सत्यापन | ನಿಮ್ಮ ಸಂಸ್ಥೆಯ ಪರಿಶೀಲನೆ | ☐ |

## ndist

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `ndist.clear` | Clear dates | तारीख़ें हटाएँ | ದಿನಾಂಕ ತೆರವುಗೊಳಿಸಿ | ☐ |
| `ndist.empty` | Nothing logged yet. After you collect a donation, log the servings and people reached and it will be kept here. | अभी कुछ दर्ज नहीं। दान इकट्ठा करने के बाद सर्विंग और पहुँचे लोग दर्ज करें; वे यहाँ सुरक्षित रहेंगे। | ಇನ್ನೂ ಏನೂ ದಾಖಲಾಗಿಲ್ಲ. ದಾನ ಸಂಗ್ರಹಿಸಿದ ಮೇಲೆ ಸರ್ವಿಂಗ್ ಮತ್ತು ತಲುಪಿದ ಜನರನ್ನು ದಾಖಲಿಸಿ; ಅದು ಇಲ್ಲಿ ಉಳಿಯುತ್ತದೆ. | ☐ |
| `ndist.emptyRange` | Nothing logged in these dates. | इन तारीख़ों में कुछ दर्ज नहीं। | ಈ ದಿನಾಂಕಗಳಲ್ಲಿ ಏನೂ ದಾಖಲಾಗಿಲ್ಲ. | ☐ |
| `ndist.export` | Download spreadsheet (CSV) | स्प्रेडशीट डाउनलोड करें (CSV) | ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (CSV) | ☐ |
| `ndist.filter` | Filter by date | तारीख़ से छाँटें | ದಿನಾಂಕದ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ | ☐ |
| `ndist.history` | Your history | आपका इतिहास | ನಿಮ್ಮ ಇತಿಹಾಸ | ☐ |
| `ndist.intro` | How you used the food you collected: servings, people reached and where. Log each collected donation once; everything adds up here. | आपने इकट्ठा किए खाने का क्या किया: सर्विंग, पहुँचे लोग और जगह। हर इकट्ठा किए दान को एक बार दर्ज करें; सब कुछ यहाँ जुड़ता जाता है। | ನೀವು ಸಂಗ್ರಹಿಸಿದ ಆಹಾರವನ್ನು ಹೇಗೆ ಬಳಸಿದಿರಿ: ಸರ್ವಿಂಗ್, ತಲುಪಿದ ಜನರು ಮತ್ತು ಸ್ಥಳ. ಸಂಗ್ರಹಿಸಿದ ಪ್ರತಿ ದಾನವನ್ನು ಒಮ್ಮೆ ದಾಖಲಿಸಿ; ಎಲ್ಲವೂ ಇಲ್ಲಿ ಕೂಡಿಕೊಳ್ಳುತ್ತದೆ. | ☐ |
| `ndist.loggedOn` | Logged {when} | दर्ज किया {when} | ದಾಖಲಿಸಿದ್ದು {when} | ☐ |
| `ndist.pending` | Collected, not logged yet | इकट्ठा किया, अभी दर्ज नहीं | ಸಂಗ್ರಹಿಸಲಾಗಿದೆ, ಇನ್ನೂ ದಾಖಲಿಸಿಲ್ಲ | ☐ |
| `ndist.pendingHelp` | Tell us how this food was used. It takes a minute and shows up in your history below. | बताएँ कि यह खाना कैसे इस्तेमाल हुआ। इसमें एक मिनट लगता है और नीचे आपके इतिहास में दिखेगा। | ಈ ಆಹಾರವನ್ನು ಹೇಗೆ ಬಳಸಿದಿರಿ ಎಂದು ತಿಳಿಸಿ. ಒಂದು ನಿಮಿಷ ಸಾಕು, ಕೆಳಗಿನ ನಿಮ್ಮ ಇತಿಹಾಸದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `ndist.photo` | Photo {n} | फ़ोटो {n} | ಫೋಟೋ {n} | ☐ |
| `ndist.place` | Place served | सेवा की जगह | ಸೇವೆ ಮಾಡಿದ ಸ್ಥಳ | ☐ |
| `ndist.sum.logged` | Donations logged | दर्ज किए दान | ದಾಖಲಿಸಿದ ದಾನಗಳು | ☐ |
| `ndist.sum.people` | People reached | पहुँचे लोग | ತಲುಪಿದ ಜನರು | ☐ |
| `ndist.sum.places` | Places served | सेवा की जगहें | ಸೇವೆ ಮಾಡಿದ ಸ್ಥಳಗಳು | ☐ |
| `ndist.sum.servings` | Servings | सर्विंग | ಸರ್ವಿಂಗ್‌ಗಳು | ☐ |
| `ndist.summary` | Totals | कुल | ಒಟ್ಟು | ☐ |
| `ndist.title` | Distribution log | वितरण लॉग | ವಿತರಣಾ ಲಾಗ್ | ☐ |

## ngo

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `ngo.allergensLine` | Allergens (vendor-supplied): {list} | एलर्जी वाली चीज़ें (विक्रेता द्वारा दी गई): {list} | ಅಲರ್ಜಿಕಾರಕಗಳು (ಮಾರಾಟಗಾರರು ನೀಡಿದ್ದು): {list} | ☐ |
| `ngo.approvalTitle` | Approval required | स्वीकृति ज़रूरी है | ಅನುಮೋದನೆ ಅಗತ್ಯ | ☐ |
| `ngo.available` | Available now ({n}) | अभी उपलब्ध ({n}) | ಈಗ ಲಭ್ಯವಿದೆ ({n}) | ☐ |
| `ngo.claimAll` | Claim all {qty} · free | सभी {qty} लें · मुफ़्त | ಎಲ್ಲಾ {qty} ಕ್ಲೈಮ್ ಮಾಡಿ · ಉಚಿತ | ☐ |
| `ngo.claimNeedApproval` | Claim (approval required) | दावा करें (स्वीकृति ज़रूरी) | ಕ್ಲೈಮ್ (ಅನುಮೋದನೆ ಅಗತ್ಯ) | ☐ |
| `ngo.claimedMsg` | Claimed — see your collection code below. | दावा हो गया — नीचे अपना कलेक्शन कोड देखें। | ಕ್ಲೈಮ್ ಆಗಿದೆ — ಕೆಳಗೆ ನಿಮ್ಮ ಸಂಗ್ರಹ ಕೋಡ್ ನೋಡಿ. | ☐ |
| `ngo.collectBy` | Collect by {time} | {time} तक लें | {time} ರೊಳಗೆ ಪಡೆಯಿರಿ | ☐ |
| `ngo.collected` | Collected {when} | {when} को लिया गया | {when} ರಂದು ಸಂಗ್ರಹಿಸಲಾಗಿದೆ | ☐ |
| `ngo.directions` | Directions | रास्ता | ದಾರಿ | ☐ |
| `ngo.directionsVendor` | Directions to vendor | विक्रेता तक रास्ता | ಮಾರಾಟಗಾರರ ಬಳಿಗೆ ದಾರಿ | ☐ |
| `ngo.freeBatches` | Free batches within {km} km. Claims are all-or-nothing: the whole batch locks to the first approved NGO. | {km} किमी के भीतर मुफ़्त बैच। दावा पूरे बैच का ही होता है: पूरा बैच पहले स्वीकृत NGO के नाम हो जाता है। | {km} ಕಿಮೀ ಒಳಗಿನ ಉಚಿತ ಬ್ಯಾಚ್‌ಗಳು. ಕ್ಲೈಮ್ ಪೂರ್ಣವಾಗಿಯೇ: ಇಡೀ ಬ್ಯಾಚ್ ಮೊದಲ ಅನುಮೋದಿತ NGO ಗೆ ಲಾಕ್ ಆಗುತ್ತದೆ. | ☐ |
| `ngo.moreAria` | More options for this claim | इस दावे के और विकल्प | ಈ ಕ್ಲೇಮ್‌ನ ಇನ್ನಷ್ಟು ಆಯ್ಕೆಗಳು | ☐ |
| `ngo.myClaims` | My claims | मेरे दावे | ನನ್ನ ಕ್ಲೈಮ್‌ಗಳು | ☐ |
| `ngo.noClaims` | No claims yet. | अभी कोई दावा नहीं। | ಇನ್ನೂ ಕ್ಲೈಮ್‌ಗಳಿಲ್ಲ. | ☐ |
| `ngo.noOpen` | No open batches nearby. Batches appear when a vendor's pickup window ends with unreserved food. | पास में कोई खुला बैच नहीं। जब विक्रेता के पिकअप का समय बिना आरक्षित खाने के साथ खत्म होता है, तब बैच दिखते हैं। | ಹತ್ತಿರದಲ್ಲಿ ತೆರೆದ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ. ಮಾರಾಟಗಾರರ ಪಿಕಪ್ ಸಮಯ ಕಾಯ್ದಿರಿಸದ ಆಹಾರದೊಂದಿಗೆ ಮುಗಿದಾಗ ಬ್ಯಾಚ್‌ಗಳು ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `ngo.noneDeclared` | none declared | कोई नहीं बताई गई | ಯಾವುದನ್ನೂ ತಿಳಿಸಿಲ್ಲ | ☐ |
| `ngo.pref.any` | Any food | कोई भी खाना | ಯಾವುದೇ ಆಹಾರ | ☐ |
| `ngo.pref.applyAgain` | Use my choice again | मेरा चुनाव फिर लगाएँ | ನನ್ನ ಆಯ್ಕೆಯನ್ನು ಮತ್ತೆ ಬಳಸಿ | ☐ |
| `ngo.pref.hidden` | {n} offers hidden by this choice. | इस चुनाव से {n} ऑफ़र छिपे हैं। | ಈ ಆಯ್ಕೆಯಿಂದ {n} ಕೊಡುಗೆಗಳು ಮರೆಯಾಗಿವೆ. | ☐ |
| `ngo.pref.nonveg` | Non-vegetarian only | सिर्फ़ मांसाहारी | ಮಾಂಸಾಹಾರ ಮಾತ್ರ | ☐ |
| `ngo.pref.showAll` | Show all | सब दिखाएँ | ಎಲ್ಲವನ್ನೂ ತೋರಿಸಿ | ☐ |
| `ngo.pref.title` | Food you can take | आप कौन-सा खाना ले सकते हैं | ನೀವು ತೆಗೆದುಕೊಳ್ಳಬಹುದಾದ ಆಹಾರ | ☐ |
| `ngo.pref.veg` | Vegetarian only | सिर्फ़ शाकाहारी | ಸಸ್ಯಾಹಾರ ಮಾತ್ರ | ☐ |
| `ngo.prepared` | Prepared {when} | तैयार किया गया {when} | ತಯಾರಿಸಿದ್ದು {when} | ☐ |
| `ngo.release` | Release claim | दावा छोड़ें | ಕ್ಲೈಮ್ ಬಿಡುಗಡೆ ಮಾಡಿ | ☐ |
| `ngo.releaseConfirm` | Release this batch so another NGO can collect it? | यह बैच छोड़ दें ताकि कोई दूसरा NGO इसे ले सके? | ಬೇರೊಂದು NGO ಸಂಗ್ರಹಿಸಲು ಈ ಬ್ಯಾಚ್ ಅನ್ನು ಬಿಡುಗಡೆ ಮಾಡಬೇಕೇ? | ☐ |
| `ngo.showCode` | Show this collection code to the vendor: | यह कलेक्शन कोड विक्रेता को दिखाएँ: | ಈ ಸಂಗ್ರಹ ಕೋಡ್ ಅನ್ನು ಮಾರಾಟಗಾರರಿಗೆ ತೋರಿಸಿ: | ☐ |
| `ngo.start` | Start NGO verification | NGO सत्यापन शुरू करें | NGO ಪರಿಶೀಲನೆ ಆರಂಭಿಸಿ | ☐ |
| `ngo.title` | DONATION FEED | दान फ़ीड | ದೇಣಿಗೆ ಫೀಡ್ | ☐ |
| `ngo.verification` | Verification {status}. | सत्यापन {status}। | ಪರಿಶೀಲನೆ {status}. | ☐ |
| `ngo.verifiedNgo` | Verified NGO | सत्यापित NGO | ಪರಿಶೀಲಿತ NGO | ☐ |
| `ngo.viewOnly` | You can view the feed, but only approved NGOs can claim. | आप फ़ीड देख सकते हैं, पर सिर्फ़ स्वीकृत NGO ही दावा कर सकते हैं। | ನೀವು ಫೀಡ್ ನೋಡಬಹುದು, ಆದರೆ ಅನುಮೋದಿತ NGO ಗಳು ಮಾತ್ರ ಕ್ಲೈಮ್ ಮಾಡಬಹುದು. | ☐ |
| `ngo.viewVerification` | View verification | सत्यापन देखें | ಪರಿಶೀಲನೆ ನೋಡಿ | ☐ |

## notif

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `notif.accessRemoved` | Your access to {org} was removed. | {org} तक आपकी पहुँच हटा दी गई। | {org} ಗೆ ನಿಮ್ಮ ಪ್ರವೇಶವನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ. | ☐ |
| `notif.applicationInfo` | The admin needs more details for your registration: open it to reply. | एडमिन को आपके रजिस्ट्रेशन के लिए और जानकारी चाहिए: जवाब देने के लिए खोलें। | ಅಡ್ಮಿನ್‌ಗೆ ನಿಮ್ಮ ನೋಂದಣಿಗೆ ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು: ಉತ್ತರಿಸಲು ತೆರೆಯಿರಿ. | ☐ |
| `notif.applicationMessage` | New message on the registration of {name}. | {name} के रजिस्ट्रेशन पर नया संदेश। | {name} ನೋಂದಣಿಯ ಮೇಲೆ ಹೊಸ ಸಂದೇಶ. | ☐ |
| `notif.applicationNew` | New {kind} registration: {name} (from {owner}). | नया {kind} रजिस्ट्रेशन: {name} ({owner} की ओर से)। | ಹೊಸ {kind} ನೋಂದಣಿ: {name} ({owner} ಅವರಿಂದ). | ☐ |
| `notif.applicationUpdated` | {name} sent new answers ({owner}) and needs another look. | {name} ने नए जवाब भेजे ({owner}); उन्हें फिर से देखना है। | {name} ಹೊಸ ಉತ್ತರಗಳನ್ನು ಕಳುಹಿಸಿದೆ ({owner}); ಮತ್ತೊಮ್ಮೆ ನೋಡಬೇಕು. | ☐ |
| `notif.approvalDecision` | Your {kind} application was {status} (demo approval, not a regulatory approval). | आपका {kind} आवेदन {status} हुआ (डेमो स्वीकृति, कोई सरकारी मंज़ूरी नहीं)। | ನಿಮ್ಮ {kind} ಅರ್ಜಿ {status} ಆಗಿದೆ (ಡೆಮೊ ಅನುಮೋದನೆ, ನಿಯಂತ್ರಕ ಅನುಮೋದನೆಯಲ್ಲ). | ☐ |
| `notif.approvalRejected` | Your {kind} application was {status}: {reason} (demo approval, not a regulatory approval). | आपका {kind} आवेदन {status} हुआ: {reason} (डेमो स्वीकृति, कोई सरकारी मंज़ूरी नहीं)। | ನಿಮ್ಮ {kind} ಅರ್ಜಿ {status} ಆಗಿದೆ: {reason} (ಡೆಮೊ ಅನುಮೋದನೆ, ನಿಯಂತ್ರಕ ಅನುಮೋದನೆಯಲ್ಲ). | ☐ |
| `notif.batchClaimed` | {org} claimed {ref} ({qty} × {title}). | {org} ने {ref} क्लेम किया ({qty} × {title})। | {org} {ref} ಅನ್ನು ಕ್ಲೈಮ್ ಮಾಡಿದೆ ({qty} × {title}). | ☐ |
| `notif.cancelledByCustomer` | {ref} was cancelled by the customer. | {ref} ग्राहक ने रद्द कर दिया। | {ref} ಅನ್ನು ಗ್ರಾಹಕರು ರದ್ದು ಮಾಡಿದ್ದಾರೆ. | ☐ |
| `notif.cancelledFree` | {ref} cancelled. | {ref} रद्द हो गया। | {ref} ರದ್ದಾಗಿದೆ. | ☐ |
| `notif.cancelledFreeCredit` | {ref} cancelled. ₹{credit} credit returned. | {ref} रद्द हो गया। ₹{credit} का क्रेडिट लौटा दिया गया। | {ref} ರದ್ದಾಗಿದೆ. ₹{credit} ಕ್ರೆಡಿಟ್ ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ. | ☐ |
| `notif.cancelledFreeRefund` | {ref} cancelled. Refund of ₹{refund} issued. | {ref} रद्द हो गया। ₹{refund} का रिफ़ंड जारी किया गया। | {ref} ರದ್ದಾಗಿದೆ. ₹{refund} ರಿಫಂಡ್ ನೀಡಲಾಗಿದೆ. | ☐ |
| `notif.cancelledFreeRefundCredit` | {ref} cancelled. Refund of ₹{refund} issued. ₹{credit} credit returned. | {ref} रद्द हो गया। ₹{refund} का रिफ़ंड जारी किया गया। ₹{credit} का क्रेडिट लौटा दिया गया। | {ref} ರದ್ದಾಗಿದೆ. ₹{refund} ರಿಫಂಡ್ ನೀಡಲಾಗಿದೆ. ₹{credit} ಕ್ರೆಡಿಟ್ ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ. | ☐ |
| `notif.cancelledLate` | {ref} cancelled. It was within 30 minutes of pickup, so it isn't refunded. | {ref} रद्द हो गया। यह पिकअप से 30 मिनट के भीतर था, इसलिए रिफ़ंड नहीं होगा। | {ref} ರದ್ದಾಗಿದೆ. ಇದು ಪಿಕಪ್‌ಗೆ 30 ನಿಮಿಷಗಳ ಒಳಗೆ ಇತ್ತು, ಆದ್ದರಿಂದ ರಿಫಂಡ್ ಆಗುವುದಿಲ್ಲ. | ☐ |
| `notif.certificateReady` | Your impact certificate for {month} is ready: {meals} meals rescued. Download it from Analytics. | {month} का आपका इम्पैक्ट सर्टिफ़िकेट तैयार है: {meals} खाने बचाए गए। इसे एनालिटिक्स से डाउनलोड करें। | {month} ರ ನಿಮ್ಮ ಪರಿಣಾಮ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ: {meals} ಊಟ ಉಳಿಸಲಾಗಿದೆ. ಅನಲಿಟಿಕ್ಸ್‌ನಿಂದ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ. | ☐ |
| `notif.checkoutCancelledByVendor` | Your checkout for {title} was cancelled by the vendor. | {title} का आपका चेकआउट विक्रेता ने रद्द कर दिया। | {title} ಗಾಗಿ ನಿಮ್ಮ ಚೆಕ್‌ಔಟ್ ಅನ್ನು ಮಾರಾಟಗಾರರು ರದ್ದು ಮಾಡಿದ್ದಾರೆ. | ☐ |
| `notif.creditFirstRescue` | You earned ₹{amount} credit for your first rescue. Use it on your next order. | आपको पहली बार खाना बचाने पर ₹{amount} का क्रेडिट मिला। इसे अपने अगले ऑर्डर में इस्तेमाल करें। | ನಿಮ್ಮ ಮೊದಲ ಆಹಾರ ರಕ್ಷಣೆಗೆ ನೀವು ₹{amount} ಕ್ರೆಡಿಟ್ ಗಳಿಸಿದ್ದೀರಿ. ಅದನ್ನು ನಿಮ್ಮ ಮುಂದಿನ ಆರ್ಡರ್‌ನಲ್ಲಿ ಬಳಸಿ. | ☐ |
| `notif.creditNote.holdExpired` | checkout hold expired | चेकआउट का होल्ड खत्म हो गया | ಚೆಕ್‌ಔಟ್ ಹೋಲ್ಡ್ ಮುಗಿದಿದೆ | ☐ |
| `notif.creditNote.notCompleted` | checkout was not completed | चेकआउट पूरा नहीं हुआ | ಚೆಕ್‌ಔಟ್ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ | ☐ |
| `notif.creditNote.orderCancelled` | order cancelled | ऑर्डर रद्द हुआ | ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ | ☐ |
| `notif.creditNote.refundedByAdmin` | refunded by an administrator | एडमिन द्वारा रिफ़ंड | ನಿರ್ವಾಹಕರಿಂದ ರಿಫಂಡ್ | ☐ |
| `notif.creditNote.vendorCancelled` | vendor cancelled the listing | विक्रेता ने लिस्टिंग रद्द कर दी | ಮಾರಾಟಗಾರರು ಲಿಸ್ಟಿಂಗ್ ರದ್ದು ಮಾಡಿದ್ದಾರೆ | ☐ |
| `notif.creditReferrerReward` | {name} collected their first order. ₹{amount} credit is in your balance. | {name} ने अपना पहला ऑर्डर ले लिया। ₹{amount} का क्रेडिट आपके बैलेंस में है। | {name} ತಮ್ಮ ಮೊದಲ ಆರ್ಡರ್ ತೆಗೆದುಕೊಂಡರು. ₹{amount} ಕ್ರೆಡಿಟ್ ನಿಮ್ಮ ಬ್ಯಾಲೆನ್ಸ್‌ನಲ್ಲಿದೆ. | ☐ |
| `notif.creditReturned` | ₹{amount} credit was returned to your balance ({note}). | ₹{amount} का क्रेडिट आपके बैलेंस में लौटा दिया गया ({note})। | ₹{amount} ಕ್ರೆಡಿಟ್ ನಿಮ್ಮ ಬ್ಯಾಲೆನ್ಸ್‌ಗೆ ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ ({note}). | ☐ |
| `notif.deliveryAssigned` | A rider{rider} is on the way to collect {ref}. | एक राइडर{rider} {ref} लेने के लिए रास्ते में है। | ಒಬ್ಬ ರೈಡರ್{rider} {ref} ತೆಗೆದುಕೊಳ್ಳಲು ದಾರಿಯಲ್ಲಿದ್ದಾರೆ. | ☐ |
| `notif.deliveryAssignedVendor` | A rider{rider} is on the way to collect {ref}. Check the collection code before handing over. | एक राइडर{rider} {ref} लेने के लिए रास्ते में है। सौंपने से पहले संग्रह कोड जाँच लें। | ಒಬ್ಬ ರೈಡರ್{rider} {ref} ತೆಗೆದುಕೊಳ್ಳಲು ದಾರಿಯಲ್ಲಿದ್ದಾರೆ. ಹಸ್ತಾಂತರಿಸುವ ಮೊದಲು ಸಂಗ್ರಹ ಕೋಡ್ ಪರಿಶೀಲಿಸಿ. | ☐ |
| `notif.deliveryDelivered` | {ref} was delivered. | {ref} पहुँचा दिया गया। | {ref} ತಲುಪಿಸಲಾಗಿದೆ. | ☐ |
| `notif.deliveryFailed` | The delivery for {ref} failed. You still hold the claim. | {ref} की डिलीवरी विफल हो गई। क्लेम अब भी आपके पास है। | {ref} ಗಾಗಿ ಡೆಲಿವರಿ ವಿಫಲವಾಯಿತು. ಕ್ಲೈಮ್ ಈಗಲೂ ನಿಮ್ಮ ಬಳಿ ಇದೆ. | ☐ |
| `notif.deliveryNoRider` | We couldn't book a rider for {ref}: {error} You still hold the claim: try again or collect it yourself before the deadline. | हम {ref} के लिए राइडर बुक नहीं कर सके: {error} क्लेम अब भी आपके पास है: फिर कोशिश करें या समय-सीमा से पहले खुद ले लें। | {ref} ಗಾಗಿ ರೈಡರ್ ಬುಕ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ: {error} ಕ್ಲೈಮ್ ಈಗಲೂ ನಿಮ್ಮ ಬಳಿ ಇದೆ: ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೊನೆಯ ಸಮಯದ ಮೊದಲು ನೀವೇ ತೆಗೆದುಕೊಳ್ಳಿ. | ☐ |
| `notif.deliveryNoRiderFound` | No rider accepted {ref}. You still hold the claim: try again or collect it yourself before the deadline. | किसी राइडर ने {ref} स्वीकार नहीं किया। क्लेम अब भी आपके पास है: फिर कोशिश करें या समय-सीमा से पहले खुद ले लें। | ಯಾವ ರೈಡರ್ ಕೂಡ {ref} ಅನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಲಿಲ್ಲ. ಕ್ಲೈಮ್ ಈಗಲೂ ನಿಮ್ಮ ಬಳಿ ಇದೆ: ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೊನೆಯ ಸಮಯದ ಮೊದಲು ನೀವೇ ತೆಗೆದುಕೊಳ್ಳಿ. | ☐ |
| `notif.deliveryPickedUp` | The rider{rider} has picked up {ref}. | राइडर{rider} ने {ref} उठा लिया है। | ರೈಡರ್{rider} {ref} ಅನ್ನು ತೆಗೆದುಕೊಂಡಿದ್ದಾರೆ. | ☐ |
| `notif.deliveryPickedUpVendor` | The rider{rider} has picked up {ref}. Check the collection code before handing over. | राइडर{rider} ने {ref} उठा लिया है। सौंपने से पहले संग्रह कोड जाँच लें। | ರೈಡರ್{rider} {ref} ಅನ್ನು ತೆಗೆದುಕೊಂಡಿದ್ದಾರೆ. ಹಸ್ತಾಂತರಿಸುವ ಮೊದಲು ಸಂಗ್ರಹ ಕೋಡ್ ಪರಿಶೀಲಿಸಿ. | ☐ |
| `notif.deliveryRequested` | Delivery requested for {ref} ({provider}, about ₹{fee}). We'll update you as the rider moves. | {ref} के लिए डिलीवरी माँगी गई ({provider}, लगभग ₹{fee})। राइडर के आगे बढ़ने पर हम आपको बताते रहेंगे। | {ref} ಗಾಗಿ ಡೆಲಿವರಿ ವಿನಂತಿಸಲಾಗಿದೆ ({provider}, ಸುಮಾರು ₹{fee}). ರೈಡರ್ ಚಲಿಸಿದಂತೆ ನಾವು ನಿಮಗೆ ತಿಳಿಸುತ್ತೇವೆ. | ☐ |
| `notif.donationCollected` | {ref} collected: {qty} × {title}. Donation recorded. | {ref} ले लिया गया: {qty} × {title}। दान दर्ज हो गया। | {ref} ಸಂಗ್ರಹಿಸಲಾಗಿದೆ: {qty} × {title}. ದಾನ ದಾಖಲಾಗಿದೆ. | ☐ |
| `notif.donationEscalation` | Still unclaimed: {qty} × {title} at {vendor}. Collect by {by}. | अभी तक किसी ने नहीं लिया: {vendor} पर {qty} × {title}। {by} तक ले लें। | ಇನ್ನೂ ಯಾರೂ ಕ್ಲೈಮ್ ಮಾಡಿಲ್ಲ: {vendor} ನಲ್ಲಿ {qty} × {title}. {by} ರೊಳಗೆ ತೆಗೆದುಕೊಳ್ಳಿ. | ☐ |
| `notif.etaAlmostThere` | {name} is almost there for {ref}. | {name} {ref} के लिए लगभग पहुँच गए हैं। | {name} {ref} ಗಾಗಿ ಬಹುತೇಕ ತಲುಪಿದ್ದಾರೆ. | ☐ |
| `notif.etaOnTheWay` | {name} is on the way to collect {ref} (about {minutes} min). | {name} {ref} लेने के लिए रास्ते में हैं (लगभग {minutes} मिनट)। | {name} {ref} ತೆಗೆದುಕೊಳ್ಳಲು ದಾರಿಯಲ್ಲಿದ್ದಾರೆ (ಸುಮಾರು {minutes} ನಿಮಿಷ). | ☐ |
| `notif.inviteAccepted` | {name} joined {org} as {role}. | {name} {org} में {role} के रूप में जुड़ गए। | {name} {org} ಗೆ {role} ಆಗಿ ಸೇರಿದ್ದಾರೆ. | ☐ |
| `notif.inviteReceived` | {org} invited you to join as {role}. Open /join/{token} to accept. | {org} ने आपको {role} के रूप में जुड़ने के लिए आमंत्रित किया है। स्वीकार करने के लिए /join/{token} खोलें। | {org} ನಿಮ್ಮನ್ನು {role} ಆಗಿ ಸೇರಲು ಆಹ್ವಾನಿಸಿದೆ. ಒಪ್ಪಿಕೊಳ್ಳಲು /join/{token} ತೆರೆಯಿರಿ. | ☐ |
| `notif.latePaymentRefund` | Your payment arrived after the 5-minute hold expired. A full test-mode refund of ₹{amount} has been initiated. | आपका भुगतान 5 मिनट का होल्ड खत्म होने के बाद आया। ₹{amount} का पूरा टेस्ट-मोड रिफ़ंड शुरू कर दिया गया है। | ನಿಮ್ಮ ಪಾವತಿ 5 ನಿಮಿಷಗಳ ಹೋಲ್ಡ್ ಮುಗಿದ ನಂತರ ಬಂದಿದೆ. ₹{amount} ರ ಪೂರ್ಣ ಟೆಸ್ಟ್-ಮೋಡ್ ರಿಫಂಡ್ ಆರಂಭಿಸಲಾಗಿದೆ. | ☐ |
| `notif.listingHidden` | Your listing "{title}" was hidden after a report. | एक रिपोर्ट के बाद आपकी लिस्टिंग "{title}" छिपा दी गई। | ವರದಿಯ ನಂತರ ನಿಮ್ಮ ಲಿಸ್ಟಿಂಗ್ "{title}" ಅನ್ನು ಮರೆಮಾಡಲಾಗಿದೆ. | ☐ |
| `notif.listingHiddenNote` | Your listing "{title}" was hidden after a report. {note} | एक रिपोर्ट के बाद आपकी लिस्टिंग "{title}" छिपा दी गई। {note} | ವರದಿಯ ನಂತರ ನಿಮ್ಮ ಲಿಸ್ಟಿಂಗ್ "{title}" ಅನ್ನು ಮರೆಮಾಡಲಾಗಿದೆ. {note} | ☐ |
| `notif.modEdit` | Save a Plate edited {what}: {reason} | {what} को Save a Plate ने बदला है: {reason} | {what} ಅನ್ನು Save a Plate ಸಂಪಾದಿಸಿದೆ: {reason} | ☐ |
| `notif.modHid` | Save a Plate hid {what}: {reason} | {what} को Save a Plate ने छिपा दिया है: {reason} | {what} ಅನ್ನು Save a Plate ಮರೆಮಾಡಿದೆ: {reason} | ☐ |
| `notif.modRestore` | Save a Plate restored {what}. {reason} | {what} को Save a Plate ने फिर से दिखा दिया है। {reason} | {what} ಅನ್ನು Save a Plate ಮರುಸ್ಥಾಪಿಸಿದೆ. {reason} | ☐ |
| `notif.modRestoreResume` | Save a Plate restored {what}. You can resume the listing from your dashboard. {reason} | {what} को Save a Plate ने फिर से दिखा दिया है। आप अपने डैशबोर्ड से लिस्टिंग फिर शुरू कर सकते हैं। {reason} | {what} ಅನ್ನು Save a Plate ಮರುಸ್ಥಾಪಿಸಿದೆ. ನೀವು ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ಮತ್ತೆ ಆರಂಭಿಸಬಹುದು. {reason} | ☐ |
| `notif.modWarn` | Warning from Save a Plate about {what}: {reason} | {what} के बारे में Save a Plate की चेतावनी: {reason} | {what} ಬಗ್ಗೆ Save a Plate ಯಿಂದ ಎಚ್ಚರಿಕೆ: {reason} | ☐ |
| `notif.newDonation` | {qty} × {title} free at {vendor}. Collect by {by}. | {vendor} पर {qty} × {title} मुफ़्त है। {by} तक ले लें। | {vendor} ನಲ್ಲಿ {qty} × {title} ಉಚಿತ. {by} ರೊಳಗೆ ತೆಗೆದುಕೊಳ್ಳಿ. | ☐ |
| `notif.newListingFollowed` | {vendor} just listed {title} (₹{price}). | {vendor} ने अभी {title} लिस्ट किया है (₹{price})। | {vendor} ಈಗಷ್ಟೇ {title} ಅನ್ನು ಲಿಸ್ಟ್ ಮಾಡಿದ್ದಾರೆ (₹{price}). | ☐ |
| `notif.newOrderPaid` | New order {ref}: {qty} × {title} (paid, test mode). | नया ऑर्डर {ref}: {qty} × {title} (भुगतान हो गया, टेस्ट मोड)। | ಹೊಸ ಆರ್ಡರ್ {ref}: {qty} × {title} (ಪಾವತಿಯಾಗಿದೆ, ಟೆಸ್ಟ್ ಮೋಡ್). | ☐ |
| `notif.newOrderPayAtPickup` | New order {ref}: {qty} × {title} (pay at pickup). | नया ऑर्डर {ref}: {qty} × {title} (पिकअप पर भुगतान)। | ಹೊಸ ಆರ್ಡರ್ {ref}: {qty} × {title} (ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ). | ☐ |
| `notif.newRating` | New {rating}★ rating for {ref}. | {ref} के लिए नई {rating}★ रेटिंग। | {ref} ಗೆ ಹೊಸ {rating}★ ರೇಟಿಂಗ್. | ☐ |
| `notif.newReport` | New report ({reason}) awaiting review. | नई रिपोर्ट ({reason}) जाँच के इंतज़ार में है। | ಹೊಸ ವರದಿ ({reason}) ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ. | ☐ |
| `notif.noShow` | {ref} was marked a no-show because it wasn't collected. Three no-shows in 30 days pause new reservations for 7 days. | {ref} नहीं लिया गया, इसलिए इसे नहीं आए के रूप में दर्ज किया गया। 30 दिन में तीन बार न आने पर 7 दिन तक नए आरक्षण रुक जाते हैं। | {ref} ತೆಗೆದುಕೊಳ್ಳದ ಕಾರಣ ಅದನ್ನು ಬರದಿರುವುದು ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ. 30 ದಿನಗಳಲ್ಲಿ ಮೂರು ಬಾರಿ ಬರದಿದ್ದರೆ 7 ದಿನಗಳವರೆಗೆ ಹೊಸ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳು ನಿಲ್ಲುತ್ತವೆ. | ☐ |
| `notif.noShowVendor` | {ref} was not collected (no-show). | {ref} नहीं लिया गया (ग्राहक नहीं आए)। | {ref} ತೆಗೆದುಕೊಳ್ಳಲಾಗಿಲ್ಲ (ಗ್ರಾಹಕರು ಬರಲಿಲ್ಲ). | ☐ |
| `notif.orderCancelledByVendor` | {ref} was cancelled by the vendor ({reason}). | {ref} विक्रेता ने रद्द कर दिया ({reason})। | {ref} ಅನ್ನು ಮಾರಾಟಗಾರರು ರದ್ದು ಮಾಡಿದ್ದಾರೆ ({reason}). | ☐ |
| `notif.orderCancelledByVendorRefund` | {ref} was cancelled by the vendor ({reason}). A full test-mode refund was issued. | {ref} विक्रेता ने रद्द कर दिया ({reason})। पूरा टेस्ट-मोड रिफ़ंड जारी किया गया। | {ref} ಅನ್ನು ಮಾರಾಟಗಾರರು ರದ್ದು ಮಾಡಿದ್ದಾರೆ ({reason}). ಪೂರ್ಣ ಟೆಸ್ಟ್-ಮೋಡ್ ರಿಫಂಡ್ ನೀಡಲಾಗಿದೆ. | ☐ |
| `notif.orderConfirmed` | Order {ref} confirmed: {qty} × {title}. Collect between {start} and {end}. | ऑर्डर {ref} पक्का हो गया: {qty} × {title}। {start} और {end} के बीच ले लें। | ಆರ್ಡರ್ {ref} ಖಚಿತವಾಗಿದೆ: {qty} × {title}. {start} ಮತ್ತು {end} ನಡುವೆ ತೆಗೆದುಕೊಳ್ಳಿ. | ☐ |
| `notif.orderConfirmedPayAtPickup` | Order {ref} confirmed: {qty} × {title}. Pay at pickup. | ऑर्डर {ref} पक्का हो गया: {qty} × {title}। पिकअप पर भुगतान करें। | ಆರ್ಡರ್ {ref} ಖಚಿತವಾಗಿದೆ: {qty} × {title}. ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿಸಿ. | ☐ |
| `notif.orderReady` | {ref} is ready for pickup. | {ref} पिकअप के लिए तैयार है। | {ref} ಪಿಕಪ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ. | ☐ |
| `notif.pickedUp` | {ref} picked up. Thanks for saving a plate! You can rate your order for 48 hours. | {ref} ले लिया गया। एक प्लेट बचाने के लिए धन्यवाद! आप 48 घंटे तक अपने ऑर्डर को रेटिंग दे सकते हैं। | {ref} ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ. ಒಂದು ಪ್ಲೇಟ್ ಉಳಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು! ನೀವು 48 ಗಂಟೆಗಳವರೆಗೆ ನಿಮ್ಮ ಆರ್ಡರ್‌ಗೆ ರೇಟಿಂಗ್ ನೀಡಬಹುದು. | ☐ |
| `notif.pickupReminder` | {min} minutes left to collect {ref} ({title}). | {ref} ({title}) लेने के लिए {min} मिनट बचे हैं। | {ref} ({title}) ತೆಗೆದುಕೊಳ್ಳಲು {min} ನಿಮಿಷಗಳು ಉಳಿದಿವೆ. | ☐ |
| `notif.priceDrop` | Price drop: {title} at {vendor} is now ₹{price} (was ₹{was}, {pct}% off). | कीमत घटी: {vendor} पर {title} अब ₹{price} का है (पहले ₹{was}, {pct}% छूट)। | ಬೆಲೆ ಇಳಿಕೆ: {vendor} ನಲ್ಲಿ {title} ಈಗ ₹{price} (ಮೊದಲು ₹{was}, {pct}% ರಿಯಾಯಿತಿ). | ☐ |
| `notif.priorityOffer` | Priority offer: {qty} × {title} at {vendor}, free for charities for the next {minutes} min. Claim it in your feed. | प्राथमिकता ऑफ़र: {vendor} पर {qty} × {title}, अगले {minutes} मिनट संस्थाओं के लिए मुफ़्त। अपनी फ़ीड में इसे लें। | ಆದ್ಯತಾ ಆಫರ್: {vendor} ನಲ್ಲಿ {qty} × {title}, ಮುಂದಿನ {minutes} ನಿಮಿಷ ದಾನ ಸಂಸ್ಥೆಗಳಿಗೆ ಉಚಿತ. ನಿಮ್ಮ ಫೀಡ್‌ನಲ್ಲಿ ಕ್ಲೈಮ್ ಮಾಡಿ. | ☐ |
| `notif.referralCapReached` | {name} collected their first order, but you've reached the limit of {max} rewarded referrals this month. | {name} ने अपना पहला ऑर्डर ले लिया, लेकिन इस महीने आप इनाम वाले {max} रेफ़रल की सीमा तक पहुँच चुके हैं। | {name} ತಮ್ಮ ಮೊದಲ ಆರ್ಡರ್ ತೆಗೆದುಕೊಂಡರು, ಆದರೆ ಈ ತಿಂಗಳು ನೀವು ಬಹುಮಾನ ಸಿಗುವ {max} ರೆಫರಲ್‌ಗಳ ಮಿತಿ ತಲುಪಿದ್ದೀರಿ. | ☐ |
| `notif.refundIssued` | Refund of ₹{amount} issued for {ref}. | {ref} के लिए ₹{amount} का रिफ़ंड जारी किया गया। | {ref} ಗಾಗಿ ₹{amount} ರಿಫಂಡ್ ನೀಡಲಾಗಿದೆ. | ☐ |
| `notif.reportActioned` | We reviewed your report and took action. Thank you. | हमने आपकी रिपोर्ट देखी और कार्रवाई की। धन्यवाद। | ನಾವು ನಿಮ್ಮ ವರದಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಕ್ರಮ ತೆಗೆದುಕೊಂಡಿದ್ದೇವೆ. ಧನ್ಯವಾದಗಳು. | ☐ |
| `notif.reportDismissed` | We reviewed your report and didn't find a violation. Thanks for flagging it. | हमने आपकी रिपोर्ट देखी और कोई उल्लंघन नहीं पाया। बताने के लिए धन्यवाद। | ನಾವು ನಿಮ್ಮ ವರದಿಯನ್ನು ಪರಿಶೀಲಿಸಿದೆವು, ಯಾವುದೇ ಉಲ್ಲಂಘನೆ ಕಂಡುಬಂದಿಲ್ಲ. ತಿಳಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. | ☐ |
| `notif.reportWarning` | Warning from Save a Plate: a customer reported an issue ({reason}). | Save a Plate की ओर से चेतावनी: एक ग्राहक ने समस्या बताई है ({reason})। | Save a Plate ಯಿಂದ ಎಚ್ಚರಿಕೆ: ಒಬ್ಬ ಗ್ರಾಹಕರು ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿದ್ದಾರೆ ({reason}). | ☐ |
| `notif.reportWarningNote` | Warning from Save a Plate: a customer reported an issue ({reason}). {note} | Save a Plate की ओर से चेतावनी: एक ग्राहक ने समस्या बताई है ({reason})। {note} | Save a Plate ಯಿಂದ ಎಚ್ಚರಿಕೆ: ಒಬ್ಬ ಗ್ರಾಹಕರು ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿದ್ದಾರೆ ({reason}). {note} | ☐ |
| `notif.restaurantRequestApproved` | {name} was approved and is now on your restaurants page. | {name} मंज़ूर हो गया और अब आपके रेस्तरां पेज पर है। | {name} ಗೆ ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ ಮತ್ತು ಈಗ ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ ಪುಟದಲ್ಲಿದೆ. | ☐ |
| `notif.restaurantRequestInfo` | More details needed for {name} ({ref}): open the request to reply. | {name} ({ref}) के लिए और जानकारी चाहिए: जवाब देने के लिए अनुरोध खोलें। | {name} ({ref}) ಗೆ ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು: ಉತ್ತರಿಸಲು ವಿನಂತಿಯನ್ನು ತೆರೆಯಿರಿ. | ☐ |
| `notif.restaurantRequestMessage` | New message on {ref} ({name}). | {ref} ({name}) पर नया संदेश। | {ref} ({name}) ಮೇಲೆ ಹೊಸ ಸಂದೇಶ. | ☐ |
| `notif.restaurantRequestNew` | New restaurant request {ref}: {name} (from {owner}). | नया रेस्तरां अनुरोध {ref}: {name} ({owner} की ओर से)। | ಹೊಸ ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿ {ref}: {name} ({owner} ಅವರಿಂದ). | ☐ |
| `notif.restaurantRequestRejected` | {name} was not approved: {reason} | {name} मंज़ूर नहीं हुआ: {reason} | {name} ಗೆ ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿಲ್ಲ: {reason} | ☐ |
| `notif.restaurantRequestUpdated` | {ref} ({name}) was updated by {owner} and needs another look. | {ref} ({name}) को {owner} ने अपडेट किया है और उसे फिर से देखना है। | {ref} ({name}) ಅನ್ನು {owner} ನವೀಕರಿಸಿದ್ದಾರೆ, ಮತ್ತೊಮ್ಮೆ ನೋಡಬೇಕು. | ☐ |
| `notif.seedPriorityOffer` | Priority offer: {qty} × {title}, free for charities for the next {minutes} min. Claim it in your feed. | प्राथमिकता ऑफ़र: {qty} × {title}, अगले {minutes} मिनट संस्थाओं के लिए मुफ़्त। अपनी फ़ीड में इसे लें। | ಆದ್ಯತಾ ಆಫರ್: {qty} × {title}, ಮುಂದಿನ {minutes} ನಿಮಿಷ ದಾನ ಸಂಸ್ಥೆಗಳಿಗೆ ಉಚಿತ. ನಿಮ್ಮ ಫೀಡ್‌ನಲ್ಲಿ ಕ್ಲೈಮ್ ಮಾಡಿ. | ☐ |
| `notif.seedReadyAt` | {ref} is ready for pickup at {place}. | {ref} {place} पर पिकअप के लिए तैयार है। | {ref} {place} ನಲ್ಲಿ ಪಿಕಪ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ. | ☐ |
| `notif.servedFrom` | {org} served {servings} servings from {ref} at {centre}. | {org} ने {ref} से {centre} में {servings} हिस्से परोसे। | {org} {ref} ನಿಂದ {centre} ನಲ್ಲಿ {servings} ಭಾಗಗಳನ್ನು ಬಡಿಸಿದೆ. | ☐ |
| `notif.servedFromPeople` | {org} served {servings} servings from {ref} to {people} people at {centre}. | {org} ने {ref} से {centre} में {people} लोगों को {servings} हिस्से परोसे। | {org} {ref} ನಿಂದ {centre} ನಲ್ಲಿ {people} ಜನರಿಗೆ {servings} ಭಾಗಗಳನ್ನು ಬಡಿಸಿದೆ. | ☐ |
| `notif.suspendedModeration` | Suspended by an administrator until {date}: {reason} | एडमिन ने {date} तक निलंबित किया: {reason} | ನಿರ್ವಾಹಕರು {date} ವರೆಗೆ ಅಮಾನತು ಮಾಡಿದ್ದಾರೆ: {reason} | ☐ |
| `notif.suspendedNoShows` | Reservations paused until {date} after {count} no-shows in {days} days. | {days} दिन में {count} बार न आने के कारण {date} तक आरक्षण रुके हुए हैं। | {days} ದಿನಗಳಲ್ಲಿ {count} ಬಾರಿ ಬರದ ಕಾರಣ {date} ವರೆಗೆ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ. | ☐ |
| `notif.suspendedReport` | Suspended by an administrator after a report. | एक रिपोर्ट के बाद एडमिन ने खाता निलंबित कर दिया। | ವರದಿಯ ನಂತರ ನಿರ್ವಾಹಕರು ಖಾತೆಯನ್ನು ಅಮಾನತು ಮಾಡಿದ್ದಾರೆ. | ☐ |
| `notif.suspendedReportNote` | Suspended by an administrator after a report. {note} | एक रिपोर्ट के बाद एडमिन ने खाता निलंबित कर दिया। {note} | ವರದಿಯ ನಂತರ ನಿರ್ವಾಹಕರು ಖಾತೆಯನ್ನು ಅಮಾನತು ಮಾಡಿದ್ದಾರೆ. {note} | ☐ |
| `notif.volunteerSending` | {org} is sending {name} for {ref} at {time}. | {org} {ref} के लिए {time} पर {name} को भेज रहा है। | {org} {ref} ಗಾಗಿ {time} ಕ್ಕೆ {name} ಅವರನ್ನು ಕಳುಹಿಸುತ್ತಿದೆ. | ☐ |
| `notif.what.listing` | your listing "{title}" | आपकी लिस्टिंग "{title}" | ನಿಮ್ಮ ಲಿಸ್ಟಿಂಗ್ "{title}" | ☐ |
| `notif.what.review` | your review | आपकी समीक्षा | ನಿಮ್ಮ ವಿಮರ್ಶೆ | ☐ |
| `notif.what.vendor` | your business | आपका व्यवसाय | ನಿಮ್ಮ ವ್ಯಾಪಾರ | ☐ |

## onb

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `onb.acceptPap` | Accept pay-at-pickup orders | पिकअप पर भुगतान वाले ऑर्डर स्वीकार करें | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ ಆರ್ಡರ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಿ | ☐ |
| `onb.appStatus` | Application status: | आवेदन की स्थिति: | ಅರ್ಜಿ ಸ್ಥಿತಿ: | ☐ |
| `onb.attached` | {n} attached. | {n} जुड़ी हैं। | {n} ಲಗತ್ತಿಸಲಾಗಿದೆ. | ☐ |
| `onb.docsNgo` | Registration documents (12A/80G, trust deed) * | पंजीकरण दस्तावेज़ (12A/80G, ट्रस्ट डीड) * | ನೋಂದಣಿ ದಾಖಲೆಗಳು (12A/80G, ಟ್ರಸ್ಟ್ ಡೀಡ್) * | ☐ |
| `onb.docsNote` | Files are stored privately in the demo (data/uploads) and shown to the admin reviewer. | डेमो में फ़ाइलें निजी तौर पर (data/uploads) रखी जाती हैं और एडमिन समीक्षक को दिखाई जाती हैं। | ಡೆಮೊದಲ್ಲಿ ಫೈಲ್‌ಗಳನ್ನು ಖಾಸಗಿಯಾಗಿ (data/uploads) ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ನಿರ್ವಾಹಕ ಪರಿಶೀಲಕರಿಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `onb.docsVendor` | Supporting documents (FSSAI certificate, ID) | सहायक दस्तावेज़ (FSSAI प्रमाणपत्र, पहचान पत्र) | ಬೆಂಬಲ ದಾಖಲೆಗಳು (FSSAI ಪ್ರಮಾಣಪತ್ರ, ಗುರುತಿನ ಚೀಟಿ) | ☐ |
| `onb.eightyGHelp` | An administrator checks this. Receipts mention 80G only while it is valid. | एडमिन इसकी जाँच करता है। रसीदों में 80G तभी लिखा जाता है जब तक यह मान्य हो। | ನಿರ್ವಾಹಕರು ಇದನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ಮಾನ್ಯವಾಗಿರುವವರೆಗೆ ಮಾತ್ರ ರಸೀದಿಗಳಲ್ಲಿ 80G ಉಲ್ಲೇಖಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `onb.eightyGUntil` | 80G valid until | 80G इस तारीख़ तक मान्य | 80G ಮಾನ್ಯತೆ ಇದುವರೆಗೆ | ☐ |
| `onb.f.businessName` | Business name * | व्यवसाय का नाम * | ವ್ಯವಹಾರದ ಹೆಸರು * | ☐ |
| `onb.f.capacityMeals` | Collection capacity (meals per day) * | लेने की क्षमता (रोज़ के भोजन) * | ಸಂಗ್ರಹ ಸಾಮರ್ಥ್ಯ (ದಿನಕ್ಕೆ ಊಟಗಳು) * | ☐ |
| `onb.f.collectionAddress` | Collection address * | खाना लेने का पता * | ಆಹಾರ ಸಂಗ್ರಹ ವಿಳಾಸ * | ☐ |
| `onb.f.contactName` | Contact name * | संपर्क व्यक्ति का नाम * | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿಯ ಹೆಸರು * | ☐ |
| `onb.f.contactPerson` | Contact person * | संपर्क व्यक्ति * | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ * | ☐ |
| `onb.f.eightyGNumber` | 80G registration number (if you have one) | 80G पंजीकरण संख्या (अगर आपके पास है) | 80G ನೋಂದಣಿ ಸಂಖ್ಯೆ (ಇದ್ದರೆ) | ☐ |
| `onb.f.email` | Email | ईमेल | ಇಮೇಲ್ | ☐ |
| `onb.f.fssaiInfo` | FSSAI registration (if applicable) | FSSAI पंजीकरण (अगर लागू हो) | FSSAI ನೋಂದಣಿ (ಅನ್ವಯಿಸಿದರೆ) | ☐ |
| `onb.f.fssaiNumber` | FSSAI licence / registration number * | FSSAI लाइसेंस / पंजीकरण संख्या * | FSSAI ಪರವಾನಗಿ / ನೋಂದಣಿ ಸಂಖ್ಯೆ * | ☐ |
| `onb.f.handling` | Food handling, storage and transport * | खाने को संभालना, रखना और ले जाना * | ಆಹಾರ ನಿರ್ವಹಣೆ, ಸಂಗ್ರಹಣೆ ಮತ್ತು ಸಾಗಾಟ * | ☐ |
| `onb.f.operatingHours` | Operating hours * | खुलने का समय * | ಕಾರ್ಯನಿರ್ವಹಣೆ ಸಮಯ * | ☐ |
| `onb.f.orgName` | Organisation name * | संस्था का नाम * | ಸಂಸ್ಥೆಯ ಹೆಸರು * | ☐ |
| `onb.f.outletAddress` | Outlet address * | आउटलेट का पता * | ಔಟ್‌ಲೆಟ್ ವಿಳಾಸ * | ☐ |
| `onb.f.payoutUpi` | Payout UPI ID * | भुगतान पाने की UPI ID * | ಪಾವತಿ ಪಡೆಯುವ UPI ID * | ☐ |
| `onb.f.phone` | Phone * | फ़ोन * | ಫೋನ್ * | ☐ |
| `onb.f.registrationNumber` | Charity registration number (shown on donation receipts) | चैरिटी पंजीकरण संख्या (दान रसीदों पर दिखेगी) | ದತ್ತಿ ನೋಂದಣಿ ಸಂಖ್ಯೆ (ದೇಣಿಗೆ ರಸೀದಿಗಳಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ) | ☐ |
| `onb.f.serviceAreaKm` | Service area (km) | सेवा क्षेत्र (किमी) | ಸೇವಾ ವ್ಯಾಪ್ತಿ (ಕಿಮೀ) | ☐ |
| `onb.lat` | Pin latitude | पिन का अक्षांश | ಪಿನ್ ಅಕ್ಷಾಂಶ | ☐ |
| `onb.lng` | Pin longitude | पिन का देशांतर | ಪಿನ್ ರೇಖಾಂಶ | ☐ |
| `onb.locked` | Approved. Contact the platform team to change verified details. | स्वीकृत। सत्यापित जानकारी बदलने के लिए प्लैटफ़ॉर्म टीम से संपर्क करें। | ಅನುಮೋದಿಸಲಾಗಿದೆ. ಪರಿಶೀಲಿತ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಲು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ. | ☐ |
| `onb.logo` | Logo (JPG, PNG or WebP, under 3 MB) | लोगो (JPG, PNG या WebP, 3 MB से कम) | ಲೋಗೋ (JPG, PNG ಅಥವಾ WebP, 3 MB ಗಿಂತ ಕಡಿಮೆ) | ☐ |
| `onb.logoOptional` | Part of a complete profile; optional to submit. | पूरी प्रोफ़ाइल का हिस्सा; भेजने के लिए ज़रूरी नहीं। | ಪೂರ್ಣ ಪ್ರೊಫೈಲ್‌ನ ಭಾಗ; ಸಲ್ಲಿಸಲು ಐಚ್ಛಿಕ. | ☐ |
| `onb.logoUploaded` | Logo uploaded. | लोगो अपलोड हो गया। | ಲೋಗೋ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ. | ☐ |
| `onb.mapPin` | Map pin — neighbourhood | नक्शे का पिन — इलाक़ा | ನಕ್ಷೆ ಪಿನ್ — ಪ್ರದೇಶ | ☐ |
| `onb.ngoNote` | Only approved NGOs can claim donation batches. A demo approval is not a real regulatory approval. | सिर्फ़ स्वीकृत NGO ही दान बैच ले सकते हैं। डेमो स्वीकृति असली सरकारी मंज़ूरी नहीं है। | ಅನುಮೋದಿತ NGO ಗಳು ಮಾತ್ರ ದೇಣಿಗೆ ಬ್ಯಾಚ್‌ಗಳನ್ನು ಕ್ಲೈಮ್ ಮಾಡಬಹುದು. ಡೆಮೊ ಅನುಮೋದನೆ ನಿಜವಾದ ಸರ್ಕಾರಿ ಅನುಮೋದನೆ ಅಲ್ಲ. | ☐ |
| `onb.ngoTitle` | NGO VERIFICATION | NGO सत्यापन | NGO ಪರಿಶೀಲನೆ | ☐ |
| `onb.outletProfile` | OUTLET PROFILE | आउटलेट प्रोफ़ाइल | ಔಟ್‌ಲೆಟ್ ಪ್ರೊಫೈಲ್ | ☐ |
| `onb.ownerOnly` | Only the owner can edit the business profile ({business}). | सिर्फ़ मालिक ही व्यवसाय की प्रोफ़ाइल बदल सकते हैं ({business})। | ಮಾಲೀಕರು ಮಾತ್ರ ವ್ಯವಹಾರ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಬಹುದು ({business}). | ☐ |
| `onb.reason` | Reason: {reason} | कारण: {reason} | ಕಾರಣ: {reason} | ☐ |
| `onb.reviewNote` | An administrator reviews every application. Demo approvals are not real FSSAI or regulatory approvals. | हर आवेदन की जाँच एक एडमिन करता है। डेमो स्वीकृति असली FSSAI या सरकारी मंज़ूरी नहीं है। | ಪ್ರತಿ ಅರ್ಜಿಯನ್ನು ನಿರ್ವಾಹಕರು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ಡೆಮೊ ಅನುಮೋದನೆಗಳು ನಿಜವಾದ FSSAI ಅಥವಾ ಸರ್ಕಾರಿ ಅನುಮೋದನೆಗಳಲ್ಲ. | ☐ |
| `onb.status` | Status: | स्थिति: | ಸ್ಥಿತಿ: | ☐ |
| `onb.submit` | Submit for review | समीक्षा के लिए भेजें | ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಿ | ☐ |
| `onb.submitted` | Submitted. Status: Pending until an administrator reviews it. | भेज दिया गया। स्थिति: एडमिन की जाँच तक लंबित। | ಸಲ್ಲಿಸಲಾಗಿದೆ. ಸ್ಥಿತಿ: ನಿರ್ವಾಹಕರು ಪರಿಶೀಲಿಸುವವರೆಗೆ ಬಾಕಿ. | ☐ |
| `onb.submitting` | Submitting… | भेजा जा रहा है… | ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `onb.uploadFailed` | Upload failed | अपलोड नहीं हो सका | ಅಪ್‌ಲೋಡ್ ವಿಫಲವಾಯಿತು | ☐ |
| `onb.vendorTitle` | VENDOR ONBOARDING | विक्रेता ऑनबोर्डिंग | ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ | ☐ |

## order

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `order.collected` | Collected {when}. Code is now invalid. | {when} को लिया गया। कोड अब मान्य नहीं है। | {when} ರಂದು ಸಂಗ್ರಹಿಸಲಾಗಿದೆ. ಕೋಡ್ ಈಗ ಅಮಾನ್ಯ. | ☐ |
| `order.directions` | Get directions | रास्ता देखें | ದಾರಿ ನೋಡಿ | ☐ |
| `order.directionsNote` | Directions start from where you are (Google Maps asks your phone for its location). | दिशा-निर्देश आप जहाँ हैं वहीं से शुरू होते हैं (Google Maps आपके फ़ोन से लोकेशन माँगता है)। | ದಿಕ್ಕುಗಳು ನೀವು ಇರುವ ಸ್ಥಳದಿಂದ ಆರಂಭವಾಗುತ್ತವೆ (Google Maps ನಿಮ್ಮ ಫೋನ್‌ನಿಂದ ಸ್ಥಳ ಕೇಳುತ್ತದೆ). | ☐ |
| `order.fallbackAria` | Fallback code {code} | वैकल्पिक कोड {code} | ಪರ್ಯಾಯ ಕೋಡ್ {code} | ☐ |
| `order.history` | Order history | ऑर्डर का इतिहास | ಆರ್ಡರ್ ಇತಿಹಾಸ | ☐ |
| `order.isStatus` | This order is {status}. | यह ऑर्डर {status} है। | ಈ ಆರ್ಡರ್ {status} ಆಗಿದೆ. | ☐ |
| `order.methodOnline` | online, test mode | ऑनलाइन, टेस्ट मोड | ಆನ್‌ಲೈನ್, ಪರೀಕ್ಷಾ ಮೋಡ್ | ☐ |
| `order.methodPickup` | pay at pickup | पिकअप पर भुगतान | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ | ☐ |
| `order.more` | More | और | ಇನ್ನಷ್ಟು | ☐ |
| `order.moreAria` | More order options | ऑर्डर के और विकल्प | ಆರ್ಡರ್‌ನ ಇನ್ನಷ್ಟು ಆಯ್ಕೆಗಳು | ☐ |
| `order.noHistory` | No history recorded. | कोई इतिहास दर्ज नहीं। | ಯಾವುದೇ ಇತಿಹಾಸ ದಾಖಲಾಗಿಲ್ಲ. | ☐ |
| `order.noShow` | Marked a no-show: not collected within 15 minutes of pickup end. | 'नहीं आए' दर्ज: पिकअप खत्म होने के 15 मिनट के भीतर नहीं लिया गया। | ಬರಲಿಲ್ಲ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ: ಪಿಕಪ್ ಮುಗಿದ 15 ನಿಮಿಷಗಳ ಒಳಗೆ ತೆಗೆದುಕೊಳ್ಳಲಿಲ್ಲ. | ☐ |
| `order.once` | Works once, only at {vendor}, only during the pickup window. | सिर्फ़ एक बार चलता है, सिर्फ़ {vendor} पर, और सिर्फ़ पिकअप के समय में। | ಒಮ್ಮೆ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ, {vendor} ನಲ್ಲಿ ಮಾತ್ರ, ಪಿಕಪ್ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ. | ☐ |
| `order.orTell` | Or tell the counter | या काउंटर पर बताएँ | ಅಥವಾ ಕೌಂಟರ್‌ನಲ್ಲಿ ಹೇಳಿ | ☐ |
| `order.paidWithCredit` | (₹{amount} paid with credit) | (₹{amount} क्रेडिट से चुकाए) | (₹{amount} ಕ್ರೆಡಿಟ್‌ನಿಂದ ಪಾವತಿ) | ☐ |
| `order.pass` | Pickup pass · {ref} | पिकअप पास · {ref} | ಪಿಕಪ್ ಪಾಸ್ · {ref} | ☐ |
| `order.payment` | Payment: {status} ({method}) | भुगतान: {status} ({method}) | ಪಾವತಿ: {status} ({method}) | ☐ |
| `order.pickupOpen` | Pickup is open | पिकअप खुला है | ಪಿಕಪ್ ತೆರೆದಿದೆ | ☐ |
| `order.progress` | Order progress | ऑर्डर की प्रगति | ಆರ್ಡರ್ ಪ್ರಗತಿ | ☐ |
| `order.qrAlt` | Pickup QR code for {ref} | {ref} के लिए पिकअप QR कोड | {ref} ಗಾಗಿ ಪಿಕಪ್ QR ಕೋಡ್ | ☐ |
| `order.readyForYou` | READY FOR YOU | आपके लिए तैयार | ನಿಮಗಾಗಿ ಸಿದ್ಧ | ☐ |
| `order.reserved` | RESERVED | आरक्षित | ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ | ☐ |
| `order.surprise` | Your Surprise Bag: | आपका सरप्राइज़ बैग: | ನಿಮ್ಮ ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್: | ☐ |
| `order.surpriseVaried` | contents varied with what was left today. | सामान आज जो बचा था उसके हिसाब से अलग-अलग था। | ಇಂದು ಉಳಿದಿದ್ದಕ್ಕೆ ತಕ್ಕಂತೆ ವಿಷಯ ಬದಲಾಗಿತ್ತು. | ☐ |
| `order.untilClose` | until the window closes | समय खत्म होने तक | ಸಮಯ ಮುಗಿಯುವವರೆಗೆ | ☐ |
| `order.untilOpen` | until pickup opens | पिकअप खुलने तक | ಪಿಕಪ್ ತೆರೆಯುವವರೆಗೆ | ☐ |
| `order.window` | Pickup window {window} | पिकअप का समय {window} | ಪಿಕಪ್ ಸಮಯ {window} | ☐ |
| `order.windowClosed` | Window closed | समय खत्म | ಸಮಯ ಮುಗಿದಿದೆ | ☐ |
| `order.youRated` | You rated this order | आपने इस ऑर्डर को रेट किया | ನೀವು ಈ ಆರ್ಡರ್‌ಗೆ ರೇಟಿಂಗ್ ನೀಡಿದ್ದೀರಿ | ☐ |

## orders

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `orders.active` | Active ({n}/{max}) | चालू ({n}/{max}) | ಸಕ್ರಿಯ ({n}/{max}) | ☐ |
| `orders.noActive` | No active reservations. | कोई चालू आरक्षण नहीं। | ಯಾವುದೇ ಸಕ್ರಿಯ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಇಲ್ಲ. | ☐ |
| `orders.nothingYet` | Nothing yet. | अभी कुछ नहीं। | ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. | ☐ |
| `orders.past` | Past orders | पिछले ऑर्डर | ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `orders.placed` | Placed {when} · ₹{amount} · {pay} | {when} को दिया · ₹{amount} · {pay} | {when} ರಂದು ಇಟ್ಟಿದ್ದು · ₹{amount} · {pay} | ☐ |
| `orders.row` | {ref} · {vendor} · pickup {window} | {ref} · {vendor} · पिकअप {window} | {ref} · {vendor} · ಪಿಕಪ್ {window} | ☐ |
| `orders.title` | MY ORDERS | मेरे ऑर्डर | ನನ್ನ ಆರ್ಡರ್‌ಗಳು | ☐ |

## org

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `org.addOutlet` | Add outlet | आउटलेट जोड़ें | ಔಟ್‌ಲೆಟ್ ಸೇರಿಸಿ | ☐ |
| `org.allOutlets` | All outlets | सभी आउटलेट | ಎಲ್ಲಾ ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `org.analyticsByOutlet` | By outlet | आउटलेट के अनुसार | ಔಟ್‌ಲೆಟ್ ಪ್ರಕಾರ | ☐ |
| `org.cancelInvite` | Cancel invite | आमंत्रण रद्द करें | ಆಹ್ವಾನ ರದ್ದುಮಾಡಿ | ☐ |
| `org.contact` | Mobile number or email | मोबाइल नंबर या ईमेल | ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್ | ☐ |
| `org.expired` | Expired | समाप्त | ಅವಧಿ ಮುಗಿದಿದೆ | ☐ |
| `org.expires` | Expires {date} | {date} को समाप्त | {date} ರಂದು ಮುಗಿಯುತ್ತದೆ | ☐ |
| `org.flagOff` | Multiple outlets are switched off by the platform. | प्लैटफ़ॉर्म ने एक से अधिक आउटलेट बंद किए हैं। | ವೇದಿಕೆಯು ಹಲವು ಔಟ್‌ಲೆಟ್‌ಗಳನ್ನು ಆಫ್ ಮಾಡಿದೆ. | ☐ |
| `org.inviteHelp` | Send them the link. Staff work at one outlet and can only handle orders; managers run listings and orders. | उन्हें लिंक भेजें। स्टाफ़ एक आउटलेट पर काम करता है और केवल ऑर्डर संभालता है; मैनेजर लिस्टिंग और ऑर्डर चलाते हैं। | ಅವರಿಗೆ ಲಿಂಕ್ ಕಳುಹಿಸಿ. ಸಿಬ್ಬಂದಿ ಒಂದು ಔಟ್‌ಲೆಟ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡಿ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ನಿರ್ವಹಿಸುತ್ತಾರೆ; ಮ್ಯಾನೇಜರ್‌ಗಳು ಲಿಸ್ಟಿಂಗ್ ಮತ್ತು ಆರ್ಡರ್‌ಗಳನ್ನು ನಡೆಸುತ್ತಾರೆ. | ☐ |
| `org.inviteReady` | Invite link (valid 7 days): | आमंत्रण लिंक (7 दिन मान्य): | ಆಹ್ವಾನ ಲಿಂಕ್ (7 ದಿನ ಮಾನ್ಯ): | ☐ |
| `org.inviteTitle` | Invite someone | किसी को आमंत्रित करें | ಯಾರನ್ನಾದರೂ ಆಹ್ವಾನಿಸಿ | ☐ |
| `org.joinAccept` | Join {business} | {business} से जुड़ें | {business} ಗೆ ಸೇರಿ | ☐ |
| `org.joinAs` | You've been invited as {role}{outlet}. | आपको {role}{outlet} के रूप में आमंत्रित किया गया है। | ನಿಮ್ಮನ್ನು {role}{outlet} ಆಗಿ ಆಹ್ವಾನಿಸಲಾಗಿದೆ. | ☐ |
| `org.joinInvalid` | This invite link isn't valid. | यह आमंत्रण लिंक मान्य नहीं है। | ಈ ಆಹ್ವಾನ ಲಿಂಕ್ ಮಾನ್ಯವಲ್ಲ. | ☐ |
| `org.joinNeedVendor` | You're signed in as a different kind of account. Sign in with the vendor account for the invited number. | आप दूसरे प्रकार के खाते से साइन इन हैं। आमंत्रित नंबर वाले वेंडर खाते से साइन इन करें। | ನೀವು ಬೇರೆ ರೀತಿಯ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ. ಆಹ್ವಾನಿತ ಸಂಖ್ಯೆಯ ವೆಂಡರ್ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `org.joinSignIn` | Sign in to accept | स्वीकार करने के लिए साइन इन करें | ಸ್ವೀಕರಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `org.joinState.expired` | This invite has expired. Ask for a new one. | यह आमंत्रण समाप्त हो गया है। नया माँगें। | ಈ ಆಹ್ವಾನದ ಅವಧಿ ಮುಗಿದಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ. | ☐ |
| `org.joinState.revoked` | This invite was cancelled. | यह आमंत्रण रद्द कर दिया गया था। | ಈ ಆಹ್ವಾನವನ್ನು ರದ್ದುಮಾಡಲಾಗಿದೆ. | ☐ |
| `org.joinState.used` | This invite was already used. | यह आमंत्रण पहले ही इस्तेमाल हो चुका है। | ಈ ಆಹ್ವಾನವನ್ನು ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ. | ☐ |
| `org.joinTitle` | Join {business} | {business} से जुड़ें | {business} ಗೆ ಸೇರಿ | ☐ |
| `org.lat` | Latitude | अक्षांश | ಅಕ್ಷಾಂಶ | ☐ |
| `org.lng` | Longitude | देशांतर | ರೇಖಾಂಶ | ☐ |
| `org.members` | Team members | टीम के सदस्य | ತಂಡದ ಸದಸ್ಯರು | ☐ |
| `org.neighbourhood` | Neighbourhood | इलाका | ಬಡಾವಣೆ | ☐ |
| `org.noAccess` | You don't have access to this page. | आपको इस पेज की अनुमति नहीं है। | ಈ ಪುಟಕ್ಕೆ ನಿಮಗೆ ಪ್ರವೇಶವಿಲ್ಲ. | ☐ |
| `org.noPending` | No pending invites. | कोई लंबित आमंत्रण नहीं। | ಬಾಕಿ ಆಹ್ವಾನಗಳಿಲ್ಲ. | ☐ |
| `org.outlet` | Outlet | आउटलेट | ಔಟ್‌ಲೆಟ್ | ☐ |
| `org.outletAddress` | Address | पता | ವಿಳಾಸ | ☐ |
| `org.outletHours` | Opening hours | खुलने का समय | ತೆರೆಯುವ ಸಮಯ | ☐ |
| `org.outletName` | Outlet name | आउटलेट का नाम | ಔಟ್‌ಲೆಟ್ ಹೆಸರು | ☐ |
| `org.outlets` | Outlets | आउटलेट | ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `org.pending` | Pending invites | लंबित आमंत्रण | ಬಾಕಿ ಇರುವ ಆಹ್ವಾನಗಳು | ☐ |
| `org.remove` | Remove | हटाएँ | ತೆಗೆದುಹಾಕಿ | ☐ |
| `org.removeConfirm` | Remove {name}? They lose access immediately. | {name} को हटाएँ? उनकी पहुँच तुरंत बंद हो जाएगी। | {name} ಅವರನ್ನು ತೆಗೆದುಹಾಕಬೇಕೆ? ಅವರ ಪ್ರವೇಶ ತಕ್ಷಣ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ. | ☐ |
| `org.role` | Role | भूमिका | ಪಾತ್ರ | ☐ |
| `org.role.manager` | Manager | मैनेजर | ಮ್ಯಾನೇಜರ್ | ☐ |
| `org.role.owner` | Owner | मालिक | ಮಾಲೀಕ | ☐ |
| `org.role.staff` | Staff | स्टाफ़ | ಸಿಬ್ಬಂದಿ | ☐ |
| `org.saveSpot` | Save location | स्थान सहेजें | ಸ್ಥಳವನ್ನು ಉಳಿಸಿ | ☐ |
| `org.sendInvite` | Create invite link | आमंत्रण लिंक बनाएँ | ಆಹ್ವಾನ ಲಿಂಕ್ ರಚಿಸಿ | ☐ |
| `org.setSpot` | Set exact location | सटीक स्थान तय करें | ನಿಖರ ಸ್ಥಳ ಹೊಂದಿಸಿ | ☐ |
| `org.spotExact` | Exact spot set | सटीक स्थान तय है | ನಿಖರ ಸ್ಥಳ ಹೊಂದಿಸಲಾಗಿದೆ | ☐ |
| `org.spotNone` | Exact spot not set | सटीक स्थान तय नहीं है | ನಿಖರ ಸ್ಥಳ ಹೊಂದಿಸಿಲ್ಲ | ☐ |
| `org.staffNote` | You are signed in as staff at {outlet}. You can see and hand over this outlet's orders. | आप {outlet} में स्टाफ़ के रूप में साइन इन हैं। आप इस आउटलेट के ऑर्डर देख और सौंप सकते हैं। | ನೀವು {outlet} ನಲ್ಲಿ ಸಿಬ್ಬಂದಿಯಾಗಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ. ಈ ಔಟ್‌ಲೆಟ್‌ನ ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಬಹುದು ಮತ್ತು ಹಸ್ತಾಂತರಿಸಬಹುದು. | ☐ |
| `org.team` | Team and outlets | टीम और आउटलेट | ತಂಡ ಮತ್ತು ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `org.total` | All outlets | सभी आउटलेट | ಎಲ್ಲಾ ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `org.you` | You | आप | ನೀವು | ☐ |

## p1

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `p1.allowPap` | Allow pay at pickup | पिकअप पर भुगतान की अनुमति दें | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿಗೆ ಅನುಮತಿಸಿ | ☐ |
| `p1.allowPapHelp` | Customers can choose to pay when they collect. | ग्राहक खाना लेते समय भुगतान करना चुन सकते हैं। | ಗ್ರಾಹಕರು ಆಹಾರ ಪಡೆಯುವಾಗ ಪಾವತಿಸುವುದನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು. | ☐ |
| `p1.live` | Live! | चालू हो गया! | ಲೈವ್ ಆಯಿತು! | ☐ |
| `p1.maxUnits` | Max units per order (default {def}) | प्रति ऑर्डर अधिकतम यूनिट (डिफ़ॉल्ट {def}) | ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ ಗರಿಷ್ಠ ಯೂನಿಟ್‌ಗಳು (ಡೀಫಾಲ್ಟ್ {def}) | ☐ |
| `p1.pickupTime` | Pickup time | पिकअप का समय | ಪಿಕಪ್ ಸಮಯ | ☐ |
| `p1.pickupVolunteer` | Pickup & volunteer | पिकअप और स्वयंसेवक | ಪಿಕಪ್ ಮತ್ತು ಸ್ವಯಂಸೇವಕ | ☐ |
| `p1.posting` | Posting… | डाला जा रहा है… | ಹಾಕಲಾಗುತ್ತಿದೆ… | ☐ |
| `p1.rated_one` | Rated {avg} out of 5 from {n} rating | {n} रेटिंग से 5 में से {avg} रेटिंग | {n} ರೇಟಿಂಗ್‌ನಿಂದ 5 ರಲ್ಲಿ {avg} ರೇಟಿಂಗ್ | ☐ |
| `p1.rated_other` | Rated {avg} out of 5 from {n} ratings | {n} रेटिंग से 5 में से {avg} रेटिंग | {n} ರೇಟಿಂಗ್‌ಗಳಿಂದ 5 ರಲ್ಲಿ {avg} ರೇಟಿಂಗ್ | ☐ |
| `p1.ratingNone` | No ratings yet | अभी कोई रेटिंग नहीं | ಇನ್ನೂ ರೇಟಿಂಗ್ ಇಲ್ಲ | ☐ |
| `p1.repost` | Repost | दोबारा डालें | ಮತ್ತೆ ಹಾಕಿ | ☐ |
| `p1.repostAria` | Repost {title} with fresh pickup times | {title} को नए पिकअप समय के साथ दोबारा डालें | {title} ಅನ್ನು ಹೊಸ ಪಿಕಪ್ ಸಮಯಗಳೊಂದಿಗೆ ಮತ್ತೆ ಹಾಕಿ | ☐ |
| `p1.repostConfirm` | Repost "{title}" with fresh pickup times?  By continuing you confirm the food-safety declaration: this food was prepared and stored hygienically and is fit to eat within the stated time. | "{title}" को नए पिकअप समय के साथ दोबारा डालें?  आगे बढ़कर आप खाद्य-सुरक्षा घोषणा की पुष्टि करते हैं: यह खाना साफ़-सफ़ाई से बनाया और रखा गया है और बताए गए समय तक खाने लायक है। | "{title}" ಅನ್ನು ಹೊಸ ಪಿಕಪ್ ಸಮಯಗಳೊಂದಿಗೆ ಮತ್ತೆ ಹಾಕಬೇಕೇ?  ಮುಂದುವರಿಯುವ ಮೂಲಕ ನೀವು ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆಯನ್ನು ದೃಢೀಕರಿಸುತ್ತೀರಿ: ಈ ಆಹಾರವನ್ನು ಶುಚಿಯಾಗಿ ತಯಾರಿಸಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ ಮತ್ತು ತಿಳಿಸಿದ ಸಮಯದೊಳಗೆ ತಿನ್ನಲು ಯೋಗ್ಯವಾಗಿದೆ. | ☐ |
| `p1.saveSettings` | Save settings | सेटिंग्स सहेजें | ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ | ☐ |
| `p1.schedulePickup` | Schedule pickup | पिकअप तय करें | ಪಿಕಪ್ ನಿಗದಿಪಡಿಸಿ | ☐ |
| `p1.scheduled` | Pickup scheduled. Share the volunteer link below. | पिकअप तय हो गया। नीचे दिया स्वयंसेवक लिंक साझा करें। | ಪಿಕಪ್ ನಿಗದಿಯಾಗಿದೆ. ಕೆಳಗಿನ ಸ್ವಯಂಸೇವಕ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ. | ☐ |
| `p1.surprise.badge` | Surprise Bag | सरप्राइज़ बैग | ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್ | ☐ |
| `p1.surprise.note` | Surprise Bag · fixed price · contents revealed at pickup | सरप्राइज़ बैग · तय कीमत · सामान पिकअप पर पता चलेगा | ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್ · ನಿಗದಿತ ಬೆಲೆ · ಪಿಕಪ್‌ನಲ್ಲಿ ವಿಷಯ ತಿಳಿಯುತ್ತದೆ | ☐ |
| `p1.surprise.worth` | Worth ₹{amount} | ₹{amount} का | ₹{amount} ಮೌಲ್ಯದ | ☐ |
| `p1.updatePickup` | Update pickup | पिकअप अपडेट करें | ಪಿಕಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ | ☐ |
| `p1.verified` | Verified | सत्यापित | ಪರಿಶೀಲಿತ | ☐ |
| `p1.verifiedTip` | Approved by Save a Plate (demo approval, not a regulatory approval). | Save a Plate द्वारा स्वीकृत (डेमो स्वीकृति, कोई सरकारी मंज़ूरी नहीं)। | Save a Plate ಅನುಮೋದಿಸಿದೆ (ಡೆಮೊ ಅನುಮೋದನೆ, ಸರ್ಕಾರಿ ಅನುಮೋದನೆ ಅಲ್ಲ). | ☐ |
| `p1.volLink` | Volunteer link (no login, expires at the deadline) | स्वयंसेवक लिंक (लॉगिन नहीं चाहिए, समय सीमा पर खत्म हो जाएगा) | ಸ್ವಯಂಸೇವಕ ಲಿಂಕ್ (ಲಾಗಿನ್ ಬೇಡ, ಗಡುವಿಗೆ ಮುಕ್ತಾಯವಾಗುತ್ತದೆ) | ☐ |
| `p1.volName` | Volunteer name | स्वयंसेवक का नाम | ಸ್ವಯಂಸೇವಕರ ಹೆಸರು | ☐ |
| `p1.volPhone` | Volunteer phone | स्वयंसेवक का फ़ोन | ಸ್ವಯಂಸೇವಕರ ಫೋನ್ | ☐ |

## payouts

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `payouts.caption` | Daily settlements | रोज़ के निपटान | ದೈನಂದಿನ ಇತ್ಯರ್ಥಗಳು | ☐ |
| `payouts.cash` | Cash at pickup | पिकअप पर नकद | ಪಿಕಪ್‌ನಲ್ಲಿ ನಗದು | ☐ |
| `payouts.cashNote` | Cash collected at pickup goes straight to you and is not part of the platform settlement. | पिकअप पर मिला नकद सीधे आपका होता है और प्लैटफ़ॉर्म के निपटान का हिस्सा नहीं है। | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಡೆದ ನಗದು ನೇರವಾಗಿ ನಿಮ್ಮದಾಗುತ್ತದೆ ಮತ್ತು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಇತ್ಯರ್ಥದ ಭಾಗವಲ್ಲ. | ☐ |
| `payouts.date` | Date | तारीख़ | ದಿನಾಂಕ | ☐ |
| `payouts.emptyBody` | Online orders show up here the day they are collected. | ऑनलाइन ऑर्डर जिस दिन लिए जाते हैं उसी दिन यहाँ दिखते हैं। | ಆನ್‌ಲೈನ್ ಆರ್ಡರ್‌ಗಳು ಸಂಗ್ರಹಿಸಿದ ದಿನವೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `payouts.emptyTitle` | No settlements yet | अभी कोई निपटान नहीं | ಇನ್ನೂ ಇತ್ಯರ್ಥಗಳಿಲ್ಲ | ☐ |
| `payouts.fee` | Fee ({pct}%) | शुल्क ({pct}%) | ಶುಲ್ಕ ({pct}%) | ☐ |
| `payouts.gross` | Gross | कुल (ग्रॉस) | ಒಟ್ಟು (ಗ್ರಾಸ್) | ☐ |
| `payouts.intro` | Daily settlement of online (test-mode) payments for collected orders. Platform fee {pct}% of order value. Demo figures, no real money moves. | ली गई ऑर्डर के ऑनलाइन (टेस्ट-मोड) भुगतानों का रोज़ का हिसाब। प्लैटफ़ॉर्म शुल्क ऑर्डर मूल्य का {pct}%। डेमो आँकड़े, कोई असली पैसा नहीं चलता। | ಸಂಗ್ರಹಿಸಿದ ಆರ್ಡರ್‌ಗಳ ಆನ್‌ಲೈನ್ (ಪರೀಕ್ಷಾ-ಮೋಡ್) ಪಾವತಿಗಳ ದೈನಂದಿನ ಇತ್ಯರ್ಥ. ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಶುಲ್ಕ ಆರ್ಡರ್ ಮೌಲ್ಯದ {pct}%. ಡೆಮೊ ಅಂಕಿಅಂಶಗಳು, ನಿಜವಾದ ಹಣ ಚಲಿಸುವುದಿಲ್ಲ. | ☐ |
| `payouts.net` | Net | शुद्ध (नेट) | ನಿವ್ವಳ | ☐ |
| `payouts.orders` | Orders | ऑर्डर | ಆರ್ಡರ್‌ಗಳು | ☐ |
| `payouts.title` | PAYOUTS | भुगतान (पेआउट) | ಪಾವತಿಗಳು | ☐ |
| `payouts.whyOnboard` | Complete vendor onboarding first. | पहले विक्रेता ऑनबोर्डिंग पूरी करें। | ಮೊದಲು ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ. | ☐ |
| `payouts.whyOwner` | Payouts are visible to the owner only. | पेआउट सिर्फ़ मालिक को दिखते हैं। | ಪಾವತಿಗಳು ಮಾಲೀಕರಿಗೆ ಮಾತ್ರ ಕಾಣಿಸುತ್ತವೆ. | ☐ |

## prio

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `prio.badge` | Charity priority until {time} | {time} तक संस्थाओं को प्राथमिकता | {time} ವರೆಗೆ ಸಂಸ್ಥೆಗಳಿಗೆ ಆದ್ಯತೆ | ☐ |
| `prio.claim` | Claim all {n} · free | सभी {n} लें · मुफ़्त | ಎಲ್ಲಾ {n} ಪಡೆಯಿರಿ · ಉಚಿತ | ☐ |
| `prio.claimed` | Claimed. See your collection code below. | ले लिया। नीचे अपना संग्रह कोड देखें। | ಪಡೆಯಲಾಗಿದೆ. ಕೆಳಗೆ ನಿಮ್ಮ ಸಂಗ್ರಹ ಕೋಡ್ ನೋಡಿ. | ☐ |
| `prio.field` | Offer to charities first | पहले संस्थाओं को पेश करें | ಮೊದಲು ಸಂಸ್ಥೆಗಳಿಗೆ ನೀಡಿ | ☐ |
| `prio.help` | Customers can't see these yet. Claim one now and it is yours, free, and never goes public. | ग्राहक इन्हें अभी नहीं देख सकते। अभी लें तो यह मुफ़्त आपका है और कभी सार्वजनिक नहीं होगा। | ಗ್ರಾಹಕರಿಗೆ ಇವು ಇನ್ನೂ ಕಾಣುವುದಿಲ್ಲ. ಈಗ ಪಡೆದರೆ ಇದು ಉಚಿತವಾಗಿ ನಿಮ್ಮದು, ಎಂದಿಗೂ ಸಾರ್ವಜನಿಕವಾಗುವುದಿಲ್ಲ. | ☐ |
| `prio.help.vendor` | Nearby verified charities see it first and are notified. If one claims it, the food is donated, not sold. If nobody does, it opens to customers when the window ends. | आस-पास की सत्यापित संस्थाएँ इसे पहले देखती हैं और उन्हें सूचना मिलती है। कोई ले ले तो खाना दान होता है, बिकता नहीं। कोई न ले तो समय खत्म होने पर यह ग्राहकों के लिए खुल जाता है। | ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ಸಂಸ್ಥೆಗಳಿಗೆ ಮೊದಲು ಕಾಣುತ್ತದೆ ಮತ್ತು ಅವರಿಗೆ ಸೂಚನೆ ಹೋಗುತ್ತದೆ. ಯಾರಾದರೂ ಪಡೆದರೆ ಆಹಾರ ದಾನವಾಗುತ್ತದೆ, ಮಾರಾಟವಾಗುವುದಿಲ್ಲ. ಯಾರೂ ಪಡೆಯದಿದ್ದರೆ ಅವಧಿ ಮುಗಿದಾಗ ಗ್ರಾಹಕರಿಗೆ ತೆರೆಯುತ್ತದೆ. | ☐ |
| `prio.minutes` | {n} minutes | {n} मिनट | {n} ನಿಮಿಷ | ☐ |
| `prio.none` | No priority offers nearby right now. | अभी आस-पास कोई प्राथमिकता ऑफ़र नहीं। | ಈಗ ಹತ್ತಿರದಲ್ಲಿ ಆದ್ಯತೆಯ ಕೊಡುಗೆಗಳಿಲ್ಲ. | ☐ |
| `prio.none.option` | No, list for everyone | नहीं, सबके लिए लिस्ट करें | ಇಲ್ಲ, ಎಲ್ಲರಿಗೂ ಪಟ್ಟಿ ಮಾಡಿ | ☐ |
| `prio.title` | Priority offers (charities first) | प्राथमिकता वाले ऑफ़र (पहले संस्थाओं को) | ಆದ್ಯತೆಯ ಕೊಡುಗೆಗಳು (ಮೊದಲು ಸಂಸ್ಥೆಗಳಿಗೆ) | ☐ |
| `prio.until` | Open to charities until {time} | {time} तक संस्थाओं के लिए खुला | {time} ವರೆಗೆ ಸಂಸ್ಥೆಗಳಿಗೆ ಮುಕ್ತ | ☐ |

## rcpt

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `rcpt.apply` | Apply | लागू करें | ಅನ್ವಯಿಸಿ | ☐ |
| `rcpt.date` | Collected | लिया गया | ಪಡೆದ ದಿನ | ☐ |
| `rcpt.filter` | Filter receipts by date | तारीख़ से रसीदें छाँटें | ದಿನಾಂಕದ ಪ್ರಕಾರ ರಸೀದಿಗಳನ್ನು ಸೋಸಿ | ☐ |
| `rcpt.from` | From | से | ಇಂದ | ☐ |
| `rcpt.item` | Item | वस्तु | ವಸ್ತು | ☐ |
| `rcpt.none` | No receipts in this range | इस अवधि में कोई रसीद नहीं | ಈ ಅವಧಿಯಲ್ಲಿ ರಸೀದಿಗಳಿಲ್ಲ | ☐ |
| `rcpt.noneHelp` | A receipt is created for every donation once the charity has collected it. | संस्था के दान लेने के बाद हर दान की रसीद बनती है। | ಸಂಸ್ಥೆ ದಾನವನ್ನು ಪಡೆದ ನಂತರ ಪ್ರತಿ ದಾನಕ್ಕೂ ರಸೀದಿ ರಚಿತವಾಗುತ್ತದೆ. | ☐ |
| `rcpt.note` | Values are estimates (quantity × original menu price). A receipt is not a tax document unless it names a valid 80G registration, and even then the charity's own 80G receipt applies. | मूल्य अनुमान हैं (मात्रा × मूल मेनू कीमत)। रसीद कर दस्तावेज़ नहीं है जब तक उसमें वैध 80G पंजीकरण का नाम न हो, और तब भी संस्था की अपनी 80G रसीद मान्य होगी। | ಮೌಲ್ಯಗಳು ಅಂದಾಜುಗಳು (ಪ್ರಮಾಣ × ಮೂಲ ಮೆನು ಬೆಲೆ). ಮಾನ್ಯ 80G ನೋಂದಣಿಯನ್ನು ಉಲ್ಲೇಖಿಸದ ಹೊರತು ರಸೀದಿ ತೆರಿಗೆ ದಾಖಲೆಯಲ್ಲ, ಉಲ್ಲೇಖಿಸಿದರೂ ಸಂಸ್ಥೆಯ ಸ್ವಂತ 80G ರಸೀದಿ ಅನ್ವಯಿಸುತ್ತದೆ. | ☐ |
| `rcpt.number` | Receipt no. | रसीद संख्या | ರಸೀದಿ ಸಂಖ್ಯೆ | ☐ |
| `rcpt.title` | Donation receipts | दान रसीदें | ದಾನ ರಸೀದಿಗಳು | ☐ |
| `rcpt.to` | To | तक | ವರೆಗೆ | ☐ |
| `rcpt.value` | Estimated value | अनुमानित मूल्य | ಅಂದಾಜು ಮೌಲ್ಯ | ☐ |
| `rcpt.with` | Donor → Charity | दाता → संस्था | ದಾನಿ → ಸಂಸ್ಥೆ | ☐ |
| `rcpt.zip` | Download all ({n}) as zip | सभी ({n}) ज़िप में डाउनलोड करें | ಎಲ್ಲಾ ({n}) ಜಿಪ್‌ನಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ | ☐ |

## rdoc

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `rdoc.assessment` | Assessment | आकलन | ಮೌಲ್ಯಮಾಪನ | ☐ |
| `rdoc.attachments` | {n} attachment(s) | {n} संलग्नक | {n} ಲಗತ್ತು | ☐ |
| `rdoc.back` | Back to the application | आवेदन पर वापस | ಅರ್ಜಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `rdoc.boxApprove` | Approve | स्वीकार करें | ಅನುಮೋದಿಸಿ | ☐ |
| `rdoc.boxMore` | Ask for more details | और विवरण माँगें | ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿ | ☐ |
| `rdoc.boxReject` | Reject | अस्वीकार करें | ತಿರಸ್ಕರಿಸಿ | ☐ |
| `rdoc.confidential` | Confidential: for administrators | गोपनीय: केवल एडमिन के लिए | ಗೌಪ್ಯ: ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ | ☐ |
| `rdoc.counts` | {passed} checks passed · {warn} to confirm · {bad} problem(s) | {passed} जाँच सही · {warn} पुष्टि के लिए · {bad} समस्या | {passed} ಪರಿಶೀಲನೆ ಸರಿ · {warn} ದೃಢೀಕರಿಸಬೇಕು · {bad} ಸಮಸ್ಯೆ | ☐ |
| `rdoc.date` | Date | तारीख | ದಿನಾಂಕ | ☐ |
| `rdoc.decision` | Decision | निर्णय | ನಿರ್ಧಾರ | ☐ |
| `rdoc.docAttached` | Attached | संलग्न | ಲಗತ್ತಿಸಲಾಗಿದೆ | ☐ |
| `rdoc.docMissing` | Missing: ask again | नहीं मिला: दोबारा मँगाएँ | ಕಾಣೆ: ಮತ್ತೆ ಕೇಳಿ | ☐ |
| `rdoc.docN` | Document {n} | दस्तावेज़ {n} | ದಾಖಲೆ {n} | ☐ |
| `rdoc.docState` | Availability | उपलब्धता | ಲಭ್ಯತೆ | ☐ |
| `rdoc.docType` | File type | फ़ाइल प्रकार | ಫೈಲ್ ಪ್ರಕಾರ | ☐ |
| `rdoc.document` | Document | दस्तावेज़ | ದಾಖಲೆ | ☐ |
| `rdoc.finding` | Finding | विवरण | ವಿವರ | ☐ |
| `rdoc.footer` | Prepared by Save a Plate from what the applicant sent. The automatic checks do not replace checking the original documents. | यह रिपोर्ट Save a Plate ने आवेदक की दी जानकारी से बनाई है। स्वचालित जाँच मूल दस्तावेज़ों की जाँच का विकल्प नहीं है। | ಅರ್ಜಿದಾರರು ಕಳುಹಿಸಿದ ಮಾಹಿತಿಯಿಂದ Save a Plate ಈ ವರದಿ ತಯಾರಿಸಿದೆ. ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆ ಮೂಲ ದಾಖಲೆಗಳ ಪರಿಶೀಲನೆಗೆ ಪರ್ಯಾಯವಲ್ಲ. | ☐ |
| `rdoc.history` | Record of this application | इस आवेदन का रिकॉर्ड | ಈ ಅರ್ಜಿಯ ದಾಖಲೆ | ☐ |
| `rdoc.image` | Image | चित्र | ಚಿತ್ರ | ☐ |
| `rdoc.noHistory` | Nothing recorded yet. | अभी कुछ दर्ज नहीं। | ಇನ್ನೂ ಏನೂ ದಾಖಲಾಗಿಲ್ಲ. | ☐ |
| `rdoc.notDeclared` | No signed declaration on record. | कोई घोषणा दर्ज नहीं है। | ಯಾವುದೇ ಘೋಷಣೆ ದಾಖಲಾಗಿಲ್ಲ. | ☐ |
| `rdoc.notGiven` | Not given | नहीं दिया | ನೀಡಿಲ್ಲ | ☐ |
| `rdoc.note` | Note | टिप्पणी | ಟಿಪ್ಪಣಿ | ☐ |
| `rdoc.pdf` | Save as PDF | PDF के रूप में सहेजें | PDF ಆಗಿ ಉಳಿಸಿ | ☐ |
| `rdoc.platform` | Surplus food rescue, Bengaluru | बचे भोजन का बचाव, बेंगलुरु | ಉಳಿದ ಆಹಾರ ರಕ್ಷಣೆ, ಬೆಂಗಳೂರು | ☐ |
| `rdoc.prepared` | Report prepared | रिपोर्ट बनी | ವರದಿ ತಯಾರಾಗಿದ್ದು | ☐ |
| `rdoc.preview` | Preview report | रिपोर्ट देखें | ವರದಿ ಪೂರ್ವವೀಕ್ಷಣೆ | ☐ |
| `rdoc.ref` | Report reference | रिपोर्ट संख्या | ವರದಿ ಸಂಖ್ಯೆ | ☐ |
| `rdoc.result` | Result | नतीजा | ಫಲಿತಾಂಶ | ☐ |
| `rdoc.reviewer` | Reviewed by | समीक्षक | ಪರಿಶೀಲಿಸಿದವರು | ☐ |
| `rdoc.sec.business` | Business | व्यवसाय | ವ್ಯವಹಾರ | ☐ |
| `rdoc.sec.capacity` | Capacity and food handling | क्षमता और भोजन की देखभाल | ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಆಹಾರ ನಿರ್ವಹಣೆ | ☐ |
| `rdoc.sec.licence` | Food licence | खाद्य लाइसेंस | ಆಹಾರ ಪರವಾನಗಿ | ☐ |
| `rdoc.sec.location` | Location and hours | स्थान और समय | ಸ್ಥಳ ಮತ್ತು ಸಮಯ | ☐ |
| `rdoc.sec.org` | Organisation | संगठन | ಸಂಸ್ಥೆ | ☐ |
| `rdoc.sec.people` | People to contact | संपर्क व्यक्ति | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿಗಳು | ☐ |
| `rdoc.sec.reach` | Collection and people served | संग्रह और लाभार्थी | ಸಂಗ್ರಹ ಮತ್ತು ಫಲಾನುಭವಿಗಳು | ☐ |
| `rdoc.sec.surplus` | Payout and surplus food | भुगतान और बचा भोजन | ಪಾವತಿ ಮತ್ತು ಉಳಿದ ಆಹಾರ | ☐ |
| `rdoc.signature` | Signature | हस्ताक्षर | ಸಹಿ | ☐ |
| `rdoc.spot` | Map position | मानचित्र स्थान | ನಕ್ಷೆ ಸ್ಥಾನ | ☐ |
| `rdoc.spotNone` | Not confirmed on a map | मानचित्र पर पुष्टि नहीं | ನಕ್ಷೆಯಲ್ಲಿ ದೃಢೀಕರಿಸಿಲ್ಲ | ☐ |
| `rdoc.state.Approved` | Approved | स्वीकृत | ಅನುಮೋದಿಸಲಾಗಿದೆ | ☐ |
| `rdoc.state.NeedsInfo` | Waiting for more details | और विवरण बाकी | ಹೆಚ್ಚಿನ ವಿವರ ಬಾಕಿ | ☐ |
| `rdoc.state.Rejected` | Rejected | अस्वीकृत | ತಿರಸ್ಕರಿಸಲಾಗಿದೆ | ☐ |
| `rdoc.state.Waiting` | Waiting for a decision | निर्णय बाकी | ನಿರ್ಧಾರ ಬಾಕಿ | ☐ |
| `rdoc.status` | Status | स्थिति | ಸ್ಥಿತಿ | ☐ |
| `rdoc.submitted` | Submitted | भेजा गया | ಸಲ್ಲಿಸಿದ್ದು | ☐ |
| `rdoc.title` | Registration review report | पंजीकरण समीक्षा रिपोर्ट | ನೋಂದಣಿ ಪರಿಶೀಲನಾ ವರದಿ | ☐ |
| `rdoc.type` | Applicant type | आवेदक का प्रकार | ಅರ್ಜಿದಾರರ ಪ್ರಕಾರ | ☐ |
| `rdoc.what` | What happened | क्या हुआ | ಏನಾಯಿತು | ☐ |
| `rdoc.when` | When | कब | ಯಾವಾಗ | ☐ |
| `rdoc.who` | Who | कौन | ಯಾರು | ☐ |

## ref

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `ref.applied` | Code applied. You'll earn {amount} after your first pickup. | कोड लग गया। पहले पिकअप के बाद आपको {amount} मिलेंगे। | ಕೋಡ್ ಅನ್ವಯಿಸಲಾಗಿದೆ. ಮೊದಲ ಪಿಕಪ್ ನಂತರ ನಿಮಗೆ {amount} ಸಿಗುತ್ತದೆ. | ☐ |
| `ref.apply` | Apply code | कोड लगाएँ | ಕೋಡ್ ಅನ್ವಯಿಸಿ | ☐ |
| `ref.codeOptional` | Referral code (optional) | रेफ़रल कोड (वैकल्पिक) | ರೆಫರಲ್ ಕೋಡ್ (ಐಚ್ಛಿಕ) | ☐ |
| `ref.copyLink` | Copy link | लिंक कॉपी करें | ಲಿಂಕ್ ನಕಲಿಸಿ | ☐ |
| `ref.enter` | Enter code | कोड दर्ज करें | ಕೋಡ್ ನಮೂದಿಸಿ | ☐ |
| `ref.friends` | Your referrals | आपके रेफ़रल | ನಿಮ್ಮ ರೆಫರಲ್‌ಗಳು | ☐ |
| `ref.haveCode` | Have a friend's code? | किसी दोस्त का कोड है? | ಸ್ನೇಹಿತರ ಕೋಡ್ ಇದೆಯೇ? | ☐ |
| `ref.how` | Friends who sign up with your code and collect their first order each earn {amount}, and so do you. Up to {cap} rewarded referrals a month. | जो दोस्त आपके कोड से जुड़कर अपना पहला ऑर्डर लेते हैं, उन्हें {amount} मिलते हैं, और आपको भी। हर महीने अधिकतम {cap} रेफ़रल पर इनाम। | ನಿಮ್ಮ ಕೋಡ್‌ನೊಂದಿಗೆ ಸೇರಿ ಮೊದಲ ಆರ್ಡರ್ ಪಡೆದ ಸ್ನೇಹಿತರಿಗೆ {amount} ಸಿಗುತ್ತದೆ, ನಿಮಗೂ ಸಿಗುತ್ತದೆ. ತಿಂಗಳಿಗೆ ಗರಿಷ್ಠ {cap} ರೆಫರಲ್‌ಗಳಿಗೆ ಬಹುಮಾನ. | ☐ |
| `ref.ledger` | Credit history | क्रेडिट इतिहास | ಕ್ರೆಡಿಟ್ ಇತಿಹಾಸ | ☐ |
| `ref.ledger.earned` | Earned | कमाया | ಗಳಿಸಿದ್ದು | ☐ |
| `ref.ledger.expired` | Expired | समाप्त | ಅವಧಿ ಮುಗಿದದ್ದು | ☐ |
| `ref.ledger.spent` | Used | इस्तेमाल किया | ಬಳಸಿದ್ದು | ☐ |
| `ref.none` | No referrals yet. Share your link to get started. | अभी कोई रेफ़रल नहीं। शुरू करने के लिए अपना लिंक साझा करें। | ಇನ್ನೂ ರೆಫರಲ್‌ಗಳಿಲ್ಲ. ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ. | ☐ |
| `ref.referredBy` | You joined with a friend's code. | आप किसी दोस्त के कोड से जुड़े हैं। | ನೀವು ಸ್ನೇಹಿತರ ಕೋಡ್‌ನೊಂದಿಗೆ ಸೇರಿದ್ದೀರಿ. | ☐ |
| `ref.share` | Share this link | यह लिंक साझा करें | ಈ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ | ☐ |
| `ref.status.pending` | Waiting for their first pickup | उनके पहले पिकअप का इंतज़ार | ಅವರ ಮೊದಲ ಪಿಕಪ್‌ಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ | ☐ |
| `ref.status.rejected` | Not eligible | पात्र नहीं | ಅರ್ಹವಲ್ಲ | ☐ |
| `ref.status.rewarded` | Rewarded | इनाम मिल गया | ಬಹುಮಾನ ನೀಡಲಾಗಿದೆ | ☐ |
| `ref.thisMonth` | {n} of {cap} rewarded this month | इस महीने {cap} में से {n} पर इनाम | ಈ ತಿಂಗಳು {cap} ರಲ್ಲಿ {n} ಕ್ಕೆ ಬಹುಮಾನ | ☐ |
| `ref.yourCode` | Your referral code | आपका रेफ़रल कोड | ನಿಮ್ಮ ರೆಫರಲ್ ಕೋಡ್ | ☐ |

## reg

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `reg.addFile` | Add a file | फ़ाइल जोड़ें | ಫೈಲ್ ಸೇರಿಸಿ | ☐ |
| `reg.admin.answers` | Their answers | उनके जवाब | ಅವರ ಉತ್ತರಗಳು | ☐ |
| `reg.admin.approve` | Verify and approve | सत्यापित करें और मंज़ूर करें | ಪರಿಶೀಲಿಸಿ ಒಪ್ಪಿ | ☐ |
| `reg.admin.approveAnyway` | Approve anyway | फिर भी मंज़ूरी दें | ಆದರೂ ಅನುಮೋದಿಸಿ | ☐ |
| `reg.admin.approveAnywayConfirm` | The automatic checks found {count} problem(s). Approve this registration anyway? | स्वचालित जाँच में {count} समस्या मिली। फिर भी इस पंजीकरण को मंज़ूरी दें? | ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆಯಲ್ಲಿ {count} ಸಮಸ್ಯೆ ಕಂಡುಬಂದಿದೆ. ಆದರೂ ಈ ನೋಂದಣಿಯನ್ನು ಅನುಮೋದಿಸಬೇಕೆ? | ☐ |
| `reg.admin.approveBlocked` | The checks found {count} problem(s). To approve anyway, write the reason in the message box. | जाँच में {count} समस्या मिली। फिर भी मंज़ूरी देने के लिए संदेश बॉक्स में कारण लिखें। | ಪರಿಶೀಲನೆಯಲ್ಲಿ {count} ಸಮಸ್ಯೆ ಕಂಡುಬಂದಿದೆ. ಆದರೂ ಅನುಮೋದಿಸಲು ಸಂದೇಶ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಕಾರಣ ಬರೆಯಿರಿ. | ☐ |
| `reg.admin.approveConfirm` | Verify and approve this applicant? They can start using the app right away. | इस आवेदक को सत्यापित और मंज़ूर करें? वे तुरंत ऐप इस्तेमाल कर सकेंगे। | ಈ ಅರ್ಜಿದಾರರನ್ನು ಪರಿಶೀಲಿಸಿ ಒಪ್ಪುವಿರಾ? ಅವರು ತಕ್ಷಣ ಆಪ್ ಬಳಸಬಹುದು. | ☐ |
| `reg.admin.back` | All approvals | सभी मंज़ूरियाँ | ಎಲ್ಲಾ ಅನುಮೋದನೆಗಳು | ☐ |
| `reg.admin.decideHelp` | Verify them, ask for more details, or reject with a reason. Until you verify, they cannot list or collect food. | उन्हें सत्यापित करें, और जानकारी माँगें, या कारण के साथ अस्वीकार करें। आपके सत्यापित करने तक वे खाना लिस्ट या इकट्ठा नहीं कर सकते। | ಅವರನ್ನು ಪರಿಶೀಲಿಸಿ, ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿ, ಅಥವಾ ಕಾರಣದೊಂದಿಗೆ ತಿರಸ್ಕರಿಸಿ. ನೀವು ಪರಿಶೀಲಿಸುವವರೆಗೆ ಅವರು ಆಹಾರ ಪಟ್ಟಿ ಮಾಡಲು ಅಥವಾ ಸಂಗ್ರಹಿಸಲು ಆಗದು. | ☐ |
| `reg.admin.documents` | Documents | दस्तावेज़ | ದಾಖಲೆಗಳು | ☐ |
| `reg.admin.explain.Approved` | Verified and approved. | सत्यापित और मंज़ूर। | ಪರಿಶೀಲಿಸಿ ಒಪ್ಪಲಾಗಿದೆ. | ☐ |
| `reg.admin.explain.NeedsInfo` | You asked for more details. Waiting for the applicant's answer. | आपने और जानकारी माँगी है। आवेदक के जवाब का इंतज़ार। | ನೀವು ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿದ್ದೀರಿ. ಅರ್ಜಿದಾರರ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ. | ☐ |
| `reg.admin.explain.Rejected` | Rejected: {reason} | अस्वीकृत: {reason} | ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: {reason} | ☐ |
| `reg.admin.explain.Waiting` | Waiting for your decision. | आपके फ़ैसले का इंतज़ार। | ನಿಮ್ಮ ತೀರ್ಮಾನಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ. | ☐ |
| `reg.admin.noExtra` | No registration answers: this account was made before the registration questions existed. | कोई रजिस्ट्रेशन जवाब नहीं: यह खाता रजिस्ट्रेशन सवालों से पहले बना था। | ನೋಂದಣಿ ಉತ್ತರಗಳಿಲ್ಲ: ಈ ಖಾತೆ ನೋಂದಣಿ ಪ್ರಶ್ನೆಗಳು ಬರುವ ಮೊದಲು ರಚನೆಯಾಗಿತ್ತು. | ☐ |
| `reg.admin.note` | Message to the applicant | आवेदक को संदेश | ಅರ್ಜಿದಾರರಿಗೆ ಸಂದೇಶ | ☐ |
| `reg.admin.registered` | registered {when} | रजिस्टर हुआ {when} | ನೋಂದಣಿ {when} | ☐ |
| `reg.admin.rejectConfirm` | Reject this registration? The applicant sees your reason and can send new answers. | यह रजिस्ट्रेशन अस्वीकार करें? आवेदक आपका कारण देखेगा और नए जवाब भेज सकता है। | ಈ ನೋಂದಣಿಯನ್ನು ತಿರಸ್ಕರಿಸುವಿರಾ? ಅರ್ಜಿದಾರರಿಗೆ ನಿಮ್ಮ ಕಾರಣ ಕಾಣಿಸುತ್ತದೆ ಮತ್ತು ಹೊಸ ಉತ್ತರ ಕಳುಹಿಸಬಹುದು. | ☐ |
| `reg.admin.reviewChat` | Review and chat | समीक्षा और चैट | ಪರಿಶೀಲನೆ ಮತ್ತು ಚಾಟ್ | ☐ |
| `reg.admin.reviewTitle` | Review registration | रजिस्ट्रेशन की समीक्षा | ನೋಂದಣಿ ಪರಿಶೀಲನೆ | ☐ |
| `reg.admin.verification` | Verification details | सत्यापन की जानकारी | ಪರಿಶೀಲನೆ ವಿವರಗಳು | ☐ |
| `reg.chatClosed` | The chat is closed until you send your answers again. | जब तक आप जवाब दोबारा नहीं भेजते, चैट बंद है। | ನೀವು ಉತ್ತರಗಳನ್ನು ಮತ್ತೆ ಕಳುಹಿಸುವವರೆಗೆ ಚಾಟ್ ಮುಚ್ಚಿದೆ. | ☐ |
| `reg.choose` | Choose… | चुनें… | ಆರಿಸಿ… | ☐ |
| `reg.chooseArea` | Choose your area before you send the form. | फ़ॉर्म भेजने से पहले अपना इलाका चुनें। | ಫಾರ್ಮ್ ಕಳುಹಿಸುವ ಮೊದಲು ನಿಮ್ಮ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ. | ☐ |
| `reg.continueQuestions` | Continue to the questions | सवालों पर आगे बढ़ें | ಪ್ರಶ್ನೆಗಳಿಗೆ ಮುಂದುವರಿಯಿರಿ | ☐ |
| `reg.declareNgo` | I confirm that everything above is true, that my organisation is registered, and that donated food will go to the people we serve and be handled safely. | मैं पुष्टि करता/करती हूँ कि ऊपर सब कुछ सच है, मेरा संगठन पंजीकृत है, और दान का खाना उन लोगों तक पहुँचेगा जिनकी हम सेवा करते हैं और सुरक्षित रूप से सँभाला जाएगा। | ಮೇಲಿನದೆಲ್ಲವೂ ಸತ್ಯ, ನನ್ನ ಸಂಸ್ಥೆ ನೋಂದಾಯಿತವಾಗಿದೆ ಮತ್ತು ದಾನ ಮಾಡಿದ ಆಹಾರ ನಾವು ಸೇವೆ ಮಾಡುವ ಜನರಿಗೆ ತಲುಪಿ ಸುರಕ್ಷಿತವಾಗಿ ನಿರ್ವಹಿಸಲ್ಪಡುತ್ತದೆ ಎಂದು ನಾನು ದೃಢಪಡಿಸುತ್ತೇನೆ. | ☐ |
| `reg.declareVendor` | I confirm that everything above is true, that my food licence is valid, and that I will only list food that is safe to eat. | मैं पुष्टि करता/करती हूँ कि ऊपर सब कुछ सच है, मेरा फ़ूड लाइसेंस वैध है, और मैं केवल खाने योग्य सुरक्षित खाना ही लिस्ट करूँगा/करूँगी। | ಮೇಲಿನದೆಲ್ಲವೂ ಸತ್ಯ, ನನ್ನ ಆಹಾರ ಪರವಾನಗಿ ಮಾನ್ಯವಾಗಿದೆ ಮತ್ತು ತಿನ್ನಲು ಸುರಕ್ಷಿತವಾದ ಆಹಾರವನ್ನು ಮಾತ್ರ ಪಟ್ಟಿ ಮಾಡುತ್ತೇನೆ ಎಂದು ನಾನು ದೃಢಪಡಿಸುತ್ತೇನೆ. | ☐ |
| `reg.editAnswers` | Edit your answers | अपने जवाब बदलें | ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಿ | ☐ |
| `reg.event.approved` | Verified | सत्यापित | ಪರಿಶೀಲಿಸಲಾಗಿದೆ | ☐ |
| `reg.event.info_request` | More details asked for | और जानकारी माँगी गई | ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಲಾಗಿದೆ | ☐ |
| `reg.event.rejected` | Not verified | सत्यापित नहीं | ಪರಿಶೀಲನೆ ಆಗಿಲ್ಲ | ☐ |
| `reg.event.resubmitted` | Answers sent again | जवाब दोबारा भेजे गए | ಉತ್ತರಗಳು ಮತ್ತೆ ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `reg.event.submitted` | Answers sent | जवाब भेजे गए | ಉತ್ತರಗಳು ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `reg.explain.Approved` | You are verified. You can use the app now. | आप सत्यापित हो गए हैं। अब आप ऐप इस्तेमाल कर सकते हैं। | ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಈಗ ನೀವು ಆಪ್ ಬಳಸಬಹುದು. | ☐ |
| `reg.explain.NeedsInfo` | The admin needs more details. Read their message below, change your answers and send them again. | एडमिन को और जानकारी चाहिए। नीचे उनका संदेश पढ़ें, अपने जवाब बदलें और दोबारा भेजें। | ಅಡ್ಮಿನ್‌ಗೆ ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು. ಕೆಳಗಿನ ಸಂದೇಶ ಓದಿ, ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಿ ಮತ್ತೆ ಕಳುಹಿಸಿ. | ☐ |
| `reg.explain.Rejected` | You were not verified: {reason}. You can change your answers and send them again. | आप सत्यापित नहीं हुए: {reason}। आप अपने जवाब बदलकर दोबारा भेज सकते हैं। | ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ: {reason}. ನೀವು ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಿ ಮತ್ತೆ ಕಳುಹಿಸಬಹುದು. | ☐ |
| `reg.explain.Waiting` | Your answers are with the admin. You will get a message here as soon as there is news. | आपके जवाब एडमिन के पास हैं। कोई खबर आते ही आपको यहाँ संदेश मिलेगा। | ನಿಮ್ಮ ಉತ್ತರಗಳು ಅಡ್ಮಿನ್ ಬಳಿ ಇವೆ. ಸುದ್ದಿ ಬಂದ ತಕ್ಷಣ ಇಲ್ಲಿ ಸಂದೇಶ ಸಿಗುತ್ತದೆ. | ☐ |
| `reg.eyebrow` | Registration | रजिस्ट्रेशन | ನೋಂದಣಿ | ☐ |
| `reg.f.beneficiaries` | Who you serve | आप किनकी सेवा करते हैं | ನೀವು ಯಾರಿಗೆ ಸೇವೆ ನೀಡುತ್ತೀರಿ | ☐ |
| `reg.f.beneficiariesHint` | For example, 120 children at a shelter home | जैसे एक शेल्टर होम में 120 बच्चे | ಉದಾಹರಣೆಗೆ ಒಂದು ಆಶ್ರಯ ಮನೆಯ 120 ಮಕ್ಕಳು | ☐ |
| `reg.f.businessType` | Type of business | कारोबार का प्रकार | ವ್ಯಾಪಾರದ ವಿಧ | ☐ |
| `reg.f.dailyCustomers` | Customers or orders a day, about | रोज़ के ग्राहक या ऑर्डर, लगभग | ದಿನಕ್ಕೆ ಗ್ರಾಹಕರು ಅಥವಾ ಆರ್ಡರ್‌ಗಳು, ಸುಮಾರು | ☐ |
| `reg.f.dailyCustomersHint` | Helps the admin see how big you are | एडमिन को आपका आकार समझने में मदद करता है | ನೀವು ಎಷ್ಟು ದೊಡ್ಡವರು ಎಂದು ಅಡ್ಮಿನ್‌ಗೆ ತಿಳಿಯಲು ಸಹಾಯ | ☐ |
| `reg.f.darpanHint` | From the government's NGO Darpan portal, like KA/2019/0123456 | सरकार के NGO दर्पण पोर्टल से, जैसे KA/2019/0123456 | ಸರ್ಕಾರದ NGO ದರ್ಪಣ್ ಪೋರ್ಟಲ್‌ನಿಂದ, ಉದಾ KA/2019/0123456 | ☐ |
| `reg.f.darpanId` | NGO Darpan ID (optional) | NGO दर्पण आईडी (वैकल्पिक) | NGO ದರ್ಪಣ್ ಐಡಿ (ಐಚ್ಛಿಕ) | ☐ |
| `reg.f.declaration` | Declaration confirmed | घोषणा की पुष्टि हुई | ಘೋಷಣೆ ದೃಢಪಡಿಸಲಾಗಿದೆ | ☐ |
| `reg.f.fssaiExpiry` | Licence valid until | लाइसेंस की वैधता | ಪರವಾನಗಿ ಮಾನ್ಯತೆ ಅಂತ್ಯ | ☐ |
| `reg.f.fssaiHint` | 14 digits, from your licence | आपके लाइसेंस से 14 अंक | ನಿಮ್ಮ ಪರವಾನಗಿಯಿಂದ 14 ಅಂಕೆಗಳು | ☐ |
| `reg.f.fssaiType` | Kind of FSSAI licence | FSSAI लाइसेंस का प्रकार | FSSAI ಪರವಾನಗಿಯ ವಿಧ | ☐ |
| `reg.f.fssaiTypeHint` | It is printed on the certificate | यह प्रमाणपत्र पर छपा होता है | ಇದು ಪ್ರಮಾಣಪತ್ರದಲ್ಲಿ ಮುದ್ರಿತವಾಗಿರುತ್ತದೆ | ☐ |
| `reg.f.gstin` | GSTIN (optional) | GSTIN (वैकल्पिक) | GSTIN (ಐಚ್ಛಿಕ) | ☐ |
| `reg.f.gstinHint` | 15 characters, like 29ABCDE1234F1Z5 | 15 अक्षर, जैसे 29ABCDE1234F1Z5 | 15 ಅಕ್ಷರಗಳು, ಉದಾ 29ABCDE1234F1Z5 | ☐ |
| `reg.f.handlingHint` | How food is carried, kept and handed out | खाना कैसे ले जाया, रखा और बाँटा जाता है | ಆಹಾರವನ್ನು ಹೇಗೆ ಸಾಗಿಸಿ, ಇಟ್ಟು, ಹಂಚಲಾಗುತ್ತದೆ | ☐ |
| `reg.f.has12A` | We have 12A registration (tax exemption) | हमारे पास 12A रजिस्ट्रेशन (कर छूट) है | ನಮ್ಮ ಬಳಿ 12A ನೋಂದಣಿ (ತೆರಿಗೆ ವಿನಾಯಿತಿ) ಇದೆ | ☐ |
| `reg.f.hasColdStorage` | We have cold storage or insulated boxes | हमारे पास कोल्ड स्टोरेज या इंसुलेटेड बॉक्स हैं | ನಮ್ಮ ಬಳಿ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಅಥವಾ ಇನ್ಸುಲೇಟೆಡ್ ಬಾಕ್ಸ್‌ಗಳಿವೆ | ☐ |
| `reg.f.hasFcra` | We have FCRA registration (foreign donations) | हमारे पास FCRA रजिस्ट्रेशन (विदेशी दान) है | ನಮ್ಮ ಬಳಿ FCRA ನೋಂದಣಿ (ವಿದೇಶಿ ದಾನ) ಇದೆ | ☐ |
| `reg.f.hasVehicle` | We have a vehicle or reliable transport | हमारे पास गाड़ी या भरोसेमंद परिवहन है | ನಮ್ಮ ಬಳಿ ವಾಹನ ಅಥವಾ ನಂಬಲರ್ಹ ಸಾರಿಗೆ ಇದೆ | ☐ |
| `reg.f.headHint` | President, secretary or managing trustee | अध्यक्ष, सचिव या प्रबंध न्यासी | ಅಧ್ಯಕ್ಷ, ಕಾರ್ಯದರ್ಶಿ ಅಥವಾ ವ್ಯವಸ್ಥಾಪಕ ಟ್ರಸ್ಟಿ | ☐ |
| `reg.f.headName` | Head of the organisation | संगठन के प्रमुख | ಸಂಸ್ಥೆಯ ಮುಖ್ಯಸ್ಥರು | ☐ |
| `reg.f.headPhone` | Their mobile number | उनका मोबाइल नंबर | ಅವರ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ | ☐ |
| `reg.f.headPhoneHint` | The admin may call to confirm | एडमिन पुष्टि के लिए कॉल कर सकता है | ಅಡ್ಮಿನ್ ದೃಢೀಕರಿಸಲು ಕರೆ ಮಾಡಬಹುದು | ☐ |
| `reg.f.licenceFile` | Food licence certificate | फ़ूड लाइसेंस प्रमाणपत्र | ಆಹಾರ ಪರವಾನಗಿ ಪ್ರಮಾಣಪತ್ರ | ☐ |
| `reg.f.licenceFileHint` | Required. A photo or PDF of your FSSAI certificate, up to 3 MB each. | ज़रूरी। आपके FSSAI प्रमाणपत्र की फ़ोटो या PDF, हर एक अधिकतम 3 MB। | ಕಡ್ಡಾಯ. ನಿಮ್ಮ FSSAI ಪ್ರಮಾಣಪತ್ರದ ಫೋಟೋ ಅಥವಾ PDF, ಪ್ರತಿಯೊಂದು ಗರಿಷ್ಠ 3 MB. | ☐ |
| `reg.f.logoHint` | Optional | वैकल्पिक | ಐಚ್ಛಿಕ | ☐ |
| `reg.f.monthlySales` | Sales in a month, about | महीने की बिक्री, लगभग | ತಿಂಗಳ ಮಾರಾಟ, ಸುಮಾರು | ☐ |
| `reg.f.monthlySalesHint` | A range is enough. Only the admin sees it. | एक दायरा काफ़ी है। इसे सिर्फ़ एडमिन देखता है। | ಒಂದು ವ್ಯಾಪ್ತಿ ಸಾಕು. ಅಡ್ಮಿನ್ ಮಾತ್ರ ನೋಡುತ್ತಾರೆ. | ☐ |
| `reg.f.orgType` | Type of organisation | संगठन का प्रकार | ಸಂಸ್ಥೆಯ ವಿಧ | ☐ |
| `reg.f.outletCount` | Number of outlets | आउटलेट की संख्या | ಔಟ್‌ಲೆಟ್‌ಗಳ ಸಂಖ್ಯೆ | ☐ |
| `reg.f.panHint` | 10 characters, like ABCDE1234F | 10 अक्षर, जैसे ABCDE1234F | 10 ಅಕ್ಷರಗಳು, ಉದಾ ABCDE1234F | ☐ |
| `reg.f.panNumber` | PAN of the organisation (optional) | संगठन का PAN (वैकल्पिक) | ಸಂಸ್ಥೆಯ PAN (ಐಚ್ಛಿಕ) | ☐ |
| `reg.f.peopleServedPerDay` | People you serve a day, about | आप रोज़ कितने लोगों की सेवा करते हैं, लगभग | ನೀವು ದಿನಕ್ಕೆ ಎಷ್ಟು ಜನರಿಗೆ ಸೇವೆ ನೀಡುತ್ತೀರಿ, ಸುಮಾರು | ☐ |
| `reg.f.regFile` | Registration certificate | रजिस्ट्रेशन प्रमाणपत्र | ನೋಂದಣಿ ಪ್ರಮಾಣಪತ್ರ | ☐ |
| `reg.f.regFileHint` | Required. A photo or PDF of your registration, up to 3 MB each. | ज़रूरी। आपके रजिस्ट्रेशन की फ़ोटो या PDF, हर एक अधिकतम 3 MB। | ಕಡ್ಡಾಯ. ನಿಮ್ಮ ನೋಂದಣಿಯ ಫೋಟೋ ಅಥವಾ PDF, ಪ್ರತಿಯೊಂದು ಗರಿಷ್ಠ 3 MB. | ☐ |
| `reg.f.regHint` | From your registration certificate | आपके रजिस्ट्रेशन प्रमाणपत्र से | ನಿಮ್ಮ ನೋಂದಣಿ ಪ್ರಮಾಣಪತ್ರದಿಂದ | ☐ |
| `reg.f.staffCount` | People who work there | वहाँ काम करने वाले लोग | ಅಲ್ಲಿ ಕೆಲಸ ಮಾಡುವವರು | ☐ |
| `reg.f.surplusKind` | What you usually have left over | आपके पास आमतौर पर क्या बचता है | ನಿಮ್ಮ ಬಳಿ ಸಾಮಾನ್ಯವಾಗಿ ಏನು ಉಳಿಯುತ್ತದೆ | ☐ |
| `reg.f.surplusKindHint` | For example, pizzas and garlic bread at closing time | जैसे बंद होने के समय पिज़्ज़ा और गार्लिक ब्रेड | ಉದಾಹರಣೆಗೆ ಮುಚ್ಚುವ ಸಮಯದಲ್ಲಿ ಪಿಜ್ಜಾ ಮತ್ತು ಗಾರ್ಲಿಕ್ ಬ್ರೆಡ್ | ☐ |
| `reg.f.surplusPerDay` | Portions left per day, about | रोज़ बचे हिस्से, लगभग | ದಿನಕ್ಕೆ ಉಳಿಯುವ ಭಾಗಗಳು, ಸುಮಾರು | ☐ |
| `reg.f.tradeLicence` | Shop or trade licence number (optional) | दुकान या ट्रेड लाइसेंस नंबर (वैकल्पिक) | ಅಂಗಡಿ ಅಥವಾ ವ್ಯಾಪಾರ ಪರವಾನಗಿ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ) | ☐ |
| `reg.f.tradeLicenceHint` | From the municipal or Shops and Establishments licence | नगरपालिका या दुकान एवं प्रतिष्ठान लाइसेंस से | ಪುರಸಭೆ ಅಥವಾ ಅಂಗಡಿ ಮತ್ತು ಸಂಸ್ಥೆ ಪರವಾನಗಿಯಿಂದ | ☐ |
| `reg.f.volunteers` | Volunteers or staff who collect | इकट्ठा करने वाले स्वयंसेवक या स्टाफ़ | ಸಂಗ್ರಹಿಸುವ ಸ್ವಯಂಸೇವಕರು ಅಥವಾ ಸಿಬ್ಬಂದಿ | ☐ |
| `reg.f.website` | Website or social page | वेबसाइट या सोशल पेज | ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಸಾಮಾಜಿಕ ಪುಟ | ☐ |
| `reg.f.websiteHint` | Optional. Helps the admin see that you exist. | वैकल्पिक। एडमिन को आपके होने का पता चलने में मदद करता है। | ಐಚ್ಛಿಕ. ನೀವು ಇದ್ದೀರಿ ಎಂದು ಅಡ್ಮಿನ್‌ಗೆ ತಿಳಿಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. | ☐ |
| `reg.f.yearEstablished` | Year started | शुरू होने का साल | ಆರಂಭಿಸಿದ ವರ್ಷ | ☐ |
| `reg.f.yearsOperating` | Years in business | कारोबार के साल | ವ್ಯಾಪಾರದ ವರ್ಷಗಳು | ☐ |
| `reg.file` | File {n} | फ़ाइल {n} | ಫೈಲ್ {n} | ☐ |
| `reg.goDashboard` | Go to your dashboard | अपने डैशबोर्ड पर जाएँ | ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ | ☐ |
| `reg.intro.ngo` | Answer these questions about your organisation. An admin checks your registration and how you will collect food, may ask you for more in a chat, and then verifies you. Until then you cannot claim donations. | अपने संगठन के बारे में ये सवाल भरें। एडमिन आपका रजिस्ट्रेशन और खाना इकट्ठा करने का तरीका जाँचता है, चैट में और माँग सकता है, और फिर आपको सत्यापित करता है। तब तक आप दान क्लेम नहीं कर सकते। | ನಿಮ್ಮ ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ ಈ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ಅಡ್ಮಿನ್ ನಿಮ್ಮ ನೋಂದಣಿ ಮತ್ತು ಆಹಾರ ಸಂಗ್ರಹಿಸುವ ವಿಧಾನವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ, ಚಾಟ್‌ನಲ್ಲಿ ಹೆಚ್ಚು ಕೇಳಬಹುದು, ನಂತರ ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ಅಲ್ಲಿಯವರೆಗೆ ನೀವು ದಾನಗಳನ್ನು ಕ್ಲೈಮ್ ಮಾಡಲಾಗದು. | ☐ |
| `reg.intro.short` | New here? Verify your phone, then answer a few questions. An admin verifies every vendor and NGO before they can list or collect food. | नए हैं? अपना फ़ोन सत्यापित करें, फिर कुछ सवालों के जवाब दें। हर विक्रेता और NGO को खाना लिस्ट या इकट्ठा करने से पहले एडमिन सत्यापित करता है। | ಹೊಸಬರೇ? ನಿಮ್ಮ ಫೋನ್ ಪರಿಶೀಲಿಸಿ, ನಂತರ ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ಪ್ರತಿ ಮಾರಾಟಗಾರ ಮತ್ತು NGO ಆಹಾರ ಪಟ್ಟಿ ಮಾಡುವ ಅಥವಾ ಸಂಗ್ರಹಿಸುವ ಮೊದಲು ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸುತ್ತಾರೆ. | ☐ |
| `reg.intro.vendor` | Answer these questions about your business. An admin checks your food licence and details, may ask you for more in a chat, and then verifies you. Until then you cannot list food. | अपने कारोबार के बारे में ये सवाल भरें। एडमिन आपका फ़ूड लाइसेंस और जानकारी जाँचता है, चैट में और माँग सकता है, और फिर आपको सत्यापित करता है। तब तक आप खाना लिस्ट नहीं कर सकते। | ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಬಗ್ಗೆ ಈ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ಅಡ್ಮಿನ್ ನಿಮ್ಮ ಆಹಾರ ಪರವಾನಗಿ ಮತ್ತು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ, ಚಾಟ್‌ನಲ್ಲಿ ಹೆಚ್ಚು ಕೇಳಬಹುದು, ನಂತರ ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ಅಲ್ಲಿಯವರೆಗೆ ನೀವು ಆಹಾರ ಪಟ್ಟಿ ಮಾಡಲಾಗದು. | ☐ |
| `reg.name` | Your name | आपका नाम | ನಿಮ್ಮ ಹೆಸರು | ☐ |
| `reg.no` | No | नहीं | ಇಲ್ಲ | ☐ |
| `reg.noAccountYet` | No account with this number yet, so let's register. Tell us your name, then you answer a few questions for the admin. | इस नंबर से अभी कोई खाता नहीं है, तो चलिए रजिस्टर करते हैं। अपना नाम बताइए, फिर एडमिन के लिए कुछ सवालों के जवाब दीजिए। | ಈ ಸಂಖ್ಯೆಯ ಖಾತೆ ಇನ್ನೂ ಇಲ್ಲ, ಹಾಗಾಗಿ ನೋಂದಣಿ ಮಾಡೋಣ. ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ, ನಂತರ ಅಡ್ಮಿನ್‌ಗಾಗಿ ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. | ☐ |
| `reg.opt.fssaiType.central` | Central licence | केंद्रीय लाइसेंस | ಕೇಂದ್ರ ಪರವಾನಗಿ | ☐ |
| `reg.opt.fssaiType.registration` | Registration (small business) | रजिस्ट्रेशन (छोटा कारोबार) | ನೋಂದಣಿ (ಸಣ್ಣ ವ್ಯಾಪಾರ) | ☐ |
| `reg.opt.fssaiType.state` | State licence | राज्य लाइसेंस | ರಾಜ್ಯ ಪರವಾನಗಿ | ☐ |
| `reg.opt.monthlySales.1to5` | ₹1 to 5 lakh | ₹1 से 5 लाख | ₹1 ರಿಂದ 5 ಲಕ್ಷ | ☐ |
| `reg.opt.monthlySales.20to100` | ₹20 lakh to 1 crore | ₹20 लाख से 1 करोड़ | ₹20 ಲಕ್ಷದಿಂದ 1 ಕೋಟಿ | ☐ |
| `reg.opt.monthlySales.5to20` | ₹5 to 20 lakh | ₹5 से 20 लाख | ₹5 ರಿಂದ 20 ಲಕ್ಷ | ☐ |
| `reg.opt.monthlySales.o100` | Over ₹1 crore | ₹1 करोड़ से ज़्यादा | ₹1 ಕೋಟಿಗಿಂತ ಹೆಚ್ಚು | ☐ |
| `reg.opt.monthlySales.u1` | Under ₹1 lakh | ₹1 लाख से कम | ₹1 ಲಕ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ | ☐ |
| `reg.progress` | Where your registration is | आपका रजिस्ट्रेशन कहाँ है | ನಿಮ್ಮ ನೋಂದಣಿ ಎಲ್ಲಿದೆ | ☐ |
| `reg.registerInstead` | Register instead | इसके बजाय रजिस्टर करें | ಬದಲಿಗೆ ನೋಂದಣಿ ಮಾಡಿ | ☐ |
| `reg.removeFile` | Remove file {n} | फ़ाइल {n} हटाएँ | ಫೈಲ್ {n} ತೆಗೆಯಿರಿ | ☐ |
| `reg.role.admin` | Admin | एडमिन | ಅಡ್ಮಿನ್ | ☐ |
| `reg.role.applicant` | Applicant | आवेदक | ಅರ್ಜಿದಾರ | ☐ |
| `reg.sec.business` | About your business | आपके कारोबार के बारे में | ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಬಗ್ಗೆ | ☐ |
| `reg.sec.businessHelp` | So the admin can see who you are, how big you are and how long you have been serving food. | ताकि एडमिन देख सके कि आप कौन हैं, कितने बड़े हैं और कब से खाना परोस रहे हैं। | ನೀವು ಯಾರು, ಎಷ್ಟು ದೊಡ್ಡವರು ಮತ್ತು ಎಷ್ಟು ಕಾಲದಿಂದ ಆಹಾರ ನೀಡುತ್ತಿದ್ದೀರಿ ಎಂದು ಅಡ್ಮಿನ್ ನೋಡಲು. | ☐ |
| `reg.sec.capacity` | Capacity and food handling | क्षमता और खाने की देखभाल | ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಆಹಾರ ನಿರ್ವಹಣೆ | ☐ |
| `reg.sec.capacityHelp` | Donated food must be collected and handed out safely and on time. | दान किया खाना सुरक्षित और समय पर इकट्ठा और बाँटा जाना चाहिए। | ದಾನ ಮಾಡಿದ ಆಹಾರವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸಂಗ್ರಹಿಸಿ ಹಂಚಬೇಕು. | ☐ |
| `reg.sec.declare` | Declaration | घोषणा | ಘೋಷಣೆ | ☐ |
| `reg.sec.declareHelp` | One last step before you send it. | भेजने से पहले एक आख़िरी कदम। | ಕಳುಹಿಸುವ ಮೊದಲು ಕೊನೆಯ ಹಂತ. | ☐ |
| `reg.sec.docs` | Registration documents | रजिस्ट्रेशन दस्तावेज़ | ನೋಂದಣಿ ದಾಖಲೆಗಳು | ☐ |
| `reg.sec.docsHelp` | Proof of registration, and your 80G certificate if you have one. | रजिस्ट्रेशन का प्रमाण, और 80G प्रमाणपत्र अगर आपके पास है। | ನೋಂದಣಿಯ ಪುರಾವೆ, ಮತ್ತು ನಿಮ್ಮ ಬಳಿ ಇದ್ದರೆ 80G ಪ್ರಮಾಣಪತ್ರ. | ☐ |
| `reg.sec.licence` | Food licence | फ़ूड लाइसेंस | ಆಹಾರ ಪರವಾನಗಿ | ☐ |
| `reg.sec.licenceHelp` | Selling food needs an FSSAI licence. The admin checks the number, the date and the certificate. | खाना बेचने के लिए FSSAI लाइसेंस चाहिए। एडमिन नंबर, तारीख और प्रमाणपत्र जाँचता है। | ಆಹಾರ ಮಾರಲು FSSAI ಪರವಾನಗಿ ಬೇಕು. ಅಡ್ಮಿನ್ ಸಂಖ್ಯೆ, ದಿನಾಂಕ ಮತ್ತು ಪ್ರಮಾಣಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. | ☐ |
| `reg.sec.location` | Where you are | आप कहाँ हैं | ನೀವು ಎಲ್ಲಿದ್ದೀರಿ | ☐ |
| `reg.sec.locationHelp` | Your main outlet. Customers collect their food here. | आपका मुख्य आउटलेट। ग्राहक यहीं से अपना खाना लेते हैं। | ನಿಮ್ಮ ಮುಖ್ಯ ಔಟ್‌ಲೆಟ್. ಗ್ರಾಹಕರು ಇಲ್ಲಿಂದ ತಮ್ಮ ಆಹಾರ ಪಡೆಯುತ್ತಾರೆ. | ☐ |
| `reg.sec.org` | About your organisation | आपके संगठन के बारे में | ನಿಮ್ಮ ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ | ☐ |
| `reg.sec.orgHelp` | So the admin can confirm you are a real, registered organisation: its legal type, registration number, tax and government IDs, and who runs it. | ताकि एडमिन पुष्टि कर सके कि आप एक असली, पंजीकृत संगठन हैं: उसका कानूनी प्रकार, रजिस्ट्रेशन नंबर, कर और सरकारी आईडी, और उसे कौन चलाता है। | ನೀವು ನಿಜವಾದ, ನೋಂದಾಯಿತ ಸಂಸ್ಥೆ ಎಂದು ಅಡ್ಮಿನ್ ದೃಢಪಡಿಸಲು: ಅದರ ಕಾನೂನು ವಿಧ, ನೋಂದಣಿ ಸಂಖ್ಯೆ, ತೆರಿಗೆ ಮತ್ತು ಸರ್ಕಾರಿ ಐಡಿಗಳು, ಮತ್ತು ಅದನ್ನು ಯಾರು ನಡೆಸುತ್ತಾರೆ. | ☐ |
| `reg.sec.payout` | Payouts and logo | भुगतान और लोगो | ಪಾವತಿ ಮತ್ತು ಲೋಗೋ | ☐ |
| `reg.sec.payoutHelp` | Where your earnings are paid. | आपकी कमाई कहाँ भेजी जाएगी। | ನಿಮ್ಮ ಗಳಿಕೆ ಎಲ್ಲಿಗೆ ಪಾವತಿಯಾಗುತ್ತದೆ. | ☐ |
| `reg.sec.reach` | Where you work | आप कहाँ काम करते हैं | ನೀವು ಎಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ | ☐ |
| `reg.sec.reachHelp` | Where food is collected, how far you travel, who it reaches and how many people a day. | खाना कहाँ से इकट्ठा होता है, आप कितनी दूर जाते हैं, वह किन तक पहुँचता है और रोज़ कितने लोगों तक। | ಆಹಾರ ಎಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ, ನೀವು ಎಷ್ಟು ದೂರ ಹೋಗುತ್ತೀರಿ, ಅದು ಯಾರಿಗೆ ತಲುಪುತ್ತದೆ ಮತ್ತು ದಿನಕ್ಕೆ ಎಷ್ಟು ಜನರಿಗೆ. | ☐ |
| `reg.sec.surplus` | Your surplus food | आपका बचा हुआ खाना | ನಿಮ್ಮ ಉಳಿದ ಆಹಾರ | ☐ |
| `reg.sec.surplusHelp` | What you expect to list on the app, so we know the kind of food customers will find. | आप ऐप पर क्या लिस्ट करने की उम्मीद रखते हैं, ताकि हम जान सकें कि ग्राहकों को कैसा खाना मिलेगा। | ನೀವು ಆಪ್‌ನಲ್ಲಿ ಏನು ಪಟ್ಟಿ ಮಾಡಲು ಬಯಸುತ್ತೀರಿ, ಗ್ರಾಹಕರಿಗೆ ಯಾವ ಆಹಾರ ಸಿಗುತ್ತದೆ ಎಂದು ನಮಗೆ ತಿಳಿಯಲು. | ☐ |
| `reg.sent` | Sent to the admin. You will get a message here when there is news. | एडमिन को भेज दिया गया। खबर आने पर आपको यहाँ संदेश मिलेगा। | ಅಡ್ಮಿನ್‌ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ಸುದ್ದಿ ಬಂದಾಗ ಇಲ್ಲಿ ಸಂದೇಶ ಸಿಗುತ್ತದೆ. | ☐ |
| `reg.showAnswers` | Show your answers | अपने जवाब देखें | ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ತೋರಿಸಿ | ☐ |
| `reg.signInInstead` | Sign in instead | इसके बजाय साइन इन करें | ಬದಲಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `reg.status.NeedsInfo` | Admin asked for more details | एडमिन ने और जानकारी माँगी | ಅಡ್ಮಿನ್ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿದ್ದಾರೆ | ☐ |
| `reg.step.account` | Account created | खाता बना | ಖಾತೆ ರಚನೆಯಾಗಿದೆ | ☐ |
| `reg.step.moreInfo` | More details needed | और जानकारी चाहिए | ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು | ☐ |
| `reg.step.rejected` | Not verified | सत्यापित नहीं | ಪರಿಶೀಲನೆ ಆಗಿಲ್ಲ | ☐ |
| `reg.step.review` | Admin is checking | एडमिन जाँच रहा है | ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ | ☐ |
| `reg.step.sent` | Answers sent | जवाब भेजे गए | ಉತ್ತರಗಳು ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `reg.step.verified` | Verified | सत्यापित | ಪರಿಶೀಲಿಸಲಾಗಿದೆ | ☐ |
| `reg.submit` | Send for verification | सत्यापन के लिए भेजें | ಪರಿಶೀಲನೆಗಾಗಿ ಕಳುಹಿಸಿ | ☐ |
| `reg.submitExplain` | An admin will verify what you sent. You can chat with them here and change your answers if they ask. | एडमिन आपके भेजे को सत्यापित करेगा। आप यहाँ उनसे चैट कर सकते हैं और वे कहें तो अपने जवाब बदल सकते हैं। | ಅಡ್ಮಿನ್ ನೀವು ಕಳುಹಿಸಿದ್ದನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. ನೀವು ಇಲ್ಲಿ ಅವರೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಬಹುದು ಮತ್ತು ಅವರು ಕೇಳಿದರೆ ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಬಹುದು. | ☐ |
| `reg.tab.register` | Register | रजिस्टर करें | ನೋಂದಣಿ ಮಾಡಿ | ☐ |
| `reg.tab.signIn` | Sign in | साइन इन | ಸೈನ್ ಇನ್ | ☐ |
| `reg.tabs` | Sign in or register | साइन इन या रजिस्टर | ಸೈನ್ ಇನ್ ಅಥವಾ ನೋಂದಣಿ | ☐ |
| `reg.title` | Register as a {role} | {role} के रूप में रजिस्टर करें | {role} ಆಗಿ ನೋಂದಣಿ ಮಾಡಿ | ☐ |
| `reg.type.bakery` | Bakery | बेकरी | ಬೇಕರಿ | ☐ |
| `reg.type.cafe` | Café | कैफ़े | ಕೆಫೆ | ☐ |
| `reg.type.caterer` | Caterer | कैटरर | ಕ್ಯಾಟರರ್ | ☐ |
| `reg.type.cloud_kitchen` | Cloud kitchen | क्लाउड किचन | ಕ್ಲೌಡ್ ಕಿಚನ್ | ☐ |
| `reg.type.hotel` | Hotel | होटल | ಹೋಟೆಲ್ | ☐ |
| `reg.type.other` | Other | अन्य | ಇತರೆ | ☐ |
| `reg.type.restaurant` | Restaurant | रेस्तरां | ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `reg.type.section8` | Section 8 company | धारा 8 कंपनी | ಸೆಕ್ಷನ್ 8 ಕಂಪನಿ | ☐ |
| `reg.type.society` | Registered society | पंजीकृत सोसाइटी | ನೋಂದಾಯಿತ ಸಂಘ | ☐ |
| `reg.type.sweet_shop` | Sweet shop | मिठाई की दुकान | ಸಿಹಿ ಅಂಗಡಿ | ☐ |
| `reg.type.trust` | Charitable trust | चैरिटेबल ट्रस्ट | ಚಾರಿಟಬಲ್ ಟ್ರಸ್ಟ್ | ☐ |
| `reg.verifyCreate` | Verify and create account | सत्यापित करें और खाता बनाएँ | ಪರಿಶೀಲಿಸಿ ಖಾತೆ ರಚಿಸಿ | ☐ |
| `reg.yes` | Yes | हाँ | ಹೌದು | ☐ |

## report

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `report.button` | Report a problem | समस्या बताएँ | ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ | ☐ |
| `report.details` | What happened? (optional) | क्या हुआ? (वैकल्पिक) | ಏನಾಯಿತು? (ಐಚ್ಛಿಕ) | ☐ |
| `report.photo` | Add a photo (optional, JPG/PNG/WebP, under 3 MB) | फ़ोटो जोड़ें (वैकल्पिक, JPG/PNG/WebP, 3 MB से कम) | ಫೋಟೋ ಸೇರಿಸಿ (ಐಚ್ಛಿಕ, JPG/PNG/WebP, 3 MB ಗಿಂತ ಕಡಿಮೆ) | ☐ |
| `report.reason` | Reason | कारण | ಕಾರಣ | ☐ |
| `report.reason.food_safety` | Food safety | खाने की सुरक्षा | ಆಹಾರ ಸುರಕ್ಷತೆ | ☐ |
| `report.reason.other` | Other | अन्य | ಇತರೆ | ☐ |
| `report.reason.rude_behaviour` | Rude behaviour | बदतमीज़ी | ಅಸಭ್ಯ ವರ್ತನೆ | ☐ |
| `report.reason.wrong_item` | Wrong item | गलत सामान | ತಪ್ಪು ವಸ್ತು | ☐ |
| `report.sent` | Report sent. Our team will review it. | रिपोर्ट भेज दी गई। हमारी टीम इसे देखेगी। | ವರದಿ ಕಳುಹಿಸಲಾಗಿದೆ. ನಮ್ಮ ತಂಡ ಪರಿಶೀಲಿಸುತ್ತದೆ. | ☐ |
| `report.submit` | Send report | रिपोर्ट भेजें | ವರದಿ ಕಳುಹಿಸಿ | ☐ |
| `report.title` | Report a problem | समस्या बताएँ | ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ | ☐ |

## rerr

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `rerr.account_busy` | Finish or cancel what is still open before closing the account. | खाता बंद करने से पहले जो खुला है उसे पूरा या रद्द करें। | ಖಾತೆ ಮುಚ್ಚುವ ಮೊದಲು ತೆರೆದಿರುವುದನ್ನು ಮುಗಿಸಿ ಅಥವಾ ರದ್ದುಮಾಡಿ. | ☐ |
| `rerr.account_suspended` | Your account is suspended. | आपका खाता निलंबित है। | ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಅಮಾನತು ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.action_invalid` | Unknown action. | यह कार्रवाई पहचानी नहीं गई। | ಈ ಕ್ರಿಯೆ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.active_cap` | You can have at most {max} active reservations. | आपके अधिकतम {max} सक्रिय आरक्षण हो सकते हैं। | ನೀವು ಗರಿಷ್ಠ {max} ಸಕ್ರಿಯ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳನ್ನು ಹೊಂದಬಹುದು. | ☐ |
| `rerr.admin_off` | Admin sign-in is switched off on this site. Set an ADMIN_PASSCODE of at least 8 characters in the hosting settings. | इस साइट पर एडमिन साइन-इन बंद है। होस्टिंग सेटिंग में कम से कम 8 अक्षरों का ADMIN_PASSCODE सेट करें। | ಈ ಸೈಟ್‌ನಲ್ಲಿ ನಿರ್ವಾಹಕ ಸೈನ್-ಇನ್ ಆಫ್ ಆಗಿದೆ. ಹೋಸ್ಟಿಂಗ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳ ADMIN_PASSCODE ಹೊಂದಿಸಿ. | ☐ |
| `rerr.admin_passcode` | Enter the admin passcode. | एडमिन पासकोड डालें। | ನಿರ್ವಾಹಕ ಪಾಸ್‌ಕೋಡ್ ನಮೂದಿಸಿ. | ☐ |
| `rerr.admin_passcode_wrong` | Wrong admin passcode. | एडमिन पासकोड गलत है। | ನಿರ್ವಾಹಕ ಪಾಸ್‌ಕೋಡ್ ತಪ್ಪಾಗಿದೆ. | ☐ |
| `rerr.already_approved` | Already approved. | पहले ही स्वीकृत हो चुका है। | ಈಗಾಗಲೇ ಅನುಮೋದನೆಯಾಗಿದೆ. | ☐ |
| `rerr.already_logged` | A distribution log was already filed for this donation. | इस दान के लिए वितरण का रिकॉर्ड पहले ही दर्ज हो चुका है। | ಈ ದಾನಕ್ಕೆ ವಿತರಣೆಯ ದಾಖಲೆ ಈಗಾಗಲೇ ಸಲ್ಲಿಸಲಾಗಿದೆ. | ☐ |
| `rerr.already_member` | This account already belongs to a vendor organization. | यह खाता पहले से ही किसी विक्रेता संगठन का हिस्सा है। | ಈ ಖಾತೆ ಈಗಾಗಲೇ ಒಂದು ವ್ಯಾಪಾರಿ ಸಂಸ್ಥೆಯ ಭಾಗವಾಗಿದೆ. | ☐ |
| `rerr.already_referred` | You've already used a referral code. | आप पहले ही एक रेफ़रल कोड इस्तेमाल कर चुके हैं। | ನೀವು ಈಗಾಗಲೇ ಒಂದು ರೆಫರಲ್ ಕೋಡ್ ಬಳಸಿದ್ದೀರಿ. | ☐ |
| `rerr.already_registered` | You already have an account with this number. Sign in instead. | इस नंबर से आपका खाता पहले से है। इसके बजाय साइन इन करें। | ಈ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಬಳಿ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ. ಬದಲಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `rerr.already_reported` | You've already reported this; we're looking into it. | आप यह पहले ही रिपोर्ट कर चुके हैं; हम इसे देख रहे हैं। | ನೀವು ಇದನ್ನು ಈಗಾಗಲೇ ವರದಿ ಮಾಡಿದ್ದೀರಿ; ನಾವು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇವೆ. | ☐ |
| `rerr.already_resolved` | This report was already {status}. | यह रिपोर्ट पहले ही {status} हो चुकी है। | ಈ ವರದಿ ಈಗಾಗಲೇ {status} ಆಗಿದೆ. | ☐ |
| `rerr.already_reviewed` | You've already rated this order. | आप इस ऑर्डर को पहले ही रेटिंग दे चुके हैं। | ನೀವು ಈ ಆರ್ಡರ್‌ಗೆ ಈಗಾಗಲೇ ರೇಟಿಂಗ್ ನೀಡಿದ್ದೀರಿ. | ☐ |
| `rerr.approval_blocked` | The automatic checks found {count} problem(s). Open the registration, and to approve anyway write the reason. | स्वचालित जाँच में {count} समस्या मिली। पंजीकरण खोलें, और फिर भी मंज़ूरी देने के लिए कारण लिखें। | ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆಯಲ್ಲಿ {count} ಸಮಸ್ಯೆ ಕಂಡುಬಂದಿದೆ. ನೋಂದಣಿಯನ್ನು ತೆರೆಯಿರಿ, ಆದರೂ ಅನುಮೋದಿಸಲು ಕಾರಣ ಬರೆಯಿರಿ. | ☐ |
| `rerr.approval_required` | Your NGO verification is {status}. Only approved NGOs can claim. | आपका NGO सत्यापन {status} है। केवल स्वीकृत NGO ही क्लेम कर सकते हैं। | ನಿಮ್ಮ NGO ಪರಿಶೀಲನೆ {status} ಆಗಿದೆ. ಅನುಮೋದಿತ NGO ಗಳು ಮಾತ್ರ ಕ್ಲೈಮ್ ಮಾಡಬಹುದು. | ☐ |
| `rerr.approval_required_vendor` | Your vendor application is {status}. Only approved vendors can do this. | आपका विक्रेता आवेदन {status} है। यह केवल स्वीकृत विक्रेता कर सकते हैं। | ನಿಮ್ಮ ಮಾರಾಟಗಾರ ಅರ್ಜಿ {status} ಆಗಿದೆ. ಅನುಮೋದಿತ ಮಾರಾಟಗಾರರು ಮಾತ್ರ ಇದನ್ನು ಮಾಡಬಹುದು. | ☐ |
| `rerr.area_required` | Choose the area. | इलाका चुनें। | ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ. | ☐ |
| `rerr.attachments_many` | Share at most {max} files at a time. | एक बार में अधिकतम {max} फ़ाइलें साझा करें। | ಒಮ್ಮೆಗೆ ಗರಿಷ್ಠ {max} ಫೈಲ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ. | ☐ |
| `rerr.bad_event` | Missing delivery id. | डिलीवरी आईडी नहीं मिली। | ಡೆಲಿವರಿ ಐಡಿ ಇಲ್ಲ. | ☐ |
| `rerr.bad_event_unknown_delivery_status` | Unknown delivery status. | डिलीवरी की स्थिति पहचानी नहीं गई। | ಡೆಲಿವರಿ ಸ್ಥಿತಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.bad_json` | Invalid request body. | अनुरोध का रूप सही नहीं है। | ವಿನಂತಿಯ ರೂಪ ಸರಿಯಾಗಿಲ್ಲ. | ☐ |
| `rerr.bad_signature` | Payment signature could not be verified. | भुगतान के हस्ताक्षर की जाँच नहीं हो सकी। | ಪಾವತಿಯ ಸಹಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.bad_transition` | This delivery is already finished. | यह डिलीवरी पहले ही पूरी हो चुकी है। | ಈ ಡೆಲಿವರಿ ಈಗಾಗಲೇ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.bad_transition_batch_schedule` | Batch is {status}; only claimed batches can be scheduled. | बैच {status} है; केवल क्लेम किए गए बैच का समय तय किया जा सकता है। | ಬ್ಯಾಚ್ {status} ಆಗಿದೆ; ಕ್ಲೈಮ್ ಮಾಡಿದ ಬ್ಯಾಚ್‌ಗಳಿಗೆ ಮಾತ್ರ ಸಮಯ ನಿಗದಿ ಮಾಡಬಹುದು. | ☐ |
| `rerr.bad_transition_batch_status` | Batch is {status}. | बैच {status} है। | ಬ್ಯಾಚ್ {status} ಆಗಿದೆ. | ☐ |
| `rerr.bad_transition_cancel_listing` | A {status} listing cannot be cancelled. | {status} लिस्टिंग को रद्द नहीं किया जा सकता। | {status} ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ರದ್ದು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.bad_transition_donation_delivery` | This donation is {status}; delivery can be requested while it is claimed. | यह दान {status} है; डिलीवरी तभी माँगी जा सकती है जब यह क्लेम किया हुआ हो। | ಈ ದಾನ {status} ಆಗಿದೆ; ಕ್ಲೈಮ್ ಆಗಿರುವಾಗ ಮಾತ್ರ ಡೆಲಿವರಿ ವಿನಂತಿಸಬಹುದು. | ☐ |
| `rerr.bad_transition_listing_not_paused` | Listing is not paused. | लिस्टिंग रुकी हुई नहीं है। | ಲಿಸ್ಟಿಂಗ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಿಲ್ಲ. | ☐ |
| `rerr.bad_transition_mark_ready` | Order is {status}; only Reserved orders can be marked Ready. | ऑर्डर {status} है; केवल आरक्षित ऑर्डर को तैयार चिह्नित किया जा सकता है। | ಆರ್ಡರ್ {status} ಆಗಿದೆ; ಕಾಯ್ದಿರಿಸಿದ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ಸಿದ್ಧ ಎಂದು ಗುರುತಿಸಬಹುದು. | ☐ |
| `rerr.bad_transition_order_cancel` | This order is {status} and can't be cancelled. | यह ऑर्डर {status} है और रद्द नहीं किया जा सकता। | ಈ ಆರ್ಡರ್ {status} ಆಗಿದೆ ಮತ್ತು ರದ್ದು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.bad_transition_order_no_longer` | This order is no longer waiting for pickup. | यह ऑर्डर अब पिकअप के इंतज़ार में नहीं है। | ಈ ಆರ್ಡರ್ ಇನ್ನು ಪಿಕಪ್‌ಗಾಗಿ ಕಾಯುತ್ತಿಲ್ಲ. | ☐ |
| `rerr.bad_transition_pause` | Cannot pause a {status} listing. | {status} लिस्टिंग को रोका नहीं जा सकता। | {status} ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ನಿಲ್ಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.bad_transition_rider_already_has` | The rider already has the food; it can't be cancelled now. | राइडर के पास खाना पहुँच चुका है; अब इसे रद्द नहीं किया जा सकता। | ರೈಡರ್ ಬಳಿ ಆಹಾರ ಈಗಾಗಲೇ ಇದೆ; ಈಗ ರದ್ದು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.cap_invalid` | Choose a whole number from {min} to 50. | {min} से 50 के बीच की पूरी संख्या चुनें। | {min} ರಿಂದ 50 ನಡುವಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.capacity_required` | Enter collection capacity. | संग्रह की क्षमता लिखें। | ಸಂಗ್ರಹ ಸಾಮರ್ಥ್ಯವನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.category_invalid` | Choose a category. | एक श्रेणी चुनें। | ಒಂದು ವರ್ಗವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.centre_invalid` | Enter the name of the centre or place where food was served. | उस केंद्र या जगह का नाम लिखें जहाँ खाना परोसा गया। | ಆಹಾರ ಬಡಿಸಿದ ಕೇಂದ್ರ ಅಥವಾ ಸ್ಥಳದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.code_exhausted` | Could not allocate a pickup code. Try again. | पिकअप कोड नहीं बन सका। फिर से कोशिश करें। | ಪಿಕಪ್ ಕೋಡ್ ಸಿಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.code_format` | Enter the 4-digit code. | 4 अंकों का कोड लिखें। | 4 ಅಂಕಿಗಳ ಕೋಡ್ ನಮೂದಿಸಿ. | ☐ |
| `rerr.code_invalid` | Enter the referral code your friend shared. | आपके दोस्त का दिया रेफ़रल कोड लिखें। | ನಿಮ್ಮ ಸ್ನೇಹಿತ ಹಂಚಿಕೊಂಡ ರೆಫರಲ್ ಕೋಡ್ ನಮೂದಿಸಿ. | ☐ |
| `rerr.code_mismatch` | Collection code does not match this batch. | संग्रह कोड इस बैच से मेल नहीं खाता। | ಸಂಗ್ರಹ ಕೋಡ್ ಈ ಬ್ಯಾಚ್‌ಗೆ ಹೊಂದುತ್ತಿಲ್ಲ. | ☐ |
| `rerr.code_not_found` | No order with this code at your outlet. | आपके आउटलेट पर इस कोड वाला कोई ऑर्डर नहीं है। | ನಿಮ್ಮ ಔಟ್‌ಲೆಟ್‌ನಲ್ಲಿ ಈ ಕೋಡ್‌ನ ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ. | ☐ |
| `rerr.code_required` | Scan the QR or enter the 4-digit code. | QR स्कैन करें या 4 अंकों का कोड लिखें। | QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ 4 ಅಂಕಿಗಳ ಕೋಡ್ ನಮೂದಿಸಿ. | ☐ |
| `rerr.code_unknown` | That referral code doesn't exist. Check it and try again. | यह रेफ़रल कोड मौजूद नहीं है। जाँचकर फिर कोशिश करें। | ಈ ರೆಫರಲ್ ಕೋಡ್ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ. ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.code_unknown_referral_code_doesn` | That referral code doesn't exist. | यह रेफ़रल कोड मौजूद नहीं है। | ಈ ರೆಫರಲ್ ಕೋಡ್ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ. | ☐ |
| `rerr.code_used` | {ref} was already collected; codes work once. | {ref} पहले ही ले लिया गया है; कोड केवल एक बार काम करता है। | {ref} ಈಗಾಗಲೇ ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ; ಕೋಡ್ ಒಮ್ಮೆ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ. | ☐ |
| `rerr.colors_invalid` | Brand colours must look like #a1b2c3 (up to {max}). | ब्रांड के रंग #a1b2c3 जैसे होने चाहिए (अधिकतम {max})। | ಬ್ರ್ಯಾಂಡ್ ಬಣ್ಣಗಳು #a1b2c3 ರೀತಿ ಇರಬೇಕು (ಗರಿಷ್ಠ {max}). | ☐ |
| `rerr.confirm_word` | Type {word} to confirm. | पक्का करने के लिए {word} लिखें। | ದೃಢೀಕರಿಸಲು {word} ಎಂದು ಟೈಪ್ ಮಾಡಿ. | ☐ |
| `rerr.contact_invalid` | Enter a 10-digit mobile number or an email address. | 10 अंकों का मोबाइल नंबर या ईमेल पता लिखें। | 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ. | ☐ |
| `rerr.credit_insufficient` | Not enough credit. | क्रेडिट पर्याप्त नहीं है। | ಕ್ರೆಡಿಟ್ ಸಾಕಾಗುತ್ತಿಲ್ಲ. | ☐ |
| `rerr.darpan_invalid` | An NGO Darpan ID looks like KA/2019/0123456. | NGO दर्पण आईडी ऐसी दिखती है: KA/2019/0123456। | NGO ದರ್ಪಣ್ ಐಡಿ ಹೀಗಿರುತ್ತದೆ: KA/2019/0123456. | ☐ |
| `rerr.date_invalid` | Choose a valid start date. | सही शुरुआत की तारीख चुनें। | ಸರಿಯಾದ ಆರಂಭ ದಿನಾಂಕವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.date_invalid_choose_valid_end` | Choose a valid end date. | सही अंतिम तारीख चुनें। | ಸರಿಯಾದ ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.days_invalid` | Choose between 1 and 365 days. | 1 से 365 दिन के बीच चुनें। | 1 ರಿಂದ 365 ದಿನಗಳ ನಡುವೆ ಆರಿಸಿ. | ☐ |
| `rerr.days_required` | Choose at least one day of the week. | कम से कम एक दिन चुनें। | ಕನಿಷ್ಠ ಒಂದು ದಿನ ಆರಿಸಿ. | ☐ |
| `rerr.declaration_required` | Confirm the food-safety declaration to publish. | प्रकाशित करने के लिए खाद्य सुरक्षा घोषणा की पुष्टि करें। | ಪ್ರಕಟಿಸಲು ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆಯನ್ನು ದೃಢೀಕರಿಸಿ. | ☐ |
| `rerr.declaration_required_re_confirm_food` | Re-confirm the food-safety declaration to save changes. | बदलाव सहेजने के लिए खाद्य सुरक्षा घोषणा की फिर से पुष्टि करें। | ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆಯನ್ನು ಮತ್ತೆ ದೃಢೀಕರಿಸಿ. | ☐ |
| `rerr.delivery_active` | A delivery is already in progress for this donation. | इस दान की डिलीवरी पहले से चल रही है। | ಈ ದಾನಕ್ಕೆ ಡೆಲಿವರಿ ಈಗಾಗಲೇ ಪ್ರಗತಿಯಲ್ಲಿದೆ. | ☐ |
| `rerr.details_required` | Say what details you need. | बताएँ कि आपको कौन-सी जानकारी चाहिए। | ನಿಮಗೆ ಯಾವ ವಿವರ ಬೇಕೆಂದು ತಿಳಿಸಿ. | ☐ |
| `rerr.device_required` | Device id required. | डिवाइस आईडी ज़रूरी है। | ಸಾಧನ ಐಡಿ ಅಗತ್ಯ. | ☐ |
| `rerr.device_used` | This device has already redeemed a referral. | इस डिवाइस से रेफ़रल पहले ही इस्तेमाल हो चुका है। | ಈ ಸಾಧನದಿಂದ ರೆಫರಲ್ ಈಗಾಗಲೇ ಬಳಕೆಯಾಗಿದೆ. | ☐ |
| `rerr.diet_required` | Choose Vegetarian or Non-vegetarian. | शाकाहारी या मांसाहारी चुनें। | ಸಸ್ಯಾಹಾರಿ ಅಥವಾ ಮಾಂಸಾಹಾರಿ ಆರಿಸಿ. | ☐ |
| `rerr.discount_too_large` | The platform caps discounts at {pct}% off (minimum ₹{min} for ₹{original}). | प्लेटफ़ॉर्म छूट को {pct}% तक सीमित रखता है (₹{original} के लिए कम से कम ₹{min})। | ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ರಿಯಾಯಿತಿಯನ್ನು {pct}% ಗೆ ಮಿತಿಗೊಳಿಸುತ್ತದೆ (₹{original} ಗೆ ಕನಿಷ್ಠ ₹{min}). | ☐ |
| `rerr.discount_too_small` | Rescue price must be at least 30% below the original (max ₹{max} for ₹{original}). | बचाव की कीमत मूल कीमत से कम से कम 30% कम होनी चाहिए (₹{original} के लिए अधिकतम ₹{max})। | ರಕ್ಷಣಾ ಬೆಲೆ ಮೂಲ ಬೆಲೆಗಿಂತ ಕನಿಷ್ಠ 30% ಕಡಿಮೆ ಇರಬೇಕು (₹{original} ಗೆ ಗರಿಷ್ಠ ₹{max}). | ☐ |
| `rerr.docs_required` | Upload your registration document. | अपना पंजीकरण दस्तावेज़ अपलोड करें। | ನಿಮ್ಮ ನೋಂದಣಿ ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. | ☐ |
| `rerr.edit_empty` | Give the replacement text. | बदलने के लिए नया पाठ लिखें। | ಬದಲಿಸಲು ಹೊಸ ಪಠ್ಯವನ್ನು ನೀಡಿ. | ☐ |
| `rerr.edit_unsupported` | A business profile can't be edited from here; warn or suspend instead. | व्यवसाय की प्रोफ़ाइल यहाँ से नहीं बदली जा सकती; इसके बजाय चेतावनी दें या खाता निलंबित करें। | ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ಅನ್ನು ಇಲ್ಲಿಂದ ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ; ಬದಲಿಗೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ ಅಥವಾ ಅಮಾನತು ಮಾಡಿ. | ☐ |
| `rerr.eightyg_incomplete` | Enter both the 80G number and the date it is valid until, or leave both empty. | 80G नंबर और उसकी वैधता की तारीख दोनों लिखें, या दोनों खाली छोड़ दें। | 80G ಸಂಖ್ಯೆ ಮತ್ತು ಅದು ಮಾನ್ಯವಾಗಿರುವ ದಿನಾಂಕ ಎರಡನ್ನೂ ನಮೂದಿಸಿ, ಅಥವಾ ಎರಡನ್ನೂ ಖಾಲಿ ಬಿಡಿ. | ☐ |
| `rerr.eightyg_invalid` | Enter a valid 80G number and a valid-until date. | सही 80G नंबर और सही वैधता की तारीख लिखें। | ಸರಿಯಾದ 80G ಸಂಖ್ಯೆ ಮತ್ತು ಸರಿಯಾದ ಮಾನ್ಯತೆಯ ದಿನಾಂಕ ನಮೂದಿಸಿ. | ☐ |
| `rerr.email_invalid` | Enter a valid email address. | सही ईमेल पता दर्ज करें। | ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ. | ☐ |
| `rerr.eta_invalid` | Choose between 0 and {max} minutes. | 0 से {max} मिनट के बीच चुनें। | 0 ರಿಂದ {max} ನಿಮಿಷಗಳ ನಡುವೆ ಆರಿಸಿ. | ☐ |
| `rerr.expired` | The collection deadline has passed. | संग्रह की समय-सीमा निकल चुकी है। | ಸಂಗ್ರಹದ ಕೊನೆಯ ಸಮಯ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.expired_collection_deadline_has` | Collection deadline has passed. | संग्रह की समय-सीमा निकल चुकी है। | ಸಂಗ್ರಹದ ಕೊನೆಯ ಸಮಯ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.f.address` | Address | पता | ವಿಳಾಸ | ☐ |
| `rerr.f.businessName` | Business name | व्यवसाय का नाम | ವ್ಯಾಪಾರದ ಹೆಸರು | ☐ |
| `rerr.f.contactName` | Contact name | संपर्क व्यक्ति का नाम | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿಯ ಹೆಸರು | ☐ |
| `rerr.f.contactPerson` | Contact person | संपर्क व्यक्ति | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ | ☐ |
| `rerr.f.fssaiNumber` | FSSAI number | FSSAI नंबर | FSSAI ಸಂಖ್ಯೆ | ☐ |
| `rerr.f.handlingArrangements` | Food handling arrangements | खाना संभालने की व्यवस्था | ಆಹಾರ ನಿರ್ವಹಣೆಯ ವ್ಯವಸ್ಥೆ | ☐ |
| `rerr.f.hours` | Hours | समय | ಸಮಯ | ☐ |
| `rerr.f.name` | Name | नाम | ಹೆಸರು | ☐ |
| `rerr.f.neighbourhood` | Neighbourhood | इलाका | ಪ್ರದೇಶ | ☐ |
| `rerr.f.operatingHours` | Operating hours | काम के घंटे | ಕಾರ್ಯನಿರ್ವಹಣೆಯ ಸಮಯ | ☐ |
| `rerr.f.orgName` | Organisation name | संस्था का नाम | ಸಂಸ್ಥೆಯ ಹೆಸರು | ☐ |
| `rerr.f.payoutUpi` | Payout UPI | भुगतान के लिए UPI | ಪಾವತಿಗಾಗಿ UPI | ☐ |
| `rerr.f.phone` | Phone | फ़ोन | ಫೋನ್ | ☐ |
| `rerr.feature_off` | Referrals are switched off. | रेफ़रल अभी बंद हैं। | ರೆಫರಲ್‌ಗಳನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_auto_markdown_switched` | Auto-markdown is switched off by the platform. | ऑटो-मार्कडाउन को प्लेटफ़ॉर्म ने बंद किया हुआ है। | ಆಟೋ-ಮಾರ್ಕ್‌ಡೌನ್ ಅನ್ನು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಆಫ್ ಮಾಡಿದೆ. | ☐ |
| `rerr.feature_off_charity_priority_window` | The charity priority window is switched off. | संस्थाओं के लिए प्राथमिकता वाली अवधि अभी बंद है। | ದಾನ ಸಂಸ್ಥೆಗಳ ಆದ್ಯತಾ ಅವಧಿಯನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_delivery_hand_off` | Delivery hand-off is switched off. | डिलीवरी हैंड-ऑफ़ अभी बंद है। | ಡೆಲಿವರಿ ಹಸ್ತಾಂತರವನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_distribution_logs_are` | Distribution logs are switched off. | वितरण लॉग अभी बंद हैं। | ವಿತರಣಾ ಲಾಗ್‌ಗಳನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_donation_receipts_are` | Donation receipts are switched off. | दान की रसीदें अभी बंद हैं। | ದಾನದ ರಸೀದಿಗಳನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_impact_certificates_are` | Impact certificates are switched off. | इम्पैक्ट सर्टिफ़िकेट अभी बंद हैं। | ಪರಿಣಾಮ ಪ್ರಮಾಣಪತ್ರಗಳನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_live_eta_switched` | Live ETA is switched off. | लाइव ETA अभी बंद है। | ಲೈವ್ ETA ಅನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_moderation_switched_off` | Moderation is switched off. | मॉडरेशन अभी बंद है। | ಮಾಡರೇಶನ್ ಅನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_multiple_outlets_staff` | Multiple outlets and staff accounts are switched off. | एक से ज़्यादा आउटलेट और स्टाफ़ खाते अभी बंद हैं। | ಹಲವು ಔಟ್‌ಲೆಟ್‌ಗಳು ಮತ್ತು ಸಿಬ್ಬಂದಿ ಖಾತೆಗಳನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.feature_off_platform_settings_screen` | The platform settings screen is switched off. | प्लेटफ़ॉर्म सेटिंग्स की स्क्रीन अभी बंद है। | ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸೆಟ್ಟಿಂಗ್ಸ್ ಪರದೆಯನ್ನು ಸದ್ಯ ಆಫ್ ಮಾಡಲಾಗಿದೆ. | ☐ |
| `rerr.field_invalid` | {label} cannot contain a dot. | {label} में बिंदु (·) नहीं हो सकता। | {label} ನಲ್ಲಿ ಚುಕ್ಕೆ (·) ಇರಬಾರದು. | ☐ |
| `rerr.field_long` | {label} is too long (max {max}). | {label} बहुत लंबा है (अधिकतम {max})। | {label} ತುಂಬಾ ಉದ್ದವಾಗಿದೆ (ಗರಿಷ್ಠ {max}). | ☐ |
| `rerr.field_required` | {label} is required. | {label} ज़रूरी है। | {label} ಅಗತ್ಯ. | ☐ |
| `rerr.field_short` | {label} is too short. | {label} बहुत छोटा है। | {label} ತುಂಬಾ ಚಿಕ್ಕದಾಗಿದೆ. | ☐ |
| `rerr.file_invalid` | Use a file you uploaded yourself. | अपनी अपलोड की हुई फ़ाइल ही इस्तेमाल करें। | ನೀವೇ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೈಲ್ ಬಳಸಿ. | ☐ |
| `rerr.file_required` | Choose a file. | एक फ़ाइल चुनें। | ಒಂದು ಫೈಲ್ ಆರಿಸಿ. | ☐ |
| `rerr.file_too_large` | Files must be under 3 MB. | फ़ाइलें 3 MB से छोटी होनी चाहिए। | ಫೈಲ್‌ಗಳು 3 MB ಗಿಂತ ಚಿಕ್ಕದಾಗಿರಬೇಕು. | ☐ |
| `rerr.file_type` | Upload a JPG, PNG, WebP or PDF file. | JPG, PNG, WebP या PDF फ़ाइल अपलोड करें। | JPG, PNG, WebP ಅಥವಾ PDF ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. | ☐ |
| `rerr.forbidden` | Admins only. | केवल एडमिन के लिए। | ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ. | ☐ |
| `rerr.forbidden_account_cannot_do` | Your account cannot do this. | आपका खाता यह नहीं कर सकता। | ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಇದನ್ನು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.forbidden_admin_access_provisioned` | Admin access is provisioned, not self-selected. | एडमिन पहुँच अलग से दी जाती है, खुद नहीं चुनी जा सकती। | ನಿರ್ವಾಹಕ ಪ್ರವೇಶವನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ನೀಡಲಾಗುತ್ತದೆ; ನೀವೇ ಆರಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.forbidden_customers_only` | Customers only. | केवल ग्राहकों के लिए। | ಗ್ರಾಹಕರಿಗೆ ಮಾತ್ರ. | ☐ |
| `rerr.forbidden_demo_controls_are` | Demo controls are disabled. | डेमो कंट्रोल बंद हैं। | ಡೆಮೊ ನಿಯಂತ್ರಣಗಳು ಆಫ್ ಆಗಿವೆ. | ☐ |
| `rerr.forbidden_demo_sign_disabled` | Demo sign-in is disabled. | डेमो साइन-इन बंद है। | ಡೆಮೊ ಸೈನ್-ಇನ್ ಆಫ್ ಆಗಿದೆ. | ☐ |
| `rerr.forbidden_not_checkout` | Not your checkout. | यह आपका चेकआउट नहीं है। | ಇದು ನಿಮ್ಮ ಚೆಕ್‌ಔಟ್ ಅಲ್ಲ. | ☐ |
| `rerr.forbidden_not_listing` | Not your listing. | यह आपकी लिस्टिंग नहीं है। | ಇದು ನಿಮ್ಮ ಲಿಸ್ಟಿಂಗ್ ಅಲ್ಲ. | ☐ |
| `rerr.forbidden_only_available_demo` | Only available in demo mode. | यह केवल डेमो मोड में उपलब्ध है। | ಇದು ಡೆಮೊ ಮೋಡ್‌ನಲ್ಲಿ ಮಾತ್ರ ಲಭ್ಯ. | ☐ |
| `rerr.forbidden_only_demo_admin` | Only the demo admin can reset data. | केवल डेमो एडमिन डेटा रीसेट कर सकता है। | ಡೆಮೊ ನಿರ್ವಾಹಕರು ಮಾತ್ರ ಡೇಟಾ ಮರುಹೊಂದಿಸಬಹುದು. | ☐ |
| `rerr.forbidden_role` | Receipts are visible to the owner and managers. | रसीदें केवल मालिक और मैनेजर देख सकते हैं। | ರಸೀದಿಗಳನ್ನು ಮಾಲೀಕರು ಮತ್ತು ಮ್ಯಾನೇಜರ್‌ಗಳು ಮಾತ್ರ ನೋಡಬಹುದು. | ☐ |
| `rerr.forbidden_role_ask_manager` | Your {role} role can't do this. Ask the owner or a manager. | आपकी {role} भूमिका यह नहीं कर सकती। मालिक या मैनेजर से कहें। | ನಿಮ್ಮ {role} ಪಾತ್ರದಿಂದ ಇದನ್ನು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ಮಾಲೀಕರನ್ನು ಅಥವಾ ಮ್ಯಾನೇಜರ್ ಅವರನ್ನು ಕೇಳಿ. | ☐ |
| `rerr.forbidden_role_ask_owner` | Your {role} role can't do this. Ask the owner. | आपकी {role} भूमिका यह नहीं कर सकती। मालिक से कहें। | ನಿಮ್ಮ {role} ಪಾತ್ರದಿಂದ ಇದನ್ನು ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ಮಾಲೀಕರನ್ನು ಕೇಳಿ. | ☐ |
| `rerr.forbidden_role_managers_only_remove` | Managers can only remove staff. | मैनेजर केवल स्टाफ़ को हटा सकते हैं। | ಮ್ಯಾನೇಜರ್‌ಗಳು ಸಿಬ್ಬಂದಿಯನ್ನು ಮಾತ್ರ ತೆಗೆದುಹಾಕಬಹುದು. | ☐ |
| `rerr.forbidden_role_only_owner_invite` | Only the owner can invite a manager. | मैनेजर को केवल मालिक ही आमंत्रित कर सकता है। | ಮ್ಯಾನೇಜರ್ ಅವರನ್ನು ಮಾಲೀಕರು ಮಾತ್ರ ಆಹ್ವಾನಿಸಬಹುದು. | ☐ |
| `rerr.forbidden_role_owner_s_role` | The owner's role can't be changed. | मालिक की भूमिका बदली नहीं जा सकती। | ಮಾಲೀಕರ ಪಾತ್ರವನ್ನು ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.forbidden_role_owner_t_removed` | The owner can't be removed. | मालिक को हटाया नहीं जा सकता। | ಮಾಲೀಕರನ್ನು ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.forbidden_skip_only_available` | Skip is only available in demo mode. | स्किप केवल डेमो मोड में उपलब्ध है। | ಸ್ಕಿಪ್ ಡೆಮೊ ಮೋಡ್‌ನಲ್ಲಿ ಮಾತ್ರ ಲಭ್ಯ. | ☐ |
| `rerr.fssai_invalid` | An FSSAI licence number has 14 digits. | FSSAI लाइसेंस नंबर में 14 अंक होते हैं। | FSSAI ಪರವಾನಗಿ ಸಂಖ್ಯೆಗೆ 14 ಅಂಕೆಗಳಿರುತ್ತವೆ. | ☐ |
| `rerr.gateway_unavailable` | Payment is not available right now. Nothing was charged. Please try again in a moment. | अभी भुगतान उपलब्ध नहीं है। कुछ भी नहीं कटा। कृपया थोड़ी देर में फिर कोशिश करें। | ಈಗ ಪಾವತಿ ಲಭ್ಯವಿಲ್ಲ. ಏನೂ ಕಡಿತವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.google_conflict` | This Google account is linked to another account. | यह Google खाता किसी दूसरे खाते से जुड़ा है। | ಈ Google ಖಾತೆ ಬೇರೊಂದು ಖಾತೆಗೆ ಜೋಡಿಸಲಾಗಿದೆ. | ☐ |
| `rerr.google_expired` | Your Google sign-in timed out. Start again with Google. | आपका Google साइन-इन समय पर पूरा नहीं हुआ। Google से फिर शुरू करें। | ನಿಮ್ಮ Google ಸೈನ್-ಇನ್ ಸಮಯ ಮೀರಿತು. Google ನಿಂದ ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ. | ☐ |
| `rerr.gstin_invalid` | GSTIN must be 15 characters, like 29ABCDE1234F1Z5. | GSTIN 15 अक्षरों का होना चाहिए, जैसे 29ABCDE1234F1Z5। | GSTIN 15 ಅಕ್ಷರಗಳಾಗಿರಬೇಕು, ಉದಾ 29ABCDE1234F1Z5. | ☐ |
| `rerr.head_phone_invalid` | Enter the head of the organisation's 10-digit mobile number. | संगठन के प्रमुख का 10 अंकों का मोबाइल नंबर दर्ज करें। | ಸಂಸ್ಥೆಯ ಮುಖ್ಯಸ್ಥರ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. | ☐ |
| `rerr.hidden_by_admin` | This listing was hidden by an administrator and can't be resumed. | इस लिस्टिंग को एडमिन ने छिपा दिया है, इसे फिर से शुरू नहीं किया जा सकता। | ಈ ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ನಿರ್ವಾಹಕರು ಮರೆಮಾಡಿದ್ದಾರೆ; ಇದನ್ನು ಮತ್ತೆ ಆರಂಭಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.hold_open` | Internal: hold still open at window end. | आंतरिक त्रुटि: समय खत्म होने पर भी होल्ड खुला है। | ಆಂತರಿಕ ದೋಷ: ಸಮಯ ಮುಗಿದರೂ ಹೋಲ್ಡ್ ತೆರೆದಿದೆ. | ☐ |
| `rerr.hours_required` | Set the pickup end time first. | पहले पिकअप का अंतिम समय तय करें। | ಮೊದಲು ಪಿಕಪ್ ಕೊನೆಯ ಸಮಯವನ್ನು ಹೊಂದಿಸಿ. | ☐ |
| `rerr.hours_required_set_pickup_times` | Set the pickup times first. | पहले पिकअप का समय तय करें। | ಮೊದಲು ಪಿಕಪ್ ಸಮಯಗಳನ್ನು ಹೊಂದಿಸಿ. | ☐ |
| `rerr.image_invalid` | Image must be an https URL. | तस्वीर https लिंक होनी चाहिए। | ಚಿತ್ರವು https ಲಿಂಕ್ ಆಗಿರಬೇಕು. | ☐ |
| `rerr.insufficient_stock` | Not enough units left. | पर्याप्त यूनिट नहीं बची हैं। | ಸಾಕಷ್ಟು ಯೂನಿಟ್‌ಗಳು ಉಳಿದಿಲ್ಲ. | ☐ |
| `rerr.insufficient_stock_left` | Only {left} left. | केवल {left} बचे हैं। | ಕೇವಲ {left} ಉಳಿದಿವೆ. | ☐ |
| `rerr.insufficient_stock_sold_out` | Sold out. | खत्म हो गया। | ಮುಗಿದಿದೆ. | ☐ |
| `rerr.invite_expired` | This invite has expired. Ask for a new one. | यह आमंत्रण समाप्त हो चुका है। नया माँगें। | ಈ ಆಹ್ವಾನದ ಅವಧಿ ಮುಗಿದಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ. | ☐ |
| `rerr.invite_invalid` | This invite link isn't valid. | यह आमंत्रण लिंक सही नहीं है। | ಈ ಆಹ್ವಾನ ಲಿಂಕ್ ಸರಿಯಾಗಿಲ್ಲ. | ☐ |
| `rerr.invite_revoked` | This invite was cancelled. | यह आमंत्रण रद्द कर दिया गया था। | ಈ ಆಹ್ವಾನವನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. | ☐ |
| `rerr.invite_used` | This invite was already used. | यह आमंत्रण पहले ही इस्तेमाल हो चुका है। | ಈ ಆಹ್ವಾನ ಈಗಾಗಲೇ ಬಳಕೆಯಾಗಿದೆ. | ☐ |
| `rerr.invite_used_already_accepted_remove` | Already accepted; remove the member instead. | पहले ही स्वीकार हो चुका है; इसके बजाय सदस्य को हटाएँ। | ಈಗಾಗಲೇ ಸ್ವೀಕರಿಸಲಾಗಿದೆ; ಬದಲಿಗೆ ಸದಸ್ಯರನ್ನು ತೆಗೆದುಹಾಕಿ. | ☐ |
| `rerr.invite_wrong_number` | This invite was sent to a different mobile number. Sign in with that number. | यह आमंत्रण किसी दूसरे मोबाइल नंबर पर भेजा गया था। उसी नंबर से साइन इन करें। | ಈ ಆಹ್ವಾನವನ್ನು ಬೇರೆ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕಳುಹಿಸಲಾಗಿತ್ತು. ಆ ಸಂಖ್ಯೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `rerr.lead_invalid` | Publish between {min} and {max} minutes before the window opens. | विंडो खुलने से {min} से {max} मिनट पहले प्रकाशित करें। | ವಿಂಡೋ ತೆರೆಯುವ {min} ರಿಂದ {max} ನಿಮಿಷ ಮುಂಚೆ ಪ್ರಕಟಿಸಿ. | ☐ |
| `rerr.licence_expired` | The food licence has expired. Renew it before registering. | फ़ूड लाइसेंस की अवधि खत्म हो गई है। रजिस्टर करने से पहले उसका नवीनीकरण करें। | ಆಹಾರ ಪರವಾನಗಿ ಅವಧಿ ಮುಗಿದಿದೆ. ನೋಂದಣಿಗೆ ಮೊದಲು ನವೀಕರಿಸಿ. | ☐ |
| `rerr.links_invalid` | Links must start with http:// or https:// (up to {max}). | लिंक http:// या https:// से शुरू होने चाहिए (अधिकतम {max})। | ಲಿಂಕ್‌ಗಳು http:// ಅಥವಾ https:// ನಿಂದ ಶುರುವಾಗಬೇಕು (ಗರಿಷ್ಠ {max}). | ☐ |
| `rerr.location_not_accepted` | Only the number of minutes is accepted. Your location is never sent to us. | केवल मिनटों की संख्या ली जाती है। आपकी लोकेशन हमें कभी नहीं भेजी जाती। | ನಿಮಿಷಗಳ ಸಂಖ್ಯೆಯನ್ನು ಮಾತ್ರ ಸ್ವೀಕರಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಸ್ಥಳ ನಮಗೆ ಎಂದಿಗೂ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ. | ☐ |
| `rerr.logo_invalid` | Upload the logo as an image file. | लोगो को तस्वीर की फ़ाइल के रूप में अपलोड करें। | ಲೋಗೋವನ್ನು ಚಿತ್ರ ಫೈಲ್ ಆಗಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. | ☐ |
| `rerr.menu_few` | Add at least {min} menu items. | कम से कम {min} मेन्यू आइटम जोड़ें। | ಕನಿಷ್ಠ {min} ಮೆನು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ. | ☐ |
| `rerr.menu_many` | Add at most {max} menu items. | अधिकतम {max} मेन्यू आइटम जोड़ें। | ಗರಿಷ್ಠ {max} ಮೆನು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ. | ☐ |
| `rerr.method_invalid` | Choose a payment method. | भुगतान का तरीका चुनें। | ಪಾವತಿ ವಿಧಾನವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.mode_invalid` | Choose sign in or create account. | साइन इन या खाता बनाएँ चुनें। | ಸೈನ್ ಇನ್ ಅಥವಾ ಖಾತೆ ರಚಿಸಿ ಆಯ್ಕೆಮಾಡಿ. | ☐ |
| `rerr.month_future` | That month hasn't started yet. | वह महीना अभी शुरू नहीं हुआ है। | ಆ ತಿಂಗಳು ಇನ್ನೂ ಆರಂಭವಾಗಿಲ್ಲ. | ☐ |
| `rerr.month_invalid` | Choose a month like 2026-03. | 2026-03 जैसा कोई महीना चुनें। | 2026-03 ರಂತೆ ಒಂದು ತಿಂಗಳನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.name_required` | First time here? Enter your name to create your account. | पहली बार आए हैं? खाता बनाने के लिए अपना नाम लिखें। | ಮೊದಲ ಬಾರಿಯೇ? ಖಾತೆ ರಚಿಸಲು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.name_required_enter_name` | Enter your name. | अपना नाम लिखें। | ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.no_account` | No account with this number yet. Register first, then an admin verifies you. | इस नंबर से अभी कोई खाता नहीं है। पहले रजिस्टर करें, फिर एडमिन आपको सत्यापित करता है। | ಈ ಸಂಖ್ಯೆಯ ಖಾತೆ ಇನ್ನೂ ಇಲ್ಲ. ಮೊದಲು ನೋಂದಣಿ ಮಾಡಿ, ನಂತರ ಅಡ್ಮಿನ್ ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ. | ☐ |
| `rerr.no_account_customer` | There is no account with this number yet. Create an account first. | इस नंबर से अभी कोई खाता नहीं है। पहले खाता बनाएँ। | ಈ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಇನ್ನೂ ಖಾತೆ ಇಲ್ಲ. ಮೊದಲು ಖಾತೆ ರಚಿಸಿ. | ☐ |
| `rerr.no_activity` | No meals were rescued in that month, so there is nothing to certify. | उस महीने कोई खाना नहीं बचाया गया, इसलिए प्रमाणित करने के लिए कुछ नहीं है। | ಆ ತಿಂಗಳಲ್ಲಿ ಯಾವುದೇ ಊಟ ಉಳಿಸಲಾಗಿಲ್ಲ, ಆದ್ದರಿಂದ ಪ್ರಮಾಣೀಕರಿಸಲು ಏನೂ ಇಲ್ಲ. | ☐ |
| `rerr.no_ngo` | Complete NGO verification first. | पहले NGO सत्यापन पूरा करें। | ಮೊದಲು NGO ಪರಿಶೀಲನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ. | ☐ |
| `rerr.no_outlet` | Add your outlet address first. | पहले अपने आउटलेट का पता जोड़ें। | ಮೊದಲು ನಿಮ್ಮ ಔಟ್‌ಲೆಟ್ ವಿಳಾಸವನ್ನು ಸೇರಿಸಿ. | ☐ |
| `rerr.no_receipts` | No receipts in that date range. | उस तारीख-सीमा में कोई रसीद नहीं है। | ಆ ದಿನಾಂಕ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ರಸೀದಿ ಇಲ್ಲ. | ☐ |
| `rerr.no_target` | No vendor to warn. | चेतावनी देने के लिए कोई विक्रेता नहीं है। | ಎಚ್ಚರಿಕೆ ನೀಡಲು ಯಾವುದೇ ಮಾರಾಟಗಾರ ಇಲ್ಲ. | ☐ |
| `rerr.no_target_no_account_suspend` | No account to suspend. | निलंबित करने के लिए कोई खाता नहीं है। | ಅಮಾನತು ಮಾಡಲು ಯಾವುದೇ ಖಾತೆ ಇಲ್ಲ. | ☐ |
| `rerr.no_target_no_listing_hide` | No listing to hide. | छिपाने के लिए कोई लिस्टिंग नहीं है। | ಮರೆಮಾಡಲು ಯಾವುದೇ ಲಿಸ್ಟಿಂಗ್ ಇಲ್ಲ. | ☐ |
| `rerr.no_target_refunds_need_order` | Refunds need an order. Open the report on an order. | रिफ़ंड के लिए ऑर्डर चाहिए। रिपोर्ट को किसी ऑर्डर पर खोलें। | ರಿಫಂಡ್‌ಗೆ ಆರ್ಡರ್ ಬೇಕು. ವರದಿಯನ್ನು ಒಂದು ಆರ್ಡರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ. | ☐ |
| `rerr.no_target_there_no_account` | There is no account to suspend. | निलंबित करने के लिए कोई खाता नहीं है। | ಅಮಾನತು ಮಾಡಲು ಯಾವುದೇ ಖಾತೆ ಇಲ್ಲ. | ☐ |
| `rerr.no_vendor` | Complete vendor onboarding first, or ask your manager for an invite. | पहले विक्रेता ऑनबोर्डिंग पूरी करें, या अपने मैनेजर से आमंत्रण माँगें। | ಮೊದಲು ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ, ಅಥವಾ ನಿಮ್ಮ ಮ್ಯಾನೇಜರ್‌ರಿಂದ ಆಹ್ವಾನ ಕೇಳಿ. | ☐ |
| `rerr.no_vendor_complete_vendor_onboarding` | Complete vendor onboarding first. | पहले विक्रेता ऑनबोर्डिंग पूरी करें। | ಮೊದಲು ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ. | ☐ |
| `rerr.not_available` | This listing is no longer available. | यह लिस्टिंग अब उपलब्ध नहीं है। | ಈ ಲಿಸ್ಟಿಂಗ್ ಇನ್ನು ಲಭ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.not_available_food_past_its` | This food is past its safe-to-eat time. | यह खाना खाने के सुरक्षित समय से आगे निकल चुका है। | ಈ ಆಹಾರ ತಿನ್ನಲು ಸುರಕ್ಷಿತ ಸಮಯವನ್ನು ಮೀರಿದೆ. | ☐ |
| `rerr.not_available_listing_not_available` | This listing is not available. | यह लिस्टिंग उपलब्ध नहीं है। | ಈ ಲಿಸ್ಟಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.not_available_status` | This listing is {status}. | यह लिस्टिंग {status} है। | ಈ ಲಿಸ್ಟಿಂಗ್ {status} ಆಗಿದೆ. | ☐ |
| `rerr.not_collected` | You can log distribution once the donation has been collected. | दान लेने के बाद ही आप वितरण दर्ज कर सकते हैं। | ದಾನ ಸಂಗ್ರಹವಾದ ನಂತರ ಮಾತ್ರ ನೀವು ವಿತರಣೆಯನ್ನು ದಾಖಲಿಸಬಹುದು. | ☐ |
| `rerr.not_editable` | A {status} listing cannot be edited. | {status} लिस्टिंग में बदलाव नहीं किया जा सकता। | {status} ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ಸಂಪಾದಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.not_found` | Outlet not found. | आउटलेट नहीं मिला। | ಔಟ್‌ಲೆಟ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_application_not_found` | Application not found. | आवेदन नहीं मिला। | ಅರ್ಜಿ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_batch_not_found` | Batch not found. | बैच नहीं मिला। | ಬ್ಯಾಚ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_certificate_not_found` | Certificate not found. | सर्टिफ़िकेट नहीं मिला। | ಪ್ರಮಾಣಪತ್ರ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_checkout_not_found` | Checkout not found. | चेकआउट नहीं मिला। | ಚೆಕ್‌ಔಟ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_delivery_not_found` | Delivery not found. | डिलीवरी नहीं मिली। | ಡೆಲಿವರಿ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_demo_account_side` | The demo account for this side is missing. Run npm run seed. | इस पक्ष का डेमो खाता मौजूद नहीं है। npm run seed चलाएँ। | ಈ ಬದಿಯ ಡೆಮೊ ಖಾತೆ ಇಲ್ಲ. npm run seed ಚಲಾಯಿಸಿ. | ☐ |
| `rerr.not_found_demo_user_not` | Demo user not found. | डेमो उपयोगकर्ता नहीं मिला। | ಡೆಮೊ ಬಳಕೆದಾರ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_donation_batch_not` | Donation batch not found for this outlet. | इस आउटलेट के लिए दान बैच नहीं मिला। | ಈ ಔಟ್‌ಲೆಟ್‌ಗೆ ದಾನ ಬ್ಯಾಚ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_donation_not_found` | Donation not found. | दान नहीं मिला। | ದಾನ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_invite_not_found` | Invite not found. | आमंत्रण नहीं मिला। | ಆಹ್ವಾನ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_item_not_found` | Item not found. | आइटम नहीं मिला। | ವಸ್ತು ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_listing_not_found` | Listing not found. | लिस्टिंग नहीं मिली। | ಲಿಸ್ಟಿಂಗ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_listing_outlet` | Listing not found for your outlet. | आपके आउटलेट के लिए लिस्टिंग नहीं मिली। | ನಿಮ್ಮ ಔಟ್‌ಲೆಟ್‌ಗೆ ಲಿಸ್ಟಿಂಗ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_no_active_claim` | No active claim to release. | छोड़ने के लिए कोई चालू क्लेम नहीं है। | ಬಿಡುಗಡೆ ಮಾಡಲು ಯಾವುದೇ ಸಕ್ರಿಯ ಕ್ಲೈಮ್ ಇಲ್ಲ. | ☐ |
| `rerr.not_found_no_claimed_batch` | No claimed batch found. | कोई क्लेम किया हुआ बैच नहीं मिला। | ಕ್ಲೈಮ್ ಮಾಡಿದ ಯಾವುದೇ ಬ್ಯಾಚ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_order_not_found` | Order not found on this listing. | इस लिस्टिंग पर ऑर्डर नहीं मिला। | ಈ ಲಿಸ್ಟಿಂಗ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_order_not_found2` | Order not found. | ऑर्डर नहीं मिला। | ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_order_not_found_outlet` | Order not found for this outlet. | इस आउटलेट के लिए ऑर्डर नहीं मिला। | ಈ ಔಟ್‌ಲೆಟ್‌ಗೆ ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_organization_no_longer` | That organization no longer exists. | वह संगठन अब मौजूद नहीं है। | ಆ ಸಂಸ್ಥೆ ಈಗ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_outlet_isn_t` | That outlet isn't part of your account. | वह आउटलेट आपके खाते का हिस्सा नहीं है। | ಆ ಔಟ್‌ಲೆಟ್ ನಿಮ್ಮ ಖಾತೆಯ ಭಾಗವಲ್ಲ. | ☐ |
| `rerr.not_found_outlet_scope` | Not found for your outlet. | आपके आउटलेट के लिए नहीं मिला। | ನಿಮ್ಮ ಔಟ್‌ಲೆಟ್‌ಗೆ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_receipt_not_found` | Receipt not found. | रसीद नहीं मिली। | ರಸೀದಿ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_report_not_found` | Report not found. | रिपोर्ट नहीं मिली। | ವರದಿ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_team_member_not` | Team member not found. | टीम सदस्य नहीं मिला। | ತಂಡದ ಸದಸ್ಯ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_template_not_found` | Template not found. | टेम्पलेट नहीं मिला। | ಟೆಂಪ್ಲೇಟ್ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_vendor_not_found` | Vendor not found. | विक्रेता नहीं मिला। | ಮಾರಾಟಗಾರ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_found_we_couldn_t` | We couldn't find what you're reporting. | आप जिसकी रिपोर्ट कर रहे हैं, वह हमें नहीं मिला। | ನೀವು ವರದಿ ಮಾಡುತ್ತಿರುವುದು ನಮಗೆ ಸಿಗಲಿಲ್ಲ. | ☐ |
| `rerr.not_new` | Referral codes are for new customers, before their first order. | रेफ़रल कोड नए ग्राहकों के लिए हैं, उनके पहले ऑर्डर से पहले। | ರೆಫರಲ್ ಕೋಡ್‌ಗಳು ಹೊಸ ಗ್ರಾಹಕರಿಗಾಗಿ, ಅವರ ಮೊದಲ ಆರ್ಡರ್‌ಗೆ ಮೊದಲು. | ☐ |
| `rerr.not_picked_up` | You can rate an order after you've picked it up. | ऑर्डर लेने के बाद ही आप उसे रेटिंग दे सकते हैं। | ಆರ್ಡರ್ ತೆಗೆದುಕೊಂಡ ನಂತರ ನೀವು ರೇಟಿಂಗ್ ನೀಡಬಹುದು. | ☐ |
| `rerr.not_refundable` | This order has no captured online payment to refund. | इस ऑर्डर का कोई ऑनलाइन भुगतान नहीं मिला जिसे रिफ़ंड किया जा सके। | ಈ ಆರ್ಡರ್‌ಗೆ ರಿಫಂಡ್ ಮಾಡಬಹುದಾದ ಯಾವುದೇ ಆನ್‌ಲೈನ್ ಪಾವತಿ ಇಲ್ಲ. | ☐ |
| `rerr.notes_long` | Keep notes under 1000 characters. | नोट 1000 अक्षरों से कम रखें। | ಟಿಪ್ಪಣಿಗಳನ್ನು 1000 ಅಕ್ಷರಗಳಿಗಿಂತ ಕಡಿಮೆ ಇಡಿ. | ☐ |
| `rerr.number_range` | {label} must be a whole number from {min} to {max}. | {label} {min} से {max} के बीच पूर्ण संख्या होनी चाहिए। | {label} {min} ರಿಂದ {max} ನಡುವಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು. | ☐ |
| `rerr.order_inactive` | {ref} is {status}. | {ref} {status} है। | {ref} {status} ಆಗಿದೆ. | ☐ |
| `rerr.order_mismatch` | Payment does not match this checkout. | भुगतान इस चेकआउट से मेल नहीं खाता। | ಪಾವತಿ ಈ ಚೆಕ್‌ಔಟ್‌ಗೆ ಹೊಂದುತ್ತಿಲ್ಲ. | ☐ |
| `rerr.otp_expired` | That code has expired. Ask for a new one. | यह कोड समाप्त हो गया है। नया कोड मँगवाएँ। | ಈ ಕೋಡ್‌ನ ಅವಧಿ ಮುಗಿದಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ. | ☐ |
| `rerr.otp_format` | That code is not right. It has 6 digits. | कोड सही नहीं है। इसमें 6 अंक होते हैं। | ಕೋಡ್ ಸರಿಯಿಲ್ಲ. ಇದರಲ್ಲಿ 6 ಅಂಕಿಗಳಿರುತ್ತವೆ. | ☐ |
| `rerr.otp_invalid` | Incorrect code. In demo mode the code is 123456. | कोड सही नहीं है। डेमो मोड में कोड 123456 है। | ಕೋಡ್ ಸರಿಯಾಗಿಲ್ಲ. ಡೆಮೊ ಮೋಡ್‌ನಲ್ಲಿ ಕೋಡ್ 123456. | ☐ |
| `rerr.otp_limit` | Too many codes were asked for this number. Try again in an hour. | इस नंबर के लिए बहुत ज़्यादा कोड मँगवाए गए। एक घंटे बाद कोशिश करें। | ಈ ಸಂಖ್ಯೆಗೆ ತುಂಬಾ ಕೋಡ್‌ಗಳನ್ನು ಕೇಳಲಾಗಿದೆ. ಒಂದು ಗಂಟೆಯ ನಂತರ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.otp_locked` | Too many wrong tries. Ask for a new code. | बहुत ज़्यादा गलत कोशिशें। नया कोड मँगवाएँ। | ತುಂಬಾ ತಪ್ಪು ಪ್ರಯತ್ನಗಳು. ಹೊಸ ಕೋಡ್ ಕೇಳಿ. | ☐ |
| `rerr.otp_missing` | Ask for a code first. | पहले कोड मँगवाएँ। | ಮೊದಲು ಕೋಡ್ ಕೇಳಿ. | ☐ |
| `rerr.otp_too_soon` | Please wait {seconds} seconds before asking for another code. | दूसरा कोड मँगवाने से पहले {seconds} सेकंड रुकें। | ಇನ್ನೊಂದು ಕೋಡ್ ಕೇಳುವ ಮೊದಲು {seconds} ಸೆಕೆಂಡ್ ಕಾಯಿರಿ. | ☐ |
| `rerr.otp_wrong` | Wrong OTP. {left} tries left. | कोड गलत है। {left} कोशिशें बाकी हैं। | ಕೋಡ್ ತಪ್ಪಾಗಿದೆ. {left} ಪ್ರಯತ್ನಗಳು ಉಳಿದಿವೆ. | ☐ |
| `rerr.otp_wrong_demo` | Wrong OTP. In demo mode the code is 123456. | कोड गलत है। डेमो में कोड 123456 है। | ಕೋಡ್ ತಪ್ಪಾಗಿದೆ. ಡೆಮೊದಲ್ಲಿ ಕೋಡ್ 123456. | ☐ |
| `rerr.out_of_area` | This vendor is outside your service area. | यह विक्रेता आपके सेवा क्षेत्र से बाहर है। | ಈ ಮಾರಾಟಗಾರ ನಿಮ್ಮ ಸೇವಾ ಪ್ರದೇಶದ ಹೊರಗಿದ್ದಾರೆ. | ☐ |
| `rerr.outlet_limit` | An organization can have at most {max} outlets. | एक संगठन के अधिकतम {max} आउटलेट हो सकते हैं। | ಒಂದು ಸಂಸ್ಥೆಗೆ ಗರಿಷ್ಠ {max} ಔಟ್‌ಲೆಟ್‌ಗಳು ಇರಬಹುದು. | ☐ |
| `rerr.outlet_required` | Choose which outlet this staff member works at. | चुनें कि यह स्टाफ़ सदस्य किस आउटलेट पर काम करता है। | ಈ ಸಿಬ್ಬಂದಿ ಯಾವ ಔಟ್‌ಲೆಟ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಾರೆ ಎಂಬುದನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.outlet_required_staff_work_one` | Staff work at one outlet: choose which. | स्टाफ़ एक ही आउटलेट पर काम करता है: चुनें कौन-सा। | ಸಿಬ್ಬಂದಿ ಒಂದೇ ಔಟ್‌ಲೆಟ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಾರೆ: ಯಾವುದು ಎಂದು ಆರಿಸಿ. | ☐ |
| `rerr.pan_invalid` | A PAN has 10 characters, like ABCDE1234F. | PAN में 10 अक्षर होते हैं, जैसे ABCDE1234F। | PAN ಗೆ 10 ಅಕ್ಷರಗಳಿರುತ್ತವೆ, ಉದಾ ABCDE1234F. | ☐ |
| `rerr.pay_at_pickup_off` | This vendor only accepts online payment. | यह विक्रेता केवल ऑनलाइन भुगतान लेता है। | ಈ ಮಾರಾಟಗಾರ ಆನ್‌ಲೈನ್ ಪಾವತಿಯನ್ನು ಮಾತ್ರ ಸ್ವೀಕರಿಸುತ್ತಾರೆ. | ☐ |
| `rerr.pdf_failed` | Could not create the PDF. | PDF नहीं बन सकी। | PDF ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.people_invalid` | Enter how many people were reached (a whole number, 0 or more). | बताएँ कितने लोगों तक खाना पहुँचा (पूरी संख्या, 0 या ज़्यादा)। | ಎಷ್ಟು ಜನರನ್ನು ತಲುಪಲಾಯಿತು ಎಂದು ನಮೂದಿಸಿ (ಪೂರ್ಣ ಸಂಖ್ಯೆ, 0 ಅಥವಾ ಹೆಚ್ಚು). | ☐ |
| `rerr.phone_invalid` | Enter a valid phone number. | सही फ़ोन नंबर लिखें। | ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. | ☐ |
| `rerr.phone_invalid_enter_valid_10` | Enter a valid 10-digit mobile number. | 10 अंकों का सही मोबाइल नंबर लिखें। | 10 ಅಂಕಿಗಳ ಸರಿಯಾದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. | ☐ |
| `rerr.phone_same` | That is already your number. | यह पहले से आपका नंबर है। | ಅದು ಈಗಾಗಲೇ ನಿಮ್ಮ ಸಂಖ್ಯೆ. | ☐ |
| `rerr.phone_taken` | Another account already uses this number. | इस नंबर का इस्तेमाल पहले से किसी और खाते में है। | ಈ ಸಂಖ್ಯೆಯನ್ನು ಈಗಾಗಲೇ ಬೇರೆ ಖಾತೆ ಬಳಸುತ್ತಿದೆ. | ☐ |
| `rerr.phone_used` | This phone number has already redeemed a referral. | इस फ़ोन नंबर से रेफ़रल पहले ही इस्तेमाल हो चुका है। | ಈ ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ರೆಫರಲ್ ಈಗಾಗಲೇ ಬಳಕೆಯಾಗಿದೆ. | ☐ |
| `rerr.photo_invalid` | Invalid photo. | फ़ोटो सही नहीं है। | ಫೋಟೋ ಸರಿಯಾಗಿಲ್ಲ. | ☐ |
| `rerr.photo_invalid_only_attach_photos` | You can only attach photos you uploaded. | आप केवल अपनी अपलोड की हुई फ़ोटो ही जोड़ सकते हैं। | ನೀವು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋಗಳನ್ನು ಮಾತ್ರ ಸೇರಿಸಬಹುದು. | ☐ |
| `rerr.photo_invalid_photos_must_jpg` | Photos must be JPG, PNG or WebP files uploaded here. | फ़ोटो यहीं अपलोड की गई JPG, PNG या WebP फ़ाइलें होनी चाहिए। | ಫೋಟೋಗಳು ಇಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ JPG, PNG ಅಥವಾ WebP ಫೈಲ್‌ಗಳಾಗಿರಬೇಕು. | ☐ |
| `rerr.photos_few` | Add at least {min} photos (the shopfront, the inside and the food). | कम से कम {min} फ़ोटो जोड़ें (दुकान का सामने का हिस्सा, अंदर का हिस्सा और खाना)। | ಕನಿಷ್ಠ {min} ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ (ಅಂಗಡಿಯ ಮುಂಭಾಗ, ಒಳಭಾಗ ಮತ್ತು ಆಹಾರ). | ☐ |
| `rerr.photos_many` | At most {max} photos. | अधिकतम {max} फ़ोटो। | ಗರಿಷ್ಠ {max} ಫೋಟೋಗಳು. | ☐ |
| `rerr.pin_invalid` | That map pin is not a place in India. Pick the address again. | वह नक्शे का पिन भारत में नहीं है। पता फिर से चुनें। | ಆ ನಕ್ಷೆಯ ಪಿನ್ ಭಾರತದಲ್ಲಿಲ್ಲ. ವಿಳಾಸವನ್ನು ಮತ್ತೆ ಆರಿಸಿ. | ☐ |
| `rerr.pin_required` | Drop a valid map pin. | नक्शे पर सही पिन लगाएँ। | ನಕ್ಷೆಯಲ್ಲಿ ಸರಿಯಾದ ಪಿನ್ ಹಾಕಿ. | ☐ |
| `rerr.pin_required_drop_map_pin` | Drop a map pin. | नक्शे पर पिन लगाएँ। | ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಹಾಕಿ. | ☐ |
| `rerr.platform_invalid` | Unknown platform. | प्लेटफ़ॉर्म पहचाना नहीं गया। | ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.prepared_invalid` | Preparation time must be now or earlier. | तैयार करने का समय अभी या उससे पहले का होना चाहिए। | ತಯಾರಿಸಿದ ಸಮಯ ಈಗ ಅಥವಾ ಅದಕ್ಕೂ ಮೊದಲು ಆಗಿರಬೇಕು. | ☐ |
| `rerr.price_invalid` | Original price must be a positive whole number of rupees. | मूल कीमत रुपये में एक धनात्मक पूरी संख्या होनी चाहिए। | ಮೂಲ ಬೆಲೆ ರೂಪಾಯಿಗಳಲ್ಲಿ ಧನಾತ್ಮಕ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು. | ☐ |
| `rerr.price_invalid_enter_both_prices` | Enter both prices first. | पहले दोनों कीमतें लिखें। | ಮೊದಲು ಎರಡೂ ಬೆಲೆಗಳನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.price_invalid_enter_original_price` | Enter the original price first. | पहले मूल कीमत लिखें। | ಮೊದಲು ಮೂಲ ಬೆಲೆಯನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.price_invalid_rescue` | Rescue price must be a positive whole number of rupees. | बचाव की कीमत रुपये में एक धनात्मक पूरी संख्या होनी चाहिए। | ರಕ್ಷಣಾ ಬೆಲೆ ರೂಪಾಯಿಗಳಲ್ಲಿ ಧನಾತ್ಮಕ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು. | ☐ |
| `rerr.priority_closed` | The priority window for this listing has ended. | इस लिस्टिंग की प्राथमिकता अवधि खत्म हो चुकी है। | ಈ ಲಿಸ್ಟಿಂಗ್‌ನ ಆದ್ಯತಾ ಅವಧಿ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.priority_donation` | Donation-only listings are already for charities. | सिर्फ़ दान वाली लिस्टिंग पहले से ही संस्थाओं के लिए हैं। | ದಾನ-ಮಾತ್ರ ಲಿಸ್ಟಿಂಗ್‌ಗಳು ಈಗಾಗಲೇ ದಾನ ಸಂಸ್ಥೆಗಳಿಗಾಗಿವೆ. | ☐ |
| `rerr.priority_invalid` | Choose {options} minutes. | {options} मिनट में से चुनें। | {options} ನಿಮಿಷಗಳಲ್ಲಿ ಆರಿಸಿ. | ☐ |
| `rerr.priority_too_long` | The priority window must end at least 10 minutes before pickup closes, or customers would never get a chance. | प्राथमिकता अवधि पिकअप बंद होने से कम से कम 10 मिनट पहले खत्म होनी चाहिए, वरना ग्राहकों को मौका ही नहीं मिलेगा। | ಆದ್ಯತಾ ಅವಧಿ ಪಿಕಪ್ ಮುಗಿಯುವ ಕನಿಷ್ಠ 10 ನಿಮಿಷ ಮೊದಲು ಕೊನೆಗೊಳ್ಳಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ ಗ್ರಾಹಕರಿಗೆ ಅವಕಾಶವೇ ಸಿಗುವುದಿಲ್ಲ. | ☐ |
| `rerr.qty_below_allocated` | {count} units are already reserved or held; quantity cannot go below that. | {count} यूनिट पहले से आरक्षित या होल्ड पर हैं; मात्रा इससे कम नहीं हो सकती। | {count} ಯೂನಿಟ್‌ಗಳು ಈಗಾಗಲೇ ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ ಅಥವಾ ಹೋಲ್ಡ್‌ನಲ್ಲಿವೆ; ಪ್ರಮಾಣ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ ಆಗಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.qty_cap` | Maximum {max} units per order. | हर ऑर्डर में अधिकतम {max} यूनिट। | ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ ಗರಿಷ್ಠ {max} ಯೂನಿಟ್‌ಗಳು. | ☐ |
| `rerr.qty_invalid` | Choose at least 1 unit. | कम से कम 1 यूनिट चुनें। | ಕನಿಷ್ಠ 1 ಯೂನಿಟ್ ಆರಿಸಿ. | ☐ |
| `rerr.qty_invalid_listing` | Quantity must be 1–{max}. | मात्रा 1 से {max} के बीच होनी चाहिए। | ಪ್ರಮಾಣ 1 ರಿಂದ {max} ನಡುವೆ ಇರಬೇಕು. | ☐ |
| `rerr.range_too_large` | That is more than 500 receipts. Choose a shorter date range. | यह 500 से ज़्यादा रसीदें हैं। छोटी तारीख-सीमा चुनें। | ಇದು 500 ಕ್ಕಿಂತ ಹೆಚ್ಚು ರಸೀದಿಗಳು. ಚಿಕ್ಕ ದಿನಾಂಕ ವ್ಯಾಪ್ತಿಯನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.rate_limited` | Too many attempts. Please wait a moment and try again. | बहुत ज़्यादा कोशिशें हो गईं। थोड़ा रुककर फिर कोशिश करें। | ತುಂಬಾ ಪ್ರಯತ್ನಗಳಾದವು. ಸ್ವಲ್ಪ ಕಾದು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.rating_invalid` | Choose 1 to 5 stars. | 1 से 5 सितारे चुनें। | 1 ರಿಂದ 5 ಸ್ಟಾರ್ ಆರಿಸಿ. | ☐ |
| `rerr.reason_invalid` | Choose a reason. | एक कारण चुनें। | ಒಂದು ಕಾರಣವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.reason_long` | Keep the reason under 500 characters. | कारण 500 अक्षरों से कम रखें। | ಕಾರಣವನ್ನು 500 ಅಕ್ಷರಗಳಿಗಿಂತ ಕಡಿಮೆ ಇಡಿ. | ☐ |
| `rerr.reason_required` | Give a reason. It is recorded and shown to the person affected. | कारण लिखें। यह दर्ज होता है और प्रभावित व्यक्ति को दिखता है। | ಕಾರಣ ನೀಡಿ. ಇದನ್ನು ದಾಖಲಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಪರಿಣಾಮಕ್ಕೊಳಗಾದ ವ್ಯಕ್ತಿಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ. | ☐ |
| `rerr.reason_required_give_rejection_reason` | Give a rejection reason. | अस्वीकार करने का कारण लिखें। | ತಿರಸ್ಕರಿಸುವ ಕಾರಣವನ್ನು ನೀಡಿ. | ☐ |
| `rerr.reason_required_give_short_cancellation` | Give a short cancellation reason. | रद्द करने का छोटा कारण लिखें। | ರದ್ದುಪಡಿಸುವ ಚಿಕ್ಕ ಕಾರಣವನ್ನು ನೀಡಿ. | ☐ |
| `rerr.reg_declaration_required` | Tick the declaration to register. | रजिस्टर करने के लिए घोषणा पर टिक करें। | ನೋಂದಣಿಗೆ ಘೋಷಣೆಗೆ ಟಿಕ್ ಮಾಡಿ. | ☐ |
| `rerr.reg_docs_required` | Upload your food licence certificate. | अपना फ़ूड लाइसेंस प्रमाणपत्र अपलोड करें। | ನಿಮ್ಮ ಆಹಾರ ಪರವಾನಗಿ ಪ್ರಮಾಣಪತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. | ☐ |
| `rerr.reg_number_required` | Enter your registration number. | अपना रजिस्ट्रेशन नंबर दर्ज करें। | ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. | ☐ |
| `rerr.registration_long` | The registration number is too long. | पंजीकरण नंबर बहुत लंबा है। | ನೋಂದಣಿ ಸಂಖ್ಯೆ ತುಂಬಾ ಉದ್ದವಾಗಿದೆ. | ☐ |
| `rerr.request_closed` | This request is closed. | यह अनुरोध बंद है। | ಈ ವಿನಂತಿ ಮುಚ್ಚಲಾಗಿದೆ. | ☐ |
| `rerr.request_limit` | You can have at most {max} requests waiting at a time. | एक समय में अधिकतम {max} अनुरोध इंतज़ार में रह सकते हैं। | ಒಂದು ಸಮಯದಲ್ಲಿ ಗರಿಷ್ಠ {max} ವಿನಂತಿಗಳು ಕಾಯುತ್ತಿರಬಹುದು. | ☐ |
| `rerr.request_locked` | A request can only be changed while the admin is asking for more details. | अनुरोध तभी बदला जा सकता है जब एडमिन और जानकारी माँग रहा हो। | ಅಡ್ಮಿನ್ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳುತ್ತಿರುವಾಗ ಮಾತ್ರ ವಿನಂತಿಯನ್ನು ಬದಲಿಸಬಹುದು. | ☐ |
| `rerr.restaurant_exists` | You already have a restaurant or a waiting request with that name. | इस नाम का रेस्तरां या इंतज़ार में अनुरोध आपके पास पहले से है। | ಆ ಹೆಸರಿನ ರೆಸ್ಟೋರೆಂಟ್ ಅಥವಾ ಕಾಯುತ್ತಿರುವ ವಿನಂತಿ ನಿಮ್ಮ ಬಳಿ ಈಗಾಗಲೇ ಇದೆ. | ☐ |
| `rerr.review_window_closed` | The 48-hour rating window has closed. | 48 घंटे की रेटिंग अवधि खत्म हो चुकी है। | 48 ಗಂಟೆಗಳ ರೇಟಿಂಗ್ ಅವಧಿ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.risk_invalid` | Unknown food risk tag. | खाने के जोखिम का टैग पहचाना नहीं गया। | ಆಹಾರ ಅಪಾಯದ ಟ್ಯಾಗ್ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.risk_window` | Raw, seafood and dairy-dessert items can have a pickup window of at most 2 hours. | कच्चे, समुद्री और डेयरी-मिठाई वाले सामान की पिकअप अवधि अधिकतम 2 घंटे हो सकती है। | ಹಸಿ, ಸಮುದ್ರಾಹಾರ ಮತ್ತು ಡೈರಿ-ಸಿಹಿ ಪದಾರ್ಥಗಳ ಪಿಕಪ್ ಅವಧಿ ಗರಿಷ್ಠ 2 ಗಂಟೆ ಇರಬಹುದು. | ☐ |
| `rerr.role_invalid` | Choose Customer, Vendor or NGO. | ग्राहक, विक्रेता या NGO चुनें। | ಗ್ರಾಹಕ, ಮಾರಾಟಗಾರ ಅಥವಾ NGO ಆರಿಸಿ. | ☐ |
| `rerr.role_invalid_choose_manager_staff` | Choose manager or staff. | मैनेजर या स्टाफ़ चुनें। | ಮ್ಯಾನೇಜರ್ ಅಥವಾ ಸಿಬ್ಬಂದಿ ಆರಿಸಿ. | ☐ |
| `rerr.role_invalid_invite_someone_as` | Invite someone as a manager or as staff. | किसी को मैनेजर या स्टाफ़ के रूप में आमंत्रित करें। | ಯಾರನ್ನಾದರೂ ಮ್ಯಾನೇಜರ್ ಅಥವಾ ಸಿಬ್ಬಂದಿಯಾಗಿ ಆಹ್ವಾನಿಸಿ. | ☐ |
| `rerr.role_mismatch` | This number is registered as a {role}. Pick that side, or use a different number. | यह नंबर {role} के रूप में पंजीकृत है। वही पक्ष चुनें, या कोई दूसरा नंबर इस्तेमाल करें। | ಈ ಸಂಖ್ಯೆ {role} ಆಗಿ ನೋಂದಣಿಯಾಗಿದೆ. ಆ ಬದಿಯನ್ನು ಆರಿಸಿ, ಅಥವಾ ಬೇರೆ ಸಂಖ್ಯೆ ಬಳಸಿ. | ☐ |
| `rerr.rr_not_available` | Restaurant requests are not switched on for the live database yet. | रेस्तरां अनुरोध अभी लाइव डेटाबेस के लिए चालू नहीं हैं। | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು ಲೈವ್ ಡೇಟಾಬೇಸ್‌ಗೆ ಇನ್ನೂ ಆನ್ ಆಗಿಲ್ಲ. | ☐ |
| `rerr.rr_photos_many` | Add at most {max} photos. | अधिकतम {max} फ़ोटो जोड़ें। | ಗರಿಷ್ಠ {max} ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ. | ☐ |
| `rerr.rr_price_invalid` | Prices are whole rupees from 1 to {max}. | कीमतें 1 से {max} तक पूरे रुपये में होनी चाहिए। | ಬೆಲೆಗಳು 1 ರಿಂದ {max} ರವರೆಗಿನ ಪೂರ್ಣ ರೂಪಾಯಿಗಳಲ್ಲಿರಬೇಕು. | ☐ |
| `rerr.rr_reason_required` | Give a reason. | कारण बताएँ। | ಕಾರಣ ನೀಡಿ. | ☐ |
| `rerr.safe_until_invalid` | Safe-to-eat deadline must be after the pickup end. | खाने के सुरक्षित रहने का समय पिकअप खत्म होने के बाद का होना चाहिए। | ತಿನ್ನಲು ಸುರಕ್ಷಿತವಾಗಿರುವ ಕೊನೆಯ ಸಮಯ ಪಿಕಪ್ ಮುಗಿದ ನಂತರ ಇರಬೇಕು. | ☐ |
| `rerr.same_device` | A code can't be used on the same device it was shared from. | जिस डिवाइस से कोड शेयर किया गया, उसी पर वह इस्तेमाल नहीं हो सकता। | ಕೋಡ್ ಹಂಚಿಕೊಂಡ ಅದೇ ಸಾಧನದಲ್ಲಿ ಅದನ್ನು ಬಳಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.self_referral` | You can't use your own referral code. | आप अपना खुद का रेफ़रल कोड इस्तेमाल नहीं कर सकते। | ನಿಮ್ಮದೇ ರೆಫರಲ್ ಕೋಡ್ ಅನ್ನು ನೀವು ಬಳಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.self_referral_t_use_code` | You can't use a code from your own phone number. | आप अपने ही फ़ोन नंबर का कोड इस्तेमाल नहीं कर सकते। | ನಿಮ್ಮದೇ ಫೋನ್ ಸಂಖ್ಯೆಯ ಕೋಡ್ ಅನ್ನು ನೀವು ಬಳಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.self_revoke` | You can't remove yourself. | आप खुद को नहीं हटा सकते। | ನಿಮ್ಮನ್ನು ನೀವೇ ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.server_error` | Something went wrong. Please try again. | कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें। | ಏನೋ ತಪ್ಪಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.servings_invalid` | Enter how many servings were distributed (a whole number, 1 or more). | बताएँ कितने हिस्से बाँटे गए (पूरी संख्या, 1 या ज़्यादा)। | ಎಷ್ಟು ಭಾಗಗಳನ್ನು ವಿತರಿಸಲಾಯಿತು ಎಂದು ನಮೂದಿಸಿ (ಪೂರ್ಣ ಸಂಖ್ಯೆ, 1 ಅಥವಾ ಹೆಚ್ಚು). | ☐ |
| `rerr.setting_range` | Priority-window options must be a non-empty subset of 15, 30 and 45 minutes. | प्राथमिकता अवधि के विकल्प 15, 30 और 45 मिनट का खाली न होने वाला हिस्सा होने चाहिए। | ಆದ್ಯತಾ ಅವಧಿಯ ಆಯ್ಕೆಗಳು 15, 30 ಮತ್ತು 45 ನಿಮಿಷಗಳ ಖಾಲಿಯಲ್ಲದ ಉಪಗುಂಪಾಗಿರಬೇಕು. | ☐ |
| `rerr.setting_range_moderation_keyword_most` | A moderation keyword can be at most 40 characters. | मॉडरेशन कीवर्ड अधिकतम 40 अक्षरों का हो सकता है। | ಮಾಡರೇಶನ್ ಕೀವರ್ಡ್ ಗರಿಷ್ಠ 40 ಅಕ್ಷರಗಳದ್ದಾಗಿರಬಹುದು. | ☐ |
| `rerr.setting_range_spec` | {label} must be a whole number from {min} to {max} ({unit}). | {label} {min} से {max} के बीच की पूरी संख्या होनी चाहिए ({unit})। | {label} {min} ರಿಂದ {max} ನಡುವಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು ({unit}). | ☐ |
| `rerr.shared_demo` | This is a shared demo account, so it cannot be changed or closed. | यह साझा डेमो खाता है, इसलिए इसे बदला या बंद नहीं किया जा सकता। | ಇದು ಹಂಚಿಕೊಂಡ ಡೆಮೊ ಖಾತೆ, ಆದ್ದರಿಂದ ಇದನ್ನು ಬದಲಾಯಿಸಲು ಅಥವಾ ಮುಚ್ಚಲು ಸಾಧ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.slot_invalid` | Choose a pickup time. | पिकअप का समय चुनें। | ಪಿಕಪ್ ಸಮಯವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.slot_late` | The pickup time must be before the collect-by deadline. | पिकअप का समय संग्रह की अंतिम समय-सीमा से पहले होना चाहिए। | ಪಿಕಪ್ ಸಮಯ ಸಂಗ್ರಹದ ಕೊನೆಯ ಸಮಯಕ್ಕಿಂತ ಮೊದಲು ಇರಬೇಕು. | ☐ |
| `rerr.slot_past` | Pick a time that hasn't passed. | ऐसा समय चुनें जो बीत न चुका हो। | ಕಳೆದುಹೋಗದ ಸಮಯವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.sms_failed` | We could not send the text message. Check the number and try again. | हम टेक्स्ट संदेश नहीं भेज सके। नंबर जाँचकर फिर कोशिश करें। | ನಾವು ಪಠ್ಯ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rerr.sms_off` | Sign-in by text message is not available right now. | टेक्स्ट संदेश से साइन-इन अभी उपलब्ध नहीं है। | ಪಠ್ಯ ಸಂದೇಶದ ಮೂಲಕ ಸೈನ್-ಇನ್ ಈಗ ಲಭ್ಯವಿಲ್ಲ. | ☐ |
| `rerr.step_discount_cap` | Step {step}: the platform caps discounts at {cap}%. | चरण {step}: प्लेटफ़ॉर्म छूट को {cap}% तक सीमित रखता है। | ಹಂತ {step}: ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ರಿಯಾಯಿತಿಯನ್ನು {cap}% ಗೆ ಮಿತಿಗೊಳಿಸುತ್ತದೆ. | ☐ |
| `rerr.step_discount_range` | Step {step}: the discount must be a whole number from {min}% to {max}%. | चरण {step}: छूट {min}% से {max}% के बीच की पूरी संख्या होनी चाहिए। | ಹಂತ {step}: ರಿಯಾಯಿತಿ {min}% ರಿಂದ {max}% ನಡುವಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು. | ☐ |
| `rerr.step_price_up` | Step {step}: each step must lower the price (it is ₹{price} now). A price only ever goes down. | चरण {step}: हर चरण में कीमत घटनी चाहिए (अभी यह ₹{price} है)। कीमत हमेशा केवल घटती है। | ಹಂತ {step}: ಪ್ರತಿ ಹಂತದಲ್ಲಿ ಬೆಲೆ ಇಳಿಯಬೇಕು (ಈಗ ಅದು ₹{price}). ಬೆಲೆ ಯಾವಾಗಲೂ ಇಳಿಯುತ್ತಲೇ ಹೋಗುತ್ತದೆ. | ☐ |
| `rerr.step_time_first` | Step {step}: the time must be in the future. | चरण {step}: समय भविष्य में होना चाहिए। | ಹಂತ {step}: ಸಮಯ ಭವಿಷ್ಯದಲ್ಲಿರಬೇಕು. | ☐ |
| `rerr.step_time_invalid` | Step {step}: choose a valid time. | चरण {step}: सही समय चुनें। | ಹಂತ {step}: ಸರಿಯಾದ ಸಮಯವನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.step_time_late` | Step {step}: must be at least 5 minutes before the pickup window ends. | चरण {step}: पिकअप का समय खत्म होने से कम से कम 5 मिनट पहले होना चाहिए। | ಹಂತ {step}: ಪಿಕಪ್ ಸಮಯ ಮುಗಿಯುವ ಕನಿಷ್ಠ 5 ನಿಮಿಷ ಮೊದಲು ಇರಬೇಕು. | ☐ |
| `rerr.step_time_order` | Step {step}: steps must be in time order, after step {prev}. | चरण {step}: चरण समय के क्रम में होने चाहिए, चरण {prev} के बाद। | ಹಂತ {step}: ಹಂತಗಳು ಸಮಯದ ಕ್ರಮದಲ್ಲಿರಬೇಕು, ಹಂತ {prev} ರ ನಂತರ. | ☐ |
| `rerr.steps_donation` | Donation-only listings have no price to mark down. | सिर्फ़ दान वाली लिस्टिंग की कोई कीमत नहीं होती जिसे घटाया जाए। | ದಾನ-ಮಾತ್ರ ಲಿಸ್ಟಿಂಗ್‌ಗಳಿಗೆ ಇಳಿಸಲು ಯಾವುದೇ ಬೆಲೆ ಇಲ್ಲ. | ☐ |
| `rerr.steps_invalid` | Price steps must be a list. | कीमत के चरण एक सूची के रूप में होने चाहिए। | ಬೆಲೆ ಹಂತಗಳು ಪಟ್ಟಿಯ ರೂಪದಲ್ಲಿರಬೇಕು. | ☐ |
| `rerr.steps_too_many` | At most {max} price steps. | कीमत के अधिकतम {max} चरण। | ಗರಿಷ್ಠ {max} ಬೆಲೆ ಹಂತಗಳು. | ☐ |
| `rerr.styles_invalid` | Choose up to {max} looks from the list. | सूची में से अधिकतम {max} लुक चुनें। | ಪಟ್ಟಿಯಿಂದ ಗರಿಷ್ಠ {max} ನೋಟಗಳನ್ನು ಆರಿಸಿ. | ☐ |
| `rerr.suspended` | Reservations are paused until {date}. | {date} तक आरक्षण रुके हुए हैं। | {date} ವರೆಗೆ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ. | ☐ |
| `rerr.target_invalid` | Unknown report target. | रिपोर्ट का विषय पहचाना नहीं गया। | ವರದಿಯ ವಿಷಯ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.target_invalid_unknown_item_type` | Unknown item type. | आइटम का प्रकार पहचाना नहीं गया। | ವಸ್ತುವಿನ ಪ್ರಕಾರ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. | ☐ |
| `rerr.template_exists` | A template like this already exists. | ऐसा टेम्पलेट पहले से मौजूद है। | ಇಂತಹ ಟೆಂಪ್ಲೇಟ್ ಈಗಾಗಲೇ ಇದೆ. | ☐ |
| `rerr.text_too_long` | Keep your review under 1000 characters. | अपनी समीक्षा 1000 अक्षरों से कम रखें। | ನಿಮ್ಮ ವಿಮರ್ಶೆಯನ್ನು 1000 ಅಕ್ಷರಗಳಿಗಿಂತ ಕಡಿಮೆ ಇಡಿ. | ☐ |
| `rerr.text_too_long_keep_details_under` | Keep the details under 2000 characters. | विवरण 2000 अक्षरों से कम रखें। | ವಿವರಗಳನ್ನು 2000 ಅಕ್ಷರಗಳಿಗಿಂತ ಕಡಿಮೆ ಇಡಿ. | ☐ |
| `rerr.theme_invalid` | Choose from the options given. | दिए गए विकल्पों में से चुनें। | ನೀಡಿದ ಆಯ್ಕೆಗಳಲ್ಲಿ ಆರಿಸಿ. | ☐ |
| `rerr.time_invalid` | Enter the pickup start time as HH:MM, for example 18:30. | पिकअप शुरू होने का समय HH:MM में लिखें, जैसे 18:30। | ಪಿಕಪ್ ಆರಂಭದ ಸಮಯವನ್ನು HH:MM ರೂಪದಲ್ಲಿ ನಮೂದಿಸಿ, ಉದಾ. 18:30. | ☐ |
| `rerr.title_invalid` | Title must be 3–80 characters. | शीर्षक 3 से 80 अक्षरों का होना चाहिए। | ಶೀರ್ಷಿಕೆ 3 ರಿಂದ 80 ಅಕ್ಷರಗಳದ್ದಾಗಿರಬೇಕು. | ☐ |
| `rerr.token_invalid` | Invalid push token. | पुश टोकन सही नहीं है। | ಪುಶ್ ಟೋಕನ್ ಸರಿಯಾಗಿಲ್ಲ. | ☐ |
| `rerr.token_invalid_not_expo_push` | Not an Expo push token. | यह Expo पुश टोकन नहीं है। | ಇದು Expo ಪುಶ್ ಟೋಕನ್ ಅಲ್ಲ. | ☐ |
| `rerr.too_early` | You can share an ETA up to 90 minutes before pickup opens. | आप पिकअप खुलने से 90 मिनट पहले तक ही ETA बता सकते हैं। | ಪಿಕಪ್ ತೆರೆಯುವ 90 ನಿಮಿಷ ಮೊದಲು ಮಾತ್ರ ನೀವು ETA ಹಂಚಿಕೊಳ್ಳಬಹುದು. | ☐ |
| `rerr.too_early_opens` | Pickup opens at {time}. The code will work from then. | पिकअप {time} पर खुलेगा। कोड तभी से काम करेगा। | ಪಿಕಪ್ {time} ಕ್ಕೆ ತೆರೆಯುತ್ತದೆ. ಆ ಸಮಯದಿಂದ ಕೋಡ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ. | ☐ |
| `rerr.too_late` | The pickup window has ended. | पिकअप का समय खत्म हो चुका है। | ಪಿಕಪ್ ಸಮಯ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.too_many_schedules` | You can have up to {max} schedules. | आपके अधिकतम {max} शेड्यूल हो सकते हैं। | ನೀವು ಗರಿಷ್ಠ {max} ವೇಳಾಪಟ್ಟಿಗಳನ್ನು ಹೊಂದಬಹುದು. | ☐ |
| `rerr.unauthenticated` | Please sign in. | कृपया साइन इन करें। | ದಯವಿಟ್ಟು ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `rerr.unauthenticated_please_sign_as` | Please sign in as a customer. | कृपया ग्राहक के रूप में साइन इन करें। | ದಯವಿಟ್ಟು ಗ್ರಾಹಕರಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `rerr.upi_invalid` | Enter a valid UPI ID, e.g. name@bank. | सही UPI ID लिखें, जैसे name@bank। | ಸರಿಯಾದ UPI ID ನಮೂದಿಸಿ, ಉದಾ. name@bank. | ☐ |
| `rerr.upload_full` | File storage is full. Please tell the admin. | फ़ाइल भंडारण भर गया है। कृपया एडमिन को बताएँ। | ಫೈಲ್ ಸಂಗ್ರಹ ತುಂಬಿದೆ. ದಯವಿಟ್ಟು ನಿರ್ವಾಹಕರಿಗೆ ತಿಳಿಸಿ. | ☐ |
| `rerr.upload_quota` | You have reached the space limit for your files. | आपकी फ़ाइलों की जगह की सीमा पूरी हो गई है। | ನಿಮ್ಮ ಫೈಲ್‌ಗಳ ಸ್ಥಳ ಮಿತಿ ತುಂಬಿದೆ. | ☐ |
| `rerr.use_gateway` | Razorpay test mode is configured; use the real checkout. | Razorpay टेस्ट मोड चालू है; असली चेकआउट का इस्तेमाल करें। | Razorpay ಟೆಸ್ಟ್ ಮೋಡ್ ಹೊಂದಿಸಲಾಗಿದೆ; ನಿಜವಾದ ಚೆಕ್‌ಔಟ್ ಬಳಸಿ. | ☐ |
| `rerr.vendor_unavailable` | This vendor is not accepting orders. | यह विक्रेता अभी ऑर्डर नहीं ले रहा है। | ಈ ಮಾರಾಟಗಾರ ಈಗ ಆರ್ಡರ್ ಸ್ವೀಕರಿಸುತ್ತಿಲ್ಲ. | ☐ |
| `rerr.volunteer_name` | Enter the volunteer's name. | स्वयंसेवक का नाम लिखें। | ಸ್ವಯಂಸೇವಕರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.volunteer_phone` | Enter a valid phone number for the volunteer. | स्वयंसेवक का सही फ़ोन नंबर लिखें। | ಸ್ವಯಂಸೇವಕರ ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ. | ☐ |
| `rerr.website_invalid` | {label} must start with http:// or https://. | {label} http:// या https:// से शुरू होना चाहिए। | {label} http:// ಅಥವಾ https:// ನಿಂದ ಶುರುವಾಗಬೇಕು. | ☐ |
| `rerr.window_closed` | The pickup window has ended. | पिकअप का समय खत्म हो चुका है। | ಪಿಕಪ್ ಸಮಯ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.window_closed_pickup_window_has` | The pickup window has ended for this listing. | इस लिस्टिंग के लिए पिकअप का समय खत्म हो चुका है। | ಈ ಲಿಸ್ಟಿಂಗ್‌ನ ಪಿಕಪ್ ಸಮಯ ಮುಗಿದಿದೆ. | ☐ |
| `rerr.window_invalid` | Pickup start and end are required. | पिकअप का शुरू और अंत का समय ज़रूरी है। | ಪಿಕಪ್ ಆರಂಭ ಮತ್ತು ಕೊನೆಯ ಸಮಯ ಅಗತ್ಯ. | ☐ |
| `rerr.window_order` | Pickup end must be after pickup start. | पिकअप का अंत समय शुरू समय के बाद का होना चाहिए। | ಪಿಕಪ್ ಕೊನೆಯ ಸಮಯ ಆರಂಭದ ನಂತರ ಇರಬೇಕು. | ☐ |
| `rerr.window_past` | Pickup start must be in the future. | पिकअप का शुरू समय भविष्य में होना चाहिए। | ಪಿಕಪ್ ಆರಂಭ ಸಮಯ ಭವಿಷ್ಯದಲ್ಲಿರಬೇಕು. | ☐ |
| `rerr.window_too_far` | Pickup must start within 12 hours of creating the listing. | पिकअप लिस्टिंग बनाने के 12 घंटे के भीतर शुरू होना चाहिए। | ಪಿಕಪ್ ಲಿಸ್ಟಿಂಗ್ ರಚಿಸಿದ 12 ಗಂಟೆಗಳ ಒಳಗೆ ಆರಂಭವಾಗಬೇಕು. | ☐ |
| `rerr.wrong_outlet` | This pickup pass is for a different outlet. | यह पिकअप पास किसी दूसरे आउटलेट का है। | ಈ ಪಿಕಪ್ ಪಾಸ್ ಬೇರೆ ಔಟ್‌ಲೆಟ್‌ಗೆ ಸೇರಿದ್ದು. | ☐ |
| `rerr.wrong_vendor` | This pickup pass belongs to a different vendor. | यह पिकअप पास किसी दूसरे विक्रेता का है। | ಈ ಪಿಕಪ್ ಪಾಸ್ ಬೇರೆ ಮಾರಾಟಗಾರರಿಗೆ ಸೇರಿದ್ದು. | ☐ |
| `rerr.zip_failed` | Could not create the zip. | ज़िप फ़ाइल नहीं बन सकी। | ಜಿಪ್ ಫೈಲ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. | ☐ |

## review

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `review.hint` | You can rate once, within 48 hours of pickup. | आप पिकअप के 48 घंटे के भीतर एक बार रेट कर सकते हैं। | ಪಿಕಪ್ ಆದ 48 ಗಂಟೆಗಳ ಒಳಗೆ ಒಮ್ಮೆ ಮಾತ್ರ ರೇಟಿಂಗ್ ನೀಡಬಹುದು. | ☐ |
| `review.rating` | Rating | रेटिंग | ರೇಟಿಂಗ್ | ☐ |
| `review.stars_one` | {n} star | {n} स्टार | {n} ಸ್ಟಾರ್ | ☐ |
| `review.stars_other` | {n} stars | {n} स्टार | {n} ಸ್ಟಾರ್‌ಗಳು | ☐ |
| `review.submit` | Submit rating | रेटिंग भेजें | ರೇಟಿಂಗ್ ಸಲ್ಲಿಸಿ | ☐ |
| `review.textLabel` | Anything to add? (optional) | कुछ और जोड़ना है? (वैकल्पिक) | ಇನ್ನೇನಾದರೂ ಸೇರಿಸಬೇಕೇ? (ಐಚ್ಛಿಕ) | ☐ |
| `review.thanks` | Thanks for rating! Your feedback helps other customers. | रेटिंग के लिए धन्यवाद! आपकी राय दूसरे ग्राहकों के काम आती है। | ರೇಟಿಂಗ್‌ಗೆ ಧನ್ಯವಾದ! ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಇತರ ಗ್ರಾಹಕರಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ. | ☐ |
| `review.title` | Rate your order | अपने ऑर्डर को रेट करें | ನಿಮ್ಮ ಆರ್ಡರ್‌ಗೆ ರೇಟಿಂಗ್ ನೀಡಿ | ☐ |

## rr

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `rr.addPhotos` | Add photos | फ़ोटो जोड़ें | ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ | ☐ |
| `rr.admin.approve` | Approve and list it | मंज़ूर करें और लिस्ट करें | ಒಪ್ಪಿ ಪಟ್ಟಿ ಮಾಡಿ | ☐ |
| `rr.admin.approveConfirm` | Approve this restaurant? Its first outlet is created and shows on the vendor's restaurants page. | यह रेस्तरां मंज़ूर करें? इसका पहला आउटलेट बन जाएगा और विक्रेता के रेस्तरां पेज पर दिखेगा। | ಈ ರೆಸ್ಟೋರೆಂಟ್ ಅನ್ನು ಒಪ್ಪುವಿರಾ? ಇದರ ಮೊದಲ ಔಟ್‌ಲೆಟ್ ರಚನೆಯಾಗಿ ಮಾರಾಟಗಾರರ ರೆಸ್ಟೋರೆಂಟ್ ಪುಟದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `rr.admin.approvedNote` | Approved. The first outlet was created and is listed on the vendor's restaurants page. | मंज़ूर। पहला आउटलेट बन गया है और विक्रेता के रेस्तरां पेज पर लिस्ट है। | ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ. ಮೊದಲ ಔಟ್‌ಲೆಟ್ ರಚಿಸಲಾಗಿದೆ ಮತ್ತು ಮಾರಾಟಗಾರರ ರೆಸ್ಟೋರೆಂಟ್ ಪುಟದಲ್ಲಿ ಪಟ್ಟಿಯಾಗಿದೆ. | ☐ |
| `rr.admin.askMore` | Ask for more details | और जानकारी माँगें | ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿ | ☐ |
| `rr.admin.back` | All restaurant requests | सभी रेस्तरां अनुरोध | ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು | ☐ |
| `rr.admin.counts` | {waiting} waiting for a decision · {asked} waiting for the vendor's reply | {waiting} फ़ैसले के इंतज़ार में · {asked} विक्रेता के जवाब के इंतज़ार में | {waiting} ತೀರ್ಮಾನಕ್ಕಾಗಿ ಕಾಯುತ್ತಿವೆ · {asked} ಮಾರಾಟಗಾರರ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿವೆ | ☐ |
| `rr.admin.decide` | Your decision | आपका फ़ैसला | ನಿಮ್ಮ ತೀರ್ಮಾನ | ☐ |
| `rr.admin.decideHelp` | Approve it, ask the vendor for more details, or reject it with a reason. Nothing is listed until you approve. | इसे मंज़ूर करें, विक्रेता से और जानकारी माँगें, या कारण के साथ अस्वीकार करें। आपके मंज़ूर करने तक कुछ लिस्ट नहीं होता। | ಒಪ್ಪಿ, ಮಾರಾಟಗಾರರಿಂದ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿ, ಅಥವಾ ಕಾರಣದೊಂದಿಗೆ ತಿರಸ್ಕರಿಸಿ. ನೀವು ಒಪ್ಪುವವರೆಗೆ ಏನೂ ಪಟ್ಟಿಯಾಗುವುದಿಲ್ಲ. | ☐ |
| `rr.admin.emptyBody` | When a vendor sends in a new restaurant, it appears here. | जब कोई विक्रेता नया रेस्तरां भेजता है, वह यहाँ दिखता है। | ಮಾರಾಟಗಾರರು ಹೊಸ ರೆಸ್ಟೋರೆಂಟ್ ಕಳುಹಿಸಿದಾಗ ಅದು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. | ☐ |
| `rr.admin.emptyTitle` | No requests yet | अभी कोई अनुरोध नहीं | ಇನ್ನೂ ಯಾವುದೇ ವಿನಂತಿ ಇಲ್ಲ | ☐ |
| `rr.admin.from` | Sent by {who} ({vendor}) on {when} | {who} ({vendor}) ने {when} को भेजा | {who} ({vendor}) ಅವರು {when} ರಂದು ಕಳುಹಿಸಿದ್ದಾರೆ | ☐ |
| `rr.admin.help` | Vendors ask to list a restaurant here. Review the details, chat with them, then approve, ask for more or reject. | विक्रेता यहाँ रेस्तरां लिस्ट करने का अनुरोध करते हैं। जानकारी देखें, उनसे चैट करें, फिर मंज़ूर करें, और माँगें या अस्वीकार करें। | ಮಾರಾಟಗಾರರು ಇಲ್ಲಿ ರೆಸ್ಟೋರೆಂಟ್ ಪಟ್ಟಿ ಮಾಡಲು ವಿನಂತಿಸುತ್ತಾರೆ. ವಿವರ ನೋಡಿ, ಚಾಟ್ ಮಾಡಿ, ನಂತರ ಒಪ್ಪಿ, ಹೆಚ್ಚು ಕೇಳಿ ಅಥವಾ ತಿರಸ್ಕರಿಸಿ. | ☐ |
| `rr.admin.menuPhotos` | {menu} menu items · {photos} photos | {menu} मेन्यू आइटम · {photos} फ़ोटो | {menu} ಮೆನು ಐಟಂಗಳು · {photos} ಫೋಟೋಗಳು | ☐ |
| `rr.admin.note` | Message to the vendor | विक्रेता को संदेश | ಮಾರಾಟಗಾರರಿಗೆ ಸಂದೇಶ | ☐ |
| `rr.admin.noteNeeded` | Asking for details and rejecting need a message. Approving can have one too (optional). | जानकारी माँगने और अस्वीकार करने के लिए संदेश ज़रूरी है। मंज़ूरी के साथ भी एक दे सकते हैं (वैकल्पिक)। | ವಿವರ ಕೇಳಲು ಮತ್ತು ತಿರಸ್ಕರಿಸಲು ಸಂದೇಶ ಬೇಕು. ಒಪ್ಪುವಾಗಲೂ ಒಂದನ್ನು ನೀಡಬಹುದು (ಐಚ್ಛಿಕ). | ☐ |
| `rr.admin.open` | Open requests | अनुरोध खोलें | ವಿನಂತಿಗಳನ್ನು ತೆರೆಯಿರಿ | ☐ |
| `rr.admin.reject` | Reject | अस्वीकार करें | ತಿರಸ್ಕರಿಸಿ | ☐ |
| `rr.admin.rejectConfirm` | Reject this request? The vendor sees your reason and the chat closes. | यह अनुरोध अस्वीकार करें? विक्रेता आपका कारण देखेगा और चैट बंद हो जाएगी। | ಈ ವಿನಂತಿಯನ್ನು ತಿರಸ್ಕರಿಸುವಿರಾ? ಮಾರಾಟಗಾರರಿಗೆ ನಿಮ್ಮ ಕಾರಣ ಕಾಣಿಸುತ್ತದೆ ಮತ್ತು ಚಾಟ್ ಮುಚ್ಚುತ್ತದೆ. | ☐ |
| `rr.admin.reviewTitle` | Review restaurant request | रेस्तरां अनुरोध की समीक्षा | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿ ಪರಿಶೀಲನೆ | ☐ |
| `rr.admin.title` | Restaurant requests | रेस्तरां अनुरोध | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು | ☐ |
| `rr.backToRequest` | Back to the request | अनुरोध पर वापस | ವಿನಂತಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `rr.backToRestaurants` | Back to your restaurants | अपने रेस्तरां पर वापस | ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `rr.chat.attach` | Attach a file | फ़ाइल जोड़ें | ಫೈಲ್ ಲಗತ್ತಿಸಿ | ☐ |
| `rr.chat.closed` | This request is closed, so the chat is closed too. | यह अनुरोध बंद है, इसलिए चैट भी बंद है। | ಈ ವಿನಂತಿ ಮುಚ್ಚಲಾಗಿದೆ, ಆದ್ದರಿಂದ ಚಾಟ್ ಕೂಡ ಮುಚ್ಚಲಾಗಿದೆ. | ☐ |
| `rr.chat.file` | File {n} | फ़ाइल {n} | ಫೈಲ್ {n} | ☐ |
| `rr.chat.help` | Messages here go to the other side straight away. You can share photos and PDFs. | यहाँ के संदेश दूसरी तरफ़ तुरंत पहुँचते हैं। आप फ़ोटो और PDF साझा कर सकते हैं। | ಇಲ್ಲಿನ ಸಂದೇಶಗಳು ಇನ್ನೊಂದು ಬದಿಗೆ ತಕ್ಷಣ ತಲುಪುತ್ತವೆ. ನೀವು ಫೋಟೋ ಮತ್ತು PDF ಹಂಚಿಕೊಳ್ಳಬಹುದು. | ☐ |
| `rr.chat.removeFile` | Remove file {n} | फ़ाइल {n} हटाएँ | ಫೈಲ್ {n} ತೆಗೆಯಿರಿ | ☐ |
| `rr.chat.send` | Send | भेजें | ಕಳುಹಿಸಿ | ☐ |
| `rr.chat.title` | Chat | चैट | ಚಾಟ್ | ☐ |
| `rr.chat.write` | Write a message | संदेश लिखें | ಸಂದೇಶ ಬರೆಯಿರಿ | ☐ |
| `rr.chat.you` | You | आप | ನೀವು | ☐ |
| `rr.detailTitle` | Restaurant request | रेस्तरां अनुरोध | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿ | ☐ |
| `rr.editAndResubmit` | Edit and send again | बदलें और दोबारा भेजें | ಬದಲಿಸಿ ಮತ್ತೆ ಕಳುಹಿಸಿ | ☐ |
| `rr.editIntro` | Change what the admin asked about, then send the request again. Your chat stays as it is. | एडमिन ने जो पूछा है उसे बदलें, फिर अनुरोध दोबारा भेजें। आपकी चैट जैसी है वैसी रहेगी। | ಅಡ್ಮಿನ್ ಕೇಳಿದ್ದನ್ನು ಬದಲಿಸಿ, ನಂತರ ವಿನಂತಿಯನ್ನು ಮತ್ತೆ ಕಳುಹಿಸಿ. ನಿಮ್ಮ ಚಾಟ್ ಹಾಗೆಯೇ ಇರುತ್ತದೆ. | ☐ |
| `rr.editTitle` | Update your request | अपना अनुरोध अपडेट करें | ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ನವೀಕರಿಸಿ | ☐ |
| `rr.err.itemDesc` | Description | विवरण | ವಿವರ | ☐ |
| `rr.err.itemName` | Item name | आइटम का नाम | ಐಟಂ ಹೆಸರು | ☐ |
| `rr.err.message` | Message | संदेश | ಸಂದೇಶ | ☐ |
| `rr.event.approved` | Approved | मंज़ूर | ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ | ☐ |
| `rr.event.info_request` | More details asked for | और जानकारी माँगी गई | ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಲಾಗಿದೆ | ☐ |
| `rr.event.rejected` | Not approved | मंज़ूर नहीं | ಒಪ್ಪಿಗೆ ಇಲ್ಲ | ☐ |
| `rr.event.resubmitted` | Request sent again | अनुरोध दोबारा भेजा गया | ವಿನಂತಿ ಮತ್ತೆ ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `rr.event.submitted` | Request sent | अनुरोध भेजा गया | ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `rr.event.withdrawn` | Request withdrawn | अनुरोध वापस लिया गया | ವಿನಂತಿ ಹಿಂಪಡೆಯಲಾಗಿದೆ | ☐ |
| `rr.explain.Approved` | Approved! The restaurant is now on your restaurants page. | मंज़ूर हो गया! रेस्तरां अब आपके रेस्तरां पेज पर है। | ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ! ರೆಸ್ಟೋರೆಂಟ್ ಈಗ ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ ಪುಟದಲ್ಲಿದೆ. | ☐ |
| `rr.explain.Needs info` | The admin needs more details. Read their message below, update your request and send it again. | एडमिन को और जानकारी चाहिए। नीचे उनका संदेश पढ़ें, अनुरोध अपडेट करें और दोबारा भेजें। | ಅಡ್ಮಿನ್‌ಗೆ ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು. ಕೆಳಗಿನ ಸಂದೇಶ ಓದಿ, ವಿನಂತಿಯನ್ನು ನವೀಕರಿಸಿ ಮತ್ತೆ ಕಳುಹಿಸಿ. | ☐ |
| `rr.explain.Rejected` | This request was not approved: {reason} | यह अनुरोध मंज़ूर नहीं हुआ: {reason} | ಈ ವಿನಂತಿಗೆ ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿಲ್ಲ: {reason} | ☐ |
| `rr.explain.Submitted` | Your request is with the admin. You will get a message here as soon as there is news. | आपका अनुरोध एडमिन के पास है। कोई खबर आते ही आपको यहाँ संदेश मिलेगा। | ನಿಮ್ಮ ವಿನಂತಿ ಅಡ್ಮಿನ್ ಬಳಿ ಇದೆ. ಸುದ್ದಿ ಬಂದ ತಕ್ಷಣ ಇಲ್ಲಿ ಸಂದೇಶ ಸಿಗುತ್ತದೆ. | ☐ |
| `rr.explain.Withdrawn` | You withdrew this request. | आपने यह अनुरोध वापस ले लिया। | ನೀವು ಈ ವಿನಂತಿಯನ್ನು ಹಿಂಪಡೆದಿದ್ದೀರಿ. | ☐ |
| `rr.eyebrow` | Restaurant request | रेस्तरां अनुरोध | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿ | ☐ |
| `rr.f.addColor` | Add a colour | एक रंग जोड़ें | ಒಂದು ಬಣ್ಣ ಸೇರಿಸಿ | ☐ |
| `rr.f.addItem` | Add a menu item | मेन्यू आइटम जोड़ें | ಮೆನು ಐಟಂ ಸೇರಿಸಿ | ☐ |
| `rr.f.addLink` | Add another link | एक और लिंक जोड़ें | ಇನ್ನೊಂದು ಲಿಂಕ್ ಸೇರಿಸಿ | ☐ |
| `rr.f.addLogo` | Add a logo | लोगो जोड़ें | ಲೋಗೋ ಸೇರಿಸಿ | ☐ |
| `rr.f.address` | Address | पता | ವಿಳಾಸ | ☐ |
| `rr.f.area` | Area | इलाका | ಪ್ರದೇಶ | ☐ |
| `rr.f.bestTime` | Best time to call | कॉल करने का सबसे अच्छा समय | ಕರೆ ಮಾಡಲು ಉತ್ತಮ ಸಮಯ | ☐ |
| `rr.f.bestTimeHint` | For example, after 4 pm | जैसे शाम 4 बजे के बाद | ಉದಾಹರಣೆಗೆ ಸಂಜೆ 4ರ ನಂತರ | ☐ |
| `rr.f.branch` | Branch | शाखा | ಶಾಖೆ | ☐ |
| `rr.f.branchHint` | The area or name of this outlet, for example Indiranagar | इस आउटलेट का इलाका या नाम, जैसे इंदिरानगर | ಈ ಔಟ್‌ಲೆಟ್‌ನ ಪ್ರದೇಶ ಅಥವಾ ಹೆಸರು, ಉದಾಹರಣೆಗೆ ಇಂದಿರಾನಗರ | ☐ |
| `rr.f.changeLogo` | Change logo | लोगो बदलें | ಲೋಗೋ ಬದಲಿಸಿ | ☐ |
| `rr.f.colorN` | Colour {n} | रंग {n} | ಬಣ್ಣ {n} | ☐ |
| `rr.f.colors` | Brand colours | ब्रांड के रंग | ಬ್ರ್ಯಾಂಡ್ ಬಣ್ಣಗಳು | ☐ |
| `rr.f.colorsHint` | Up to {max} | अधिकतम {max} | ಗರಿಷ್ಠ {max} | ☐ |
| `rr.f.contactName` | Contact person | संपर्क व्यक्ति | ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ | ☐ |
| `rr.f.cuisine` | Cuisine | व्यंजन शैली | ಅಡುಗೆ ಶೈಲಿ | ☐ |
| `rr.f.cuisineHint` | For example, South Indian or wood-fired pizza | जैसे दक्षिण भारतीय या वुड-फ़ायर्ड पिज़्ज़ा | ಉದಾಹರಣೆಗೆ ದಕ್ಷಿಣ ಭಾರತೀಯ ಅಥವಾ ಕಟ್ಟಿಗೆ ಒಲೆಯ ಪಿಜ್ಜಾ | ☐ |
| `rr.f.email` | Email | ईमेल | ಇಮೇಲ್ | ☐ |
| `rr.f.fontFeel` | Lettering | अक्षरों की शैली | ಅಕ್ಷರ ಶೈಲಿ | ☐ |
| `rr.f.hours` | Opening hours | खुलने का समय | ತೆರೆಯುವ ಸಮಯ | ☐ |
| `rr.f.itemDesc` | Description of item {n} | आइटम {n} का विवरण | ಐಟಂ {n} ವಿವರ | ☐ |
| `rr.f.itemDescHint` | A short description (optional) | छोटा विवरण (वैकल्पिक) | ಸಣ್ಣ ವಿವರ (ಐಚ್ಛಿಕ) | ☐ |
| `rr.f.itemDiet` | Veg or non-veg for item {n} | आइटम {n} शाकाहारी या मांसाहारी | ಐಟಂ {n} ಸಸ್ಯಾಹಾರಿ ಅಥವಾ ಮಾಂಸಾಹಾರಿ | ☐ |
| `rr.f.itemName` | Menu item {n} | मेन्यू आइटम {n} | ಮೆನು ಐಟಂ {n} | ☐ |
| `rr.f.itemPrice` | Price of item {n} in rupees | आइटम {n} की कीमत रुपये में | ಐಟಂ {n} ಬೆಲೆ ರೂಪಾಯಿಗಳಲ್ಲಿ | ☐ |
| `rr.f.linkN` | Link {n} | लिंक {n} | ಲಿಂಕ್ {n} | ☐ |
| `rr.f.links` | Links that show the look you like | वे लिंक जो आपका पसंदीदा लुक दिखाएँ | ನಿಮಗೆ ಇಷ್ಟವಾದ ನೋಟವನ್ನು ತೋರಿಸುವ ಲಿಂಕ್‌ಗಳು | ☐ |
| `rr.f.linksHint` | Websites, Instagram or Pinterest pages, up to {max} | वेबसाइट, इंस्टाग्राम या पिंटरेस्ट पेज, अधिकतम {max} | ವೆಬ್‌ಸೈಟ್, ಇನ್‌ಸ್ಟಾಗ್ರಾಂ ಅಥವಾ ಪಿಂಟರೆಸ್ಟ್ ಪುಟಗಳು, ಗರಿಷ್ಠ {max} | ☐ |
| `rr.f.logo` | Logo | लोगो | ಲೋಗೋ | ☐ |
| `rr.f.logoHint` | (optional) | (वैकल्पिक) | (ಐಚ್ಛಿಕ) | ☐ |
| `rr.f.mood` | Describe the mood | माहौल बताइए | ವಾತಾವರಣವನ್ನು ವಿವರಿಸಿ | ☐ |
| `rr.f.moodHint` | What should it feel like to walk in? Colours, materials, music, anything that is you. | अंदर आने पर कैसा लगना चाहिए? रंग, सामग्री, संगीत, कुछ भी जो आपको दर्शाए। | ಒಳಗೆ ಬಂದಾಗ ಹೇಗೆ ಅನಿಸಬೇಕು? ಬಣ್ಣ, ಸಾಮಗ್ರಿ, ಸಂಗೀತ, ನಿಮ್ಮನ್ನು ತೋರಿಸುವ ಯಾವುದೇ ವಿಷಯ. | ☐ |
| `rr.f.noPreference` | No preference | कोई पसंद नहीं | ಯಾವುದೇ ಆದ್ಯತೆ ಇಲ್ಲ | ☐ |
| `rr.f.phone` | Mobile number | मोबाइल नंबर | ಮೊಬೈಲ್ ಸಂಖ್ಯೆ | ☐ |
| `rr.f.removeColor` | Remove colour {n} | रंग {n} हटाएँ | ಬಣ್ಣ {n} ತೆಗೆಯಿರಿ | ☐ |
| `rr.f.removeItem` | Remove item {n} | आइटम {n} हटाएँ | ಐಟಂ {n} ತೆಗೆಯಿರಿ | ☐ |
| `rr.f.removeLogo` | Remove logo | लोगो हटाएँ | ಲೋಗೋ ತೆಗೆಯಿರಿ | ☐ |
| `rr.f.restaurantName` | Restaurant name | रेस्तरां का नाम | ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು | ☐ |
| `rr.f.resubmitNote` | A note for the admin (optional) | एडमिन के लिए एक नोट (वैकल्पिक) | ಅಡ್ಮಿನ್‌ಗೆ ಒಂದು ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ) | ☐ |
| `rr.f.room` | The room you imagine | आपके मन का कमरा | ನೀವು ಊಹಿಸುವ ಕೋಣೆ | ☐ |
| `rr.f.roomHint` | We build a 3D walkthrough for each restaurant. This is only a starting idea. | हम हर रेस्तरां के लिए 3D वॉकथ्रू बनाते हैं। यह बस एक शुरुआती विचार है। | ನಾವು ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ 3D ವಾಕ್‌ಥ್ರೂ ಮಾಡುತ್ತೇವೆ. ಇದು ಕೇವಲ ಆರಂಭಿಕ ಕಲ್ಪನೆ. | ☐ |
| `rr.f.styles` | Looks that suit you | आपको जँचने वाले लुक | ನಿಮಗೆ ಹೊಂದುವ ನೋಟಗಳು | ☐ |
| `rr.f.stylesHint` | Choose up to {max} | अधिकतम {max} चुनें | ಗರಿಷ್ಠ {max} ಆರಿಸಿ | ☐ |
| `rr.f.tagline` | Tagline | टैगलाइन | ಟ್ಯಾಗ್‌ಲೈನ್ | ☐ |
| `rr.f.taglineHint` | One line that says what you are, for example gourmet sandwiches & wraps | एक पंक्ति जो बताए कि आप क्या हैं, जैसे गॉरमे सैंडविच और रैप | ನೀವು ಏನೆಂದು ಹೇಳುವ ಒಂದು ಸಾಲು, ಉದಾಹರಣೆಗೆ ಗೌರ್ಮೆ ಸ್ಯಾಂಡ್‌ವಿಚ್ ಮತ್ತು ರ್ಯಾಪ್‌ಗಳು | ☐ |
| `rr.font.clean` | Clean and modern | साफ़ और आधुनिक | ಸ್ವಚ್ಛ ಮತ್ತು ಆಧುನಿಕ | ☐ |
| `rr.font.poster` | Bold poster letters | मोटे पोस्टर अक्षर | ದಪ್ಪ ಪೋಸ್ಟರ್ ಅಕ್ಷರಗಳು | ☐ |
| `rr.font.rounded` | Friendly and rounded | दोस्ताना और गोल | ಸ್ನೇಹಪರ ಮತ್ತು ದುಂಡಗಿನ | ☐ |
| `rr.font.script` | Handwritten touches | हाथ से लिखे जैसे अक्षर | ಕೈಬರಹದ ಸ್ಪರ್ಶ | ☐ |
| `rr.font.serif` | Classic serif | क्लासिक सेरिफ़ | ಕ್ಲಾಸಿಕ್ ಸೆರಿಫ್ | ☐ |
| `rr.goToRestaurants` | Go to your restaurants | अपने रेस्तरां देखें | ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳನ್ನು ನೋಡಿ | ☐ |
| `rr.hub.help` | A new restaurant goes to an admin first. You can chat with them here; it is listed once they approve it. | नया रेस्तरां पहले एडमिन के पास जाता है। आप यहाँ उनसे चैट कर सकते हैं; मंज़ूरी के बाद ही यह लिस्ट होता है। | ಹೊಸ ರೆಸ್ಟೋರೆಂಟ್ ಮೊದಲು ಅಡ್ಮಿನ್ ಬಳಿ ಹೋಗುತ್ತದೆ. ನೀವು ಇಲ್ಲಿ ಅವರೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಬಹುದು; ಅವರು ಒಪ್ಪಿದ ನಂತರವೇ ಪಟ್ಟಿಯಾಗುತ್ತದೆ. | ☐ |
| `rr.hub.reply` | Reply needed | जवाब चाहिए | ಉತ್ತರ ಬೇಕು | ☐ |
| `rr.hub.title` | Restaurant requests | रेस्तरां अनुरोध | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು | ☐ |
| `rr.newIntro` | Tell us about your restaurant. An admin reviews every request, may ask you for more details in a chat, and lists it once they approve. Each restaurant gets its own look, so the more you share, the better. | अपने रेस्तरां के बारे में बताइए। हर अनुरोध को एक एडमिन देखता है, चैट में आपसे और जानकारी माँग सकता है, और मंज़ूर करने के बाद ही इसे लिस्ट करता है। हर रेस्तरां को अपना अलग लुक मिलता है, इसलिए जितना ज़्यादा बताएँगे, उतना अच्छा। | ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ ಬಗ್ಗೆ ತಿಳಿಸಿ. ಪ್ರತಿ ವಿನಂತಿಯನ್ನು ಒಬ್ಬ ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸುತ್ತಾರೆ, ಚಾಟ್‌ನಲ್ಲಿ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಬಹುದು, ಮತ್ತು ಒಪ್ಪಿದ ನಂತರವೇ ಪಟ್ಟಿ ಮಾಡುತ್ತಾರೆ. ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೂ ತನ್ನದೇ ನೋಟ ಸಿಗುತ್ತದೆ, ಹೆಚ್ಚು ತಿಳಿಸಿದಷ್ಟೂ ಒಳ್ಳೆಯದು. | ☐ |
| `rr.newTitle` | Add a restaurant | रेस्तरां जोड़ें | ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ | ☐ |
| `rr.notAvailable` | Restaurant requests are not switched on for the live database yet. | रेस्तरां अनुरोध अभी लाइव डेटाबेस के लिए चालू नहीं हैं। | ರೆಸ್ಟೋರೆಂಟ್ ವಿನಂತಿಗಳು ಲೈವ್ ಡೇಟಾಬೇಸ್‌ಗೆ ಇನ್ನೂ ಆನ್ ಆಗಿಲ್ಲ. | ☐ |
| `rr.photoCount` | {n} added · at least {min}, up to {max} | {n} जोड़े गए · कम से कम {min}, अधिकतम {max} | {n} ಸೇರಿಸಲಾಗಿದೆ · ಕನಿಷ್ಠ {min}, ಗರಿಷ್ಠ {max} | ☐ |
| `rr.photoN` | Photo {n} | फ़ोटो {n} | ಫೋಟೋ {n} | ☐ |
| `rr.progress` | Where your request is | आपका अनुरोध कहाँ है | ನಿಮ್ಮ ವಿನಂತಿ ಎಲ್ಲಿದೆ | ☐ |
| `rr.removePhoto` | Remove photo {n} | फ़ोटो {n} हटाएँ | ಫೋಟೋ {n} ತೆಗೆಯಿರಿ | ☐ |
| `rr.resubmit` | Send the request again | अनुरोध दोबारा भेजें | ವಿನಂತಿಯನ್ನು ಮತ್ತೆ ಕಳುಹಿಸಿ | ☐ |
| `rr.resubmitExplain` | The admin sees your changes straight away and the request goes back to waiting for a decision. | एडमिन को आपके बदलाव तुरंत दिखते हैं और अनुरोध फिर से फ़ैसले का इंतज़ार करता है। | ಅಡ್ಮಿನ್‌ಗೆ ನಿಮ್ಮ ಬದಲಾವಣೆಗಳು ತಕ್ಷಣ ಕಾಣುತ್ತವೆ ಮತ್ತು ವಿನಂತಿ ಮತ್ತೆ ತೀರ್ಮಾನಕ್ಕಾಗಿ ಕಾಯುತ್ತದೆ. | ☐ |
| `rr.revision` | Version {n} | संस्करण {n} | ಆವೃತ್ತಿ {n} | ☐ |
| `rr.role.admin` | Admin | एडमिन | ಅಡ್ಮಿನ್ | ☐ |
| `rr.role.vendor` | Restaurant | रेस्तरां | ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `rr.room.diner` | A straight diner | सीधा डाइनर | ನೇರ ಡೈನರ್ | ☐ |
| `rr.room.garden` | A garden courtyard | बगीचे वाला आँगन | ತೋಟದ ಅಂಗಳ | ☐ |
| `rr.room.hall` | A long dining hall | लंबा डाइनिंग हॉल | ಉದ್ದದ ಊಟದ ಹಾಲ್ | ☐ |
| `rr.room.open` | Something else (I will describe it) | कुछ और (मैं बताऊँगा/बताऊँगी) | ಬೇರೆ ಏನಾದರೂ (ನಾನು ವಿವರಿಸುತ್ತೇನೆ) | ☐ |
| `rr.room.round` | A round open kitchen | गोल खुली रसोई | ದುಂಡಗಿನ ತೆರೆದ ಅಡುಗೆಮನೆ | ☐ |
| `rr.sec.branch` | First branch | पहली शाखा | ಮೊದಲ ಶಾಖೆ | ☐ |
| `rr.sec.branchHelp` | Where customers will find this restaurant first. You can add more branches after it is listed. | ग्राहक इस रेस्तरां को सबसे पहले कहाँ पाएँगे। लिस्ट होने के बाद आप और शाखाएँ जोड़ सकते हैं। | ಗ್ರಾಹಕರಿಗೆ ಈ ರೆಸ್ಟೋರೆಂಟ್ ಮೊದಲು ಎಲ್ಲಿ ಸಿಗುತ್ತದೆ. ಪಟ್ಟಿಯಾದ ನಂತರ ಹೆಚ್ಚಿನ ಶಾಖೆಗಳನ್ನು ಸೇರಿಸಬಹುದು. | ☐ |
| `rr.sec.contact` | Contact | संपर्क | ಸಂಪರ್ಕ | ☐ |
| `rr.sec.contactHelp` | So we can reach you if we have questions. | ताकि सवाल होने पर हम आपसे संपर्क कर सकें। | ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ನಾವು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು. | ☐ |
| `rr.sec.menu` | Menu | मेन्यू | ಮೆನು | ☐ |
| `rr.sec.menuHelp` | Add at least {min} dishes with their prices. Mains and sides are best; the walkthrough shows five to eight of them. | कम से कम {min} व्यंजन उनकी कीमतों के साथ जोड़ें। मुख्य व्यंजन और साइड सबसे अच्छे हैं; वॉकथ्रू में उनमें से पाँच से आठ दिखते हैं। | ಕನಿಷ್ಠ {min} ಖಾದ್ಯಗಳನ್ನು ಬೆಲೆಯೊಂದಿಗೆ ಸೇರಿಸಿ. ಮುಖ್ಯ ಖಾದ್ಯ ಮತ್ತು ಸೈಡ್‌ಗಳು ಉತ್ತಮ; ವಾಕ್‌ಥ್ರೂ ಅವುಗಳಲ್ಲಿ ಐದರಿಂದ ಎಂಟು ತೋರಿಸುತ್ತದೆ. | ☐ |
| `rr.sec.photos` | Photos | फ़ोटो | ಫೋಟೋಗಳು | ☐ |
| `rr.sec.photosHelp` | Add at least {min}: the shopfront, the inside and the food. Clear, well-lit pictures, JPG, PNG or WebP, up to 3 MB each. | कम से कम {min} जोड़ें: दुकान का सामने का हिस्सा, अंदर का हिस्सा और खाना। साफ़, अच्छी रोशनी वाली तस्वीरें, JPG, PNG या WebP, हर एक अधिकतम 3 MB। | ಕನಿಷ್ಠ {min} ಸೇರಿಸಿ: ಅಂಗಡಿಯ ಮುಂಭಾಗ, ಒಳಭಾಗ ಮತ್ತು ಆಹಾರ. ಸ್ಪಷ್ಟ, ಚೆನ್ನಾಗಿ ಬೆಳಕಿರುವ ಚಿತ್ರಗಳು, JPG, PNG ಅಥವಾ WebP, ಪ್ರತಿಯೊಂದು ಗರಿಷ್ಠ 3 MB. | ☐ |
| `rr.sec.restaurant` | Your restaurant | आपका रेस्तरां | ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `rr.sec.restaurantHelp` | The name people will see on the marketplace. | वह नाम जो लोग मार्केटप्लेस पर देखेंगे। | ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಜನರು ನೋಡುವ ಹೆಸರು. | ☐ |
| `rr.sec.theme` | Look and theme | लुक और थीम | ನೋಟ ಮತ್ತು ಥೀಮ್ | ☐ |
| `rr.sec.themeHelp` | Every restaurant gets its own look and 3D walkthrough, made by our team. Tell us what you want it to feel like. | हर रेस्तरां को हमारी टीम का बनाया अपना लुक और 3D वॉकथ्रू मिलता है। बताइए कि आप उसे कैसा महसूस कराना चाहते हैं। | ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೂ ನಮ್ಮ ತಂಡ ಮಾಡುವ ತನ್ನದೇ ನೋಟ ಮತ್ತು 3D ವಾಕ್‌ಥ್ರೂ ಸಿಗುತ್ತದೆ. ಅದು ಹೇಗೆ ಅನಿಸಬೇಕೆಂದು ತಿಳಿಸಿ. | ☐ |
| `rr.sending` | Sending… | भेजा जा रहा है… | ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `rr.showDetails` | Show what you sent | आपने जो भेजा वह देखें | ನೀವು ಕಳುಹಿಸಿದ್ದನ್ನು ತೋರಿಸಿ | ☐ |
| `rr.status.Approved` | Approved and listed | मंज़ूर और लिस्ट | ಒಪ್ಪಿಗೆ ಮತ್ತು ಪಟ್ಟಿಯಾಗಿದೆ | ☐ |
| `rr.status.Needs info` | Admin asked for more details | एडमिन ने और जानकारी माँगी | ಅಡ್ಮಿನ್ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಿದ್ದಾರೆ | ☐ |
| `rr.status.Rejected` | Not approved | मंज़ूर नहीं | ಒಪ್ಪಿಗೆ ಇಲ್ಲ | ☐ |
| `rr.status.Submitted` | Waiting for the admin | एडमिन का इंतज़ार | ಅಡ್ಮಿನ್‌ಗಾಗಿ ಕಾಯುತ್ತಿದೆ | ☐ |
| `rr.status.Withdrawn` | Withdrawn | वापस लिया गया | ಹಿಂಪಡೆಯಲಾಗಿದೆ | ☐ |
| `rr.step.listed` | Listed | लिस्ट हो गया | ಪಟ್ಟಿಯಾಗಿದೆ | ☐ |
| `rr.step.moreInfo` | More details needed | और जानकारी चाहिए | ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕು | ☐ |
| `rr.step.rejected` | Not approved | मंज़ूर नहीं हुआ | ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿಲ್ಲ | ☐ |
| `rr.step.review` | Admin is reviewing | एडमिन देख रहा है | ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ | ☐ |
| `rr.step.sent` | Sent | भेजा गया | ಕಳುಹಿಸಲಾಗಿದೆ | ☐ |
| `rr.step.withdrawn` | Withdrawn | वापस लिया गया | ಹಿಂಪಡೆಯಲಾಗಿದೆ | ☐ |
| `rr.style.bold` | Bold and street | बोल्ड और स्ट्रीट | ಬೋಲ್ಡ್ ಮತ್ತು ಸ್ಟ್ರೀಟ್ | ☐ |
| `rr.style.classic` | Classic | क्लासिक | ಕ್ಲಾಸಿಕ್ | ☐ |
| `rr.style.cosy` | Cosy and warm | आरामदायक और गर्म | ಆರಾಮದಾಯಕ ಮತ್ತು ಬೆಚ್ಚಗಿನ | ☐ |
| `rr.style.elegant` | Elegant | सुरुचिपूर्ण | ಸೊಗಸಾದ | ☐ |
| `rr.style.modern` | Modern and minimal | आधुनिक और सादा | ಆಧುನಿಕ ಮತ್ತು ಸರಳ | ☐ |
| `rr.style.playful` | Playful and colourful | चंचल और रंगीन | ಲವಲವಿಕೆಯ ಮತ್ತು ವರ್ಣರಂಜಿತ | ☐ |
| `rr.style.rustic` | Rustic and traditional | देहाती और पारंपरिक | ಗ್ರಾಮೀಣ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ | ☐ |
| `rr.submit` | Send to the admin | एडमिन को भेजें | ಅಡ್ಮಿನ್‌ಗೆ ಕಳುಹಿಸಿ | ☐ |
| `rr.submitExplain` | Nothing is listed yet. An admin reviews your request and may ask you for more details in a chat. | अभी कुछ लिस्ट नहीं होता। एडमिन आपका अनुरोध देखता है और चैट में आपसे और जानकारी माँग सकता है। | ಇನ್ನೂ ಏನೂ ಪಟ್ಟಿಯಾಗುವುದಿಲ್ಲ. ಅಡ್ಮಿನ್ ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ ಮತ್ತು ಚಾಟ್‌ನಲ್ಲಿ ಹೆಚ್ಚಿನ ವಿವರ ಕೇಳಬಹುದು. | ☐ |
| `rr.sum.restaurant` | Restaurant | रेस्तरां | ರೆಸ್ಟೋರೆಂಟ್ | ☐ |
| `rr.updated` | updated {when} | अपडेट: {when} | ನವೀಕರಿಸಲಾಗಿದೆ: {when} | ☐ |
| `rr.uploading` | Uploading… | अपलोड हो रहा है… | ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ… | ☐ |
| `rr.withdraw` | Withdraw request | अनुरोध वापस लें | ವಿನಂತಿ ಹಿಂಪಡೆಯಿರಿ | ☐ |
| `rr.withdrawConfirm` | Withdraw this request? You can send a new one later. | यह अनुरोध वापस लें? आप बाद में नया भेज सकते हैं। | ಈ ವಿನಂತಿಯನ್ನು ಹಿಂಪಡೆಯಬೇಕೇ? ನೀವು ನಂತರ ಹೊಸದನ್ನು ಕಳುಹಿಸಬಹುದು. | ☐ |

## rs

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `rs.checking` | Checking… | जाँच हो रही है… | ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `rs.code` | Verification code | सत्यापन कोड | ಪರಿಶೀಲನಾ ಕೋಡ್ | ☐ |
| `rs.codeSent` | We sent a 6-digit code to {phone}. It works for 5 minutes. | हमने {phone} पर 6 अंकों का कोड भेजा है। यह 5 मिनट तक चलेगा। | ನಾವು {phone} ಗೆ 6 ಅಂಕಿಯ ಕೋಡ್ ಕಳುಹಿಸಿದ್ದೇವೆ. ಇದು 5 ನಿಮಿಷ ಕೆಲಸ ಮಾಡುತ್ತದೆ. | ☐ |
| `rs.createIntro` | Create your account with your phone number. We text you a code to check it is yours. | अपने फ़ोन नंबर से खाता बनाएँ। हम एक कोड भेजते हैं ताकि पता चले कि नंबर आपका है। | ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಖಾತೆ ರಚಿಸಿ. ಸಂಖ್ಯೆ ನಿಮ್ಮದೇ ಎಂದು ಪರಿಶೀಲಿಸಲು ನಾವು ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ. | ☐ |
| `rs.demoCode1` | Demo: no SMS is sent. Enter the code | डेमो: कोई SMS नहीं भेजा जाता। यह कोड दर्ज करें | ಡೆಮೊ: ಯಾವುದೇ SMS ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ. ಈ ಕೋಡ್ ನಮೂದಿಸಿ | ☐ |
| `rs.demoCode2` | . | । | . | ☐ |
| `rs.enterCode` | Enter the 6-digit code for {phone}. | {phone} के लिए 6 अंकों का कोड दर्ज करें। | {phone} ಗಾಗಿ 6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ. | ☐ |
| `rs.enterPhone` | Enter your mobile number. We'll send a code. | अपना मोबाइल नंबर दर्ज करें। हम एक कोड भेजेंगे। | ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. ನಾವು ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ. | ☐ |
| `rs.firstTime` | (first time only) | (केवल पहली बार) | (ಮೊದಲ ಬಾರಿ ಮಾತ್ರ) | ☐ |
| `rs.googleAs` | You are signed in with Google as {name} ({email}). Now confirm your phone number to finish registering. | आप Google से {name} ({email}) के रूप में जुड़े हैं। अब पंजीकरण पूरा करने के लिए अपना फ़ोन नंबर पक्का करें। | ನೀವು Google ನಿಂದ {name} ({email}) ಆಗಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ. ಈಗ ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಲು ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ದೃಢೀಕರಿಸಿ. | ☐ |
| `rs.googleCreate` | Sign up with Google | Google से साइन अप करें | Google ನಿಂದ ಸೈನ್ ಅಪ್ ಮಾಡಿ | ☐ |
| `rs.label.customer` | customer | ग्राहक | ಗ್ರಾಹಕ | ☐ |
| `rs.label.ngo` | NGO | संस्था | ಸಂಸ್ಥೆ | ☐ |
| `rs.label.vendor` | vendor | वेंडर | ವೆಂಡರ್ | ☐ |
| `rs.mobile` | Mobile number | मोबाइल नंबर | ಮೊಬೈಲ್ ಸಂಖ್ಯೆ | ☐ |
| `rs.moreAccounts` | More demo accounts | और डेमो खाते | ಇನ್ನಷ್ಟು ಡೆಮೊ ಖಾತೆಗಳು | ☐ |
| `rs.n.google_cancelled` | Google sign-in was cancelled. | Google साइन-इन रद्द किया गया। | Google ಸೈನ್-ಇನ್ ರದ್ದಾಯಿತು. | ☐ |
| `rs.n.google_email` | Google has not verified this e-mail address, so it cannot be used here. | Google ने इस ई-मेल पते की पुष्टि नहीं की है, इसलिए इसे यहाँ इस्तेमाल नहीं किया जा सकता। | Google ಈ ಇ-ಮೇಲ್ ವಿಳಾಸವನ್ನು ದೃಢೀಕರಿಸಿಲ್ಲ, ಆದ್ದರಿಂದ ಇಲ್ಲಿ ಬಳಸಲಾಗದು. | ☐ |
| `rs.n.google_failed` | Google sign-in did not work. Please try again, or use your phone number. | Google साइन-इन नहीं हो पाया। फिर कोशिश करें या फ़ोन नंबर इस्तेमाल करें। | Google ಸೈನ್-ಇನ್ ಕೆಲಸ ಮಾಡಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆ ಬಳಸಿ. | ☐ |
| `rs.n.google_off` | Google sign-in is not set up yet. Use your phone number. | Google साइन-इन अभी चालू नहीं है। अपने फ़ोन नंबर से जाएँ। | Google ಸೈನ್-ಇನ್ ಇನ್ನೂ ಸಿದ್ಧವಾಗಿಲ್ಲ. ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ ಬಳಸಿ. | ☐ |
| `rs.n.rate_limited` | Too many attempts. Please wait a moment and try again. | बहुत ज़्यादा कोशिशें। थोड़ा रुककर फिर कोशिश करें। | ತುಂಬಾ ಪ್ರಯತ್ನಗಳು. ಸ್ವಲ್ಪ ಕಾಯಿರಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `rs.name` | Your name | आपका नाम | ನಿಮ್ಮ ಹೆಸರು | ☐ |
| `rs.optionalFirst` | (optional, first time only) | (वैकल्पिक, केवल पहली बार) | (ಐಚ್ಛಿಕ, ಮೊದಲ ಬಾರಿ ಮಾತ್ರ) | ☐ |
| `rs.or` | or | या | ಅಥವಾ | ☐ |
| `rs.otherNumber` | Use a different number | दूसरा नंबर इस्तेमाल करें | ಬೇರೆ ಸಂಖ್ಯೆ ಬಳಸಿ | ☐ |
| `rs.pickOther` | Pick a different side | दूसरा पक्ष चुनें | ಬೇರೆ ಕಡೆ ಆರಿಸಿ | ☐ |
| `rs.referral` | Referral code | रेफ़रल कोड | ರೆಫರಲ್ ಕೋಡ್ | ☐ |
| `rs.resend` | Send a new code | नया कोड भेजें | ಹೊಸ ಕೋಡ್ ಕಳುಹಿಸಿ | ☐ |
| `rs.resendIn` | New code in {n} s | {n} सेकंड में नया कोड | {n} ಸೆಕೆಂಡ್‌ನಲ್ಲಿ ಹೊಸ ಕೋಡ್ | ☐ |
| `rs.sendCode` | Send code | कोड भेजें | ಕೋಡ್ ಕಳುಹಿಸಿ | ☐ |
| `rs.sending` | Sending… | भेज रहे हैं… | ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `rs.side` | {role} side | {role} पक्ष | {role} ಕಡೆ | ☐ |
| `rs.signInAs` | Sign in as a {role} | {role} के रूप में साइन इन करें | {role} ಆಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `rs.signinFailed` | Sign-in failed. | साइन-इन नहीं हो सका। | ಸೈನ್-ಇನ್ ವಿಫಲವಾಯಿತು. | ☐ |
| `rs.signupFailed` | Sign-up failed. | साइन-अप नहीं हो सका। | ಸೈನ್-ಅಪ್ ವಿಫಲವಾಯಿತು. | ☐ |
| `rs.skip` | Skip, use demo {role} | छोड़ें, डेमो {role} इस्तेमाल करें | ಬಿಟ್ಟು, ಡೆಮೊ {role} ಬಳಸಿ | ☐ |
| `rs.skipAria` | Skip sign-in and use the demo {role} account | साइन-इन छोड़ें और डेमो {role} खाता इस्तेमाल करें | ಸೈನ್ ಇನ್ ಬಿಟ್ಟು ಡೆಮೊ {role} ಖಾತೆ ಬಳಸಿ | ☐ |
| `rs.skipNote` | Demo only: signs you in as {name}. | केवल डेमो: आपको {name} के रूप में साइन इन करता है। | ಡೆಮೊ ಮಾತ್ರ: ನಿಮ್ಮನ್ನು {name} ಆಗಿ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತದೆ. | ☐ |
| `rs.sub.customer` | Grab discounted surplus from kitchens near you tonight. | आज रात अपने पास के किचन से छूट पर बचा खाना पाएँ। | ಇಂದು ರಾತ್ರಿ ನಿಮ್ಮ ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳಿಂದ ರಿಯಾಯಿತಿಯಲ್ಲಿ ಉಳಿದ ಆಹಾರ ಪಡೆಯಿರಿ. | ☐ |
| `rs.sub.ngo` | Claim free leftovers and get them to people who need them. | मुफ़्त बचा खाना लें और ज़रूरतमंद लोगों तक पहुँचाएँ। | ಉಚಿತ ಉಳಿದ ಆಹಾರ ಪಡೆದು ಅಗತ್ಯವಿರುವವರಿಗೆ ತಲುಪಿಸಿ. | ☐ |
| `rs.sub.vendor` | Turn today's extra into rescued meals in under a minute. | आज का बचा हुआ खाना एक मिनट से कम में बचाए गए भोजन में बदलें। | ಇಂದಿನ ಹೆಚ್ಚುವರಿ ಆಹಾರವನ್ನು ಒಂದು ನಿಮಿಷದೊಳಗೆ ಉಳಿಸಿದ ಊಟಗಳಾಗಿ ಬದಲಿಸಿ. | ☐ |
| `rs.switching` | You're signed in as {name} ({from}). Continuing here switches you to a {to} account. | आप {name} ({from}) के रूप में साइन इन हैं। यहाँ आगे बढ़ने पर आप {to} खाते में बदल जाएँगे। | ನೀವು {name} ({from}) ಆಗಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ. ಇಲ್ಲಿ ಮುಂದುವರಿದರೆ ನೀವು {to} ಖಾತೆಗೆ ಬದಲಾಗುತ್ತೀರಿ. | ☐ |
| `rs.title.customer` | FIND FOOD NEAR ME | पास में खाना खोजें | ಹತ್ತಿರದಲ್ಲಿ ಆಹಾರ ಹುಡುಕಿ | ☐ |
| `rs.title.ngo` | COLLECT AS AN NGO | संस्था बनकर खाना लें | ಸಂಸ್ಥೆಯಾಗಿ ಆಹಾರ ಪಡೆಯಿರಿ | ☐ |
| `rs.title.vendor` | LIST SURPLUS AS A VENDOR | वेंडर बनकर बचा खाना बेचें | ವೆಂಡರ್ ಆಗಿ ಉಳಿದ ಆಹಾರ ಮಾರಿ | ☐ |
| `rs.verify` | Verify and continue | सत्यापित करें और आगे बढ़ें | ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಸಿ | ☐ |
| `rs.word.customer` | EAT | खाएँ | ತಿನ್ನಿ | ☐ |
| `rs.word.ngo` | FEED | खिलाएँ | ಉಣಿಸಿ | ☐ |
| `rs.word.vendor` | LIST | बेचें | ಮಾರಿ | ☐ |

## scan

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `scan.camUnavailable` | Camera unavailable ({reason}). Use the 4-digit code. | कैमरा उपलब्ध नहीं ({reason})। 4 अंकों का कोड इस्तेमाल करें। | ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ ({reason}). 4 ಅಂಕಿಯ ಕೋಡ್ ಬಳಸಿ. | ☐ |
| `scan.checking` | Checking… | जाँच हो रही है… | ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ… | ☐ |
| `scan.codeAria` | 4-digit pickup code | 4 अंकों का पिकअप कोड | 4 ಅಂಕಿಯ ಪಿಕಪ್ ಕೋಡ್ | ☐ |
| `scan.collect` | Collect ₹{amount} now (pay at pickup) — recorded as Paid at Pickup. | अभी ₹{amount} लें (पिकअप पर भुगतान) — 'पिकअप पर भुगतान किया' दर्ज होगा। | ಈಗ ₹{amount} ಪಡೆಯಿರಿ (ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿ) — 'ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿಸಲಾಗಿದೆ' ಎಂದು ದಾಖಲಾಗುತ್ತದೆ. | ☐ |
| `scan.dropped` | A saved scan waited more than 10 minutes and was dropped. Scan it again. | एक सेव किया स्कैन 10 मिनट से ज़्यादा इंतज़ार में रहा और हटा दिया गया। उसे फिर से स्कैन करें। | ಉಳಿಸಿದ ಒಂದು ಸ್ಕ್ಯಾನ್ 10 ನಿಮಿಷಕ್ಕಿಂತ ಹೆಚ್ಚು ಕಾದಿತು ಮತ್ತು ತೆಗೆದುಹಾಕಲಾಯಿತು. ಮತ್ತೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ. | ☐ |
| `scan.enterCode` | Or enter the 4-digit code | या 4 अंकों का कोड डालें | ಅಥವಾ 4 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ | ☐ |
| `scan.handOver` | Hand over {qty} × {title}. Marked Picked up; code is now invalid. | {qty} × {title} सौंपें। 'ले लिया गया' दर्ज हो गया; कोड अब मान्य नहीं है। | {qty} × {title} ಹಸ್ತಾಂತರಿಸಿ. 'ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ' ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ; ಕೋಡ್ ಈಗ ಅಮಾನ್ಯ. | ☐ |
| `scan.notAccepted` | NOT ACCEPTED | स्वीकार नहीं किया गया | ಸ್ವೀಕರಿಸಲಾಗಿಲ್ಲ | ☐ |
| `scan.onboarding` | Onboarding | ऑनबोर्डिंग | ಆನ್‌ಬೋರ್ಡಿಂಗ್ | ☐ |
| `scan.onlyApproved` | Only approved vendors can hand over orders. | सिर्फ़ स्वीकृत विक्रेता ही ऑर्डर सौंप सकते हैं। | ಅನುಮೋದಿತ ಮಾರಾಟಗಾರರು ಮಾತ್ರ ಆರ್ಡರ್ ಹಸ್ತಾಂತರಿಸಬಹುದು. | ☐ |
| `scan.permDenied` | permission denied | अनुमति नहीं मिली | ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ | ☐ |
| `scan.scanQr` | Scan pickup QR | पिकअप QR स्कैन करें | ಪಿಕಪ್ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ | ☐ |
| `scan.startCam` | Start camera | कैमरा चालू करें | ಕ್ಯಾಮೆರಾ ಆರಂಭಿಸಿ | ☐ |
| `scan.stopCam` | Stop camera | कैमरा बंद करें | ಕ್ಯಾಮೆರಾ ನಿಲ್ಲಿಸಿ | ☐ |
| `scan.title` | SCAN & HAND OVER | स्कैन करें और सौंपें | ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಮತ್ತು ಹಸ್ತಾಂತರಿಸಿ | ☐ |
| `scan.verified` | VERIFIED · {ref} | सत्यापित · {ref} | ಪರಿಶೀಲಿಸಲಾಗಿದೆ · {ref} | ☐ |
| `scan.verify` | Verify & hand over | सत्यापित करें और सौंपें | ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಹಸ್ತಾಂತರಿಸಿ | ☐ |
| `scan.waiting` | No connection. {n} saved: they will be sent when you are online (kept for up to 10 minutes). | कनेक्शन नहीं है। {n} सेव हुए: ऑनलाइन होते ही भेजे जाएँगे (अधिकतम 10 मिनट तक रखे जाते हैं)। | ಸಂಪರ್ಕವಿಲ್ಲ. {n} ಉಳಿಸಲಾಗಿದೆ: ಆನ್‌ಲೈನ್ ಆದ ತಕ್ಷಣ ಕಳುಹಿಸಲಾಗುತ್ತದೆ (ಗರಿಷ್ಠ 10 ನಿಮಿಷ ಇಡಲಾಗುತ್ತದೆ). | ☐ |

## sched

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `sched.active` | Active | चालू | ಸಕ್ರಿಯ | ☐ |
| `sched.add` | Add a schedule | शेड्यूल जोड़ें | ವೇಳಾಪಟ್ಟಿ ಸೇರಿಸಿ | ☐ |
| `sched.days` | Days | दिन | ದಿನಗಳು | ☐ |
| `sched.declaration` | I confirm the food-safety declaration for every listing this schedule publishes. | मैं इस शेड्यूल से प्रकाशित हर लिस्टिंग के लिए खाद्य-सुरक्षा घोषणा की पुष्टि करता/करती हूँ। | ಈ ವೇಳಾಪಟ್ಟಿ ಪ್ರಕಟಿಸುವ ಪ್ರತಿ ಲಿಸ್ಟಿಂಗ್‌ಗೆ ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆಯನ್ನು ನಾನು ದೃಢೀಕರಿಸುತ್ತೇನೆ. | ☐ |
| `sched.delete` | Delete schedule | शेड्यूल हटाएँ | ವೇಳಾಪಟ್ಟಿ ಅಳಿಸಿ | ☐ |
| `sched.deleteConfirm` | Delete this schedule? Listings it already published stay. | यह शेड्यूल हटाएँ? जो लिस्टिंग पहले प्रकाशित हो चुकी हैं वे रहेंगी। | ಈ ವೇಳಾಪಟ್ಟಿ ಅಳಿಸಬೇಕೇ? ಈಗಾಗಲೇ ಪ್ರಕಟಿಸಿದ ಲಿಸ್ಟಿಂಗ್‌ಗಳು ಉಳಿಯುತ್ತವೆ. | ☐ |
| `sched.empty` | No schedules yet. | अभी कोई शेड्यूल नहीं। | ಇನ್ನೂ ಯಾವುದೇ ವೇಳಾಪಟ್ಟಿ ಇಲ್ಲ. | ☐ |
| `sched.help` | Pick a saved template, the days and a start time, and the listing is published for you each day, ahead of the pickup window. | एक सेव किया टेम्पलेट, दिन और शुरू होने का समय चुनें, और लिस्टिंग हर दिन पिकअप विंडो से पहले अपने-आप प्रकाशित हो जाएगी। | ಉಳಿಸಿದ ಟೆಂಪ್ಲೇಟ್, ದಿನಗಳು ಮತ್ತು ಆರಂಭದ ಸಮಯ ಆರಿಸಿ; ಪಿಕಪ್ ವಿಂಡೋಗೆ ಮುಂಚೆ ಪ್ರತಿದಿನ ಲಿಸ್ಟಿಂಗ್ ತಾನಾಗಿ ಪ್ರಕಟವಾಗುತ್ತದೆ. | ☐ |
| `sched.lastError` | Last try did not publish: {why} | पिछली कोशिश में प्रकाशित नहीं हुआ: {why} | ಕೊನೆಯ ಪ್ರಯತ್ನದಲ್ಲಿ ಪ್ರಕಟವಾಗಿಲ್ಲ: {why} | ☐ |
| `sched.lead` | Publish | प्रकाशित करें | ಪ್ರಕಟಿಸಿ | ☐ |
| `sched.leadOpt` | {n} minutes before | {n} मिनट पहले | {n} ನಿಮಿಷ ಮುಂಚೆ | ☐ |
| `sched.line` | Pickup starts {time} · published {n} min before | पिकअप {time} पर शुरू · {n} मिनट पहले प्रकाशित | ಪಿಕಪ್ {time} ಕ್ಕೆ ಆರಂಭ · {n} ನಿಮಿಷ ಮುಂಚೆ ಪ್ರಕಟ | ☐ |
| `sched.moreAria` | More actions for the {title} schedule | {title} शेड्यूल के लिए और विकल्प | {title} ವೇಳಾಪಟ್ಟಿಗೆ ಇನ್ನಷ್ಟು ಕ್ರಿಯೆಗಳು | ☐ |
| `sched.needTemplate` | Save a listing as a template first (More → Save as template), then you can repeat it. | पहले किसी लिस्टिंग को टेम्पलेट के रूप में सेव करें (और → टेम्पलेट के रूप में सेव करें), फिर उसे दोहरा सकते हैं। | ಮೊದಲು ಲಿಸ್ಟಿಂಗ್ ಅನ್ನು ಟೆಂಪ್ಲೇಟ್ ಆಗಿ ಉಳಿಸಿ (ಇನ್ನಷ್ಟು → ಟೆಂಪ್ಲೇಟ್ ಆಗಿ ಉಳಿಸಿ), ನಂತರ ಅದನ್ನು ಪುನರಾವರ್ತಿಸಬಹುದು. | ☐ |
| `sched.paused` | Paused | रुका हुआ | ವಿರಾಮದಲ್ಲಿದೆ | ☐ |
| `sched.save` | Save schedule | शेड्यूल सेव करें | ವೇಳಾಪಟ್ಟಿ ಉಳಿಸಿ | ☐ |
| `sched.start` | Pickup starts at | पिकअप शुरू होता है | ಪಿಕಪ್ ಆರಂಭ | ☐ |
| `sched.template` | Template | टेम्पलेट | ಟೆಂಪ್ಲೇಟ್ | ☐ |
| `sched.title` | Repeat on a schedule | शेड्यूल पर दोहराएँ | ವೇಳಾಪಟ್ಟಿಯಂತೆ ಪುನರಾವರ್ತಿಸಿ | ☐ |

## set

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `set.applyAnyway` | Apply anyway | फिर भी लागू करें | ಆದರೂ ಅನ್ವಯಿಸಿ | ☐ |
| `set.audit` | Change history | बदलाव इतिहास | ಬದಲಾವಣೆ ಇತಿಹಾಸ | ☐ |
| `set.flag.autoMarkdown` | Auto-markdown schedule | अपने आप कीमत घटाने का शेड्यूल | ತಾನಾಗಿ ಬೆಲೆ ಇಳಿಸುವ ವೇಳಾಪಟ್ಟಿ | ☐ |
| `set.flag.delivery` | Delivery hand-off | डिलीवरी हस्तांतरण | ಡೆಲಿವರಿ ಹಸ್ತಾಂತರ | ☐ |
| `set.flag.distributionLog` | Distribution log | वितरण लॉग | ವಿತರಣೆ ಲಾಗ್ | ☐ |
| `set.flag.donationReceipts` | Donation receipts | दान रसीदें | ದೇಣಿಗೆ ರಸೀದಿಗಳು | ☐ |
| `set.flag.i18n` | Language switcher | भाषा बदलने का विकल्प | ಭಾಷೆ ಬದಲಾಯಿಸುವ ಆಯ್ಕೆ | ☐ |
| `set.flag.impactCertificate` | Impact certificate | असर प्रमाणपत्र | ಪರಿಣಾಮ ಪ್ರಮಾಣಪತ್ರ | ☐ |
| `set.flag.liveEta` | Live ETA | लाइव पहुँचने का समय | ಲೈವ್ ತಲುಪುವ ಸಮಯ | ☐ |
| `set.flag.moderation` | Content moderation | सामग्री की निगरानी | ವಿಷಯ ಮಾಡರೇಶನ್ | ☐ |
| `set.flag.multiOutlet` | Multi-outlet and staff | कई आउटलेट और स्टाफ़ | ಬಹು ಔಟ್‌ಲೆಟ್ ಮತ್ತು ಸಿಬ್ಬಂದಿ | ☐ |
| `set.flag.platformSettings` | Platform settings screen | प्लैटफ़ॉर्म सेटिंग्स स्क्रीन | ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸೆಟ್ಟಿಂಗ್ಸ್ ಪರದೆ | ☐ |
| `set.flag.priorityWindow` | Charity priority window | चैरिटी के लिए प्राथमिकता का समय | ದತ್ತಿ ಸಂಸ್ಥೆಗಳ ಆದ್ಯತಾ ಸಮಯ | ☐ |
| `set.flag.referrals` | Referral credits | रेफ़रल क्रेडिट | ರೆಫರಲ್ ಕ್ರೆಡಿಟ್‌ಗಳು | ☐ |
| `set.flags` | Feature flags | फ़ीचर फ़्लैग | ವೈಶಿಷ್ಟ್ಯ ಫ್ಲ್ಯಾಗ್‌ಗಳು | ☐ |
| `set.help` | Changes apply to new activity straight away (settings are cached for at most 60 seconds). Every change is recorded below. | बदलाव नई गतिविधि पर तुरंत लागू होते हैं (सेटिंग्स अधिकतम 60 सेकंड कैश होती हैं)। हर बदलाव नीचे दर्ज होता है। | ಬದಲಾವಣೆಗಳು ಹೊಸ ಚಟುವಟಿಕೆಗೆ ತಕ್ಷಣ ಅನ್ವಯಿಸುತ್ತವೆ (ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಗರಿಷ್ಠ 60 ಸೆಕೆಂಡ್ ಕ್ಯಾಶ್ ಆಗುತ್ತವೆ). ಪ್ರತಿ ಬದಲಾವಣೆ ಕೆಳಗೆ ದಾಖಲಾಗುತ್ತದೆ. | ☐ |
| `set.keywords` | Moderation keywords | मॉडरेशन कीवर्ड | ಮಾಡರೇಶನ್ ಕೀವರ್ಡ್‌ಗಳು | ☐ |
| `set.keywordsHelp` | Comma-separated. A whole-word match sends an item to the moderation queue. | अल्पविराम से अलग करें। पूरे शब्द का मेल आइटम को मॉडरेशन कतार में भेजता है। | ಅಲ್ಪವಿರಾಮದಿಂದ ಬೇರ್ಪಡಿಸಿ. ಪೂರ್ಣ ಪದದ ಹೊಂದಾಣಿಕೆ ಐಟಂ ಅನ್ನು ಮಾಡರೇಶನ್ ಸರದಿಗೆ ಕಳುಹಿಸುತ್ತದೆ. | ☐ |
| `set.noAudit` | No changes yet. | अभी कोई बदलाव नहीं। | ಇನ್ನೂ ಬದಲಾವಣೆಗಳಿಲ್ಲ. | ☐ |
| `set.nothing` | Nothing has changed. | कुछ नहीं बदला। | ಏನೂ ಬದಲಾಗಿಲ್ಲ. | ☐ |
| `set.priority` | Charity priority-window options | संस्था प्राथमिकता-अवधि के विकल्प | ಸಂಸ್ಥೆಗಳ ಆದ್ಯತೆಯ ಅವಧಿ ಆಯ್ಕೆಗಳು | ☐ |
| `set.range` | Allowed {min} to {max} | मान्य {min} से {max} | ಅನುಮತಿ {min} ರಿಂದ {max} | ☐ |
| `set.saved` | Saved {n} change(s). | {n} बदलाव सहेजे गए। | {n} ಬದಲಾವಣೆ(ಗಳು) ಉಳಿಸಲಾಗಿದೆ. | ☐ |
| `set.spec.creditMaxPct.label` | Credit usable per order | प्रति ऑर्डर इस्तेमाल हो सकने वाला क्रेडिट | ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ ಬಳಸಬಹುದಾದ ಕ್ರೆಡಿಟ್ | ☐ |
| `set.spec.creditMaxPct.unit` | % of order value | ऑर्डर मूल्य का % | ಆರ್ಡರ್ ಮೌಲ್ಯದ % | ☐ |
| `set.spec.defaultRadiusKm.label` | Default search radius | डिफ़ॉल्ट खोज दायरा | ಡೀಫಾಲ್ಟ್ ಹುಡುಕಾಟ ವ್ಯಾಪ್ತಿ | ☐ |
| `set.spec.defaultRadiusKm.unit` | km | किमी | ಕಿಮೀ | ☐ |
| `set.spec.freeCancelMinutes.label` | Free cancellation window | मुफ़्त रद्दीकरण की अवधि | ಉಚಿತ ರದ್ದತಿ ಅವಧಿ | ☐ |
| `set.spec.freeCancelMinutes.unit` | minutes before pickup starts | पिकअप शुरू होने से कितने मिनट पहले | ಪಿಕಪ್ ಆರಂಭವಾಗುವ ಎಷ್ಟು ನಿಮಿಷ ಮೊದಲು | ☐ |
| `set.spec.holdMinutes.label` | Checkout hold time | चेकआउट होल्ड का समय | ಚೆಕ್‌ಔಟ್ ಹೋಲ್ಡ್ ಸಮಯ | ☐ |
| `set.spec.holdMinutes.unit` | minutes | मिनट | ನಿಮಿಷಗಳು | ☐ |
| `set.spec.maxActiveReservations.label` | Max active reservations per customer | प्रति ग्राहक अधिकतम सक्रिय आरक्षण | ಪ್ರತಿ ಗ್ರಾಹಕರಿಗೆ ಗರಿಷ್ಠ ಸಕ್ರಿಯ ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳು | ☐ |
| `set.spec.maxActiveReservations.unit` | reservations | आरक्षण | ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳು | ☐ |
| `set.spec.maxDiscountPct.label` | Maximum discount cap | अधिकतम छूट की सीमा | ಗರಿಷ್ಠ ರಿಯಾಯಿತಿ ಮಿತಿ | ☐ |
| `set.spec.maxDiscountPct.unit` | % off the original price | असली कीमत पर % छूट | ಮೂಲ ಬೆಲೆಯ ಮೇಲೆ % ರಿಯಾಯಿತಿ | ☐ |
| `set.spec.platformFeeBps.label` | Platform fee | प्लैटफ़ॉर्म शुल्क | ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಶುಲ್ಕ | ☐ |
| `set.spec.platformFeeBps.unit` | basis points (100 = 1%) | बेसिस पॉइंट (100 = 1%) | ಬೇಸಿಸ್ ಪಾಯಿಂಟ್‌ಗಳು (100 = 1%) | ☐ |
| `set.spec.referralCreditInr.label` | Referral credit | रेफ़रल क्रेडिट | ರೆಫರಲ್ ಕ್ರೆಡಿಟ್ | ☐ |
| `set.spec.referralCreditInr.unit` | ₹ each | ₹ प्रत्येक | ₹ ತಲಾ | ☐ |
| `set.title` | Platform settings | प्लैटफ़ॉर्म सेटिंग्स | ವೇದಿಕೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `set.values` | Rules and limits | नियम और सीमाएँ | ನಿಯಮಗಳು ಮತ್ತು ಮಿತಿಗಳು | ☐ |
| `set.warnTitle` | This change affects things that are live right now: | यह बदलाव उन चीज़ों पर असर डालता है जो अभी चालू हैं: | ಈ ಬದಲಾವಣೆ ಈಗ ಚಾಲ್ತಿಯಲ್ಲಿರುವ ವಿಷಯಗಳ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ: | ☐ |

## signin

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `signin.adminNote` | Admin access is provisioned by the platform and cannot be selected here. | एडमिन पहुँच प्लैटफ़ॉर्म देता है, इसे यहाँ चुना नहीं जा सकता। | ನಿರ್ವಾಹಕ ಪ್ರವೇಶವನ್ನು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ನೀಡುತ್ತದೆ, ಇಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಲಾಗದು. | ☐ |
| `signin.adminPass` | Admin passcode | एडमिन पासकोड | ನಿರ್ವಾಹಕ ಪಾಸ್‌ಕೋಡ್ | ☐ |
| `signin.adminPassGo` | Sign in as admin | एडमिन के रूप में साइन इन करें | ನಿರ್ವಾಹಕರಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ | ☐ |
| `signin.demoHelp` | One click to switch roles. Fictional people and businesses. | एक क्लिक में भूमिका बदलें। काल्पनिक लोग और व्यवसाय। | ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಪಾತ್ರ ಬದಲಿಸಿ. ಕಾಲ್ಪನಿಕ ವ್ಯಕ್ತಿಗಳು ಮತ್ತು ವ್ಯವಹಾರಗಳು. | ☐ |
| `signin.demoTitle` | Demo accounts | डेमो खाते | ಡೆಮೊ ಖಾತೆಗಳು | ☐ |
| `signin.google` | Continue with Google | Google से जारी रखें | Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ | ☐ |
| `signin.googleNote` | Google sign-in needs Supabase Auth credentials (see README → Outstanding dependencies). Not connected in this demo. | Google साइन इन के लिए Supabase Auth क्रेडेंशियल चाहिए (README → Outstanding dependencies देखें)। इस डेमो में जुड़ा नहीं है। | Google ಸೈನ್ ಇನ್‌ಗೆ Supabase Auth ಕ್ರೆಡೆನ್ಷಿಯಲ್‌ಗಳು ಬೇಕು (README → Outstanding dependencies ನೋಡಿ). ಈ ಡೆಮೊದಲ್ಲಿ ಸಂಪರ್ಕಿಸಿಲ್ಲ. | ☐ |
| `signin.iAm` | I am a | मैं हूँ | ನಾನು | ☐ |
| `signin.intro1` | Phone OTP or Google sign-in. In this demo build, SMS and Google are not connected: the OTP is simulated (use | फ़ोन OTP या Google से साइन इन। इस डेमो में SMS और Google जुड़े नहीं हैं: OTP नकली है (इस्तेमाल करें | ಫೋನ್ OTP ಅಥವಾ Google ಸೈನ್ ಇನ್. ಈ ಡೆಮೊ ಆವೃತ್ತಿಯಲ್ಲಿ SMS ಮತ್ತು Google ಸಂಪರ್ಕಿಸಿಲ್ಲ: OTP ಅನುಕರಣೆ (ಬಳಸಿ | ☐ |
| `signin.intro2` | ) and the Google button explains the missing credentials rather than pretending to work. | ), और Google बटन काम करने का दिखावा करने के बजाय बताता है कि क्रेडेंशियल नहीं हैं। | ), ಮತ್ತು Google ಬಟನ್ ಕೆಲಸ ಮಾಡುವಂತೆ ನಟಿಸದೆ ಕ್ರೆಡೆನ್ಷಿಯಲ್‌ಗಳು ಇಲ್ಲ ಎಂದು ವಿವರಿಸುತ್ತದೆ. | ☐ |
| `signin.introReal` | Sign in with your phone number (we text you a code) or with Google. | अपने फ़ोन नंबर (हम कोड भेजते हैं) या Google से साइन इन करें। | ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ (ನಾವು ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ) ಅಥವಾ Google ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ. | ☐ |
| `signin.name` | Name | नाम | ಹೆಸರು | ☐ |
| `signin.newTitle` | New account | नया खाता | ಹೊಸ ಖಾತೆ | ☐ |
| `signin.otp` | OTP | OTP | OTP | ☐ |
| `signin.otpNote` | Demo: no SMS was sent. Enter the simulated OTP | डेमो: कोई SMS नहीं भेजा गया। नकली OTP डालें | ಡೆಮೊ: ಯಾವುದೇ SMS ಕಳುಹಿಸಲಾಗಿಲ್ಲ. ಅನುಕರಣೆ OTP ನಮೂದಿಸಿ | ☐ |
| `signin.phone` | Phone | फ़ोन | ಫೋನ್ | ☐ |
| `signin.pickSide` | Choose your side, then create your account with your phone number or Google. | अपना पक्ष चुनें, फिर फ़ोन नंबर या Google से खाता बनाएँ। | ನಿಮ್ಮ ಬದಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನಂತರ ಫೋನ್ ಸಂಖ್ಯೆ ಅಥವಾ Google ನಿಂದ ಖಾತೆ ರಚಿಸಿ. | ☐ |
| `signin.role.admin` | Admin | एडमिन | ನಿರ್ವಾಹಕ | ☐ |
| `signin.role.customer` | Customer | ग्राहक | ಗ್ರಾಹಕ | ☐ |
| `signin.role.ngo` | NGO | NGO | NGO | ☐ |
| `signin.role.vendor` | Vendor | विक्रेता | ಮಾರಾಟಗಾರ | ☐ |
| `signin.sendOtp` | Send OTP | OTP भेजें | OTP ಕಳುಹಿಸಿ | ☐ |
| `signin.title` | SIGN IN | साइन इन | ಸೈನ್ ಇನ್ | ☐ |
| `signin.verify` | Verify and continue | सत्यापित करें और आगे बढ़ें | ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ | ☐ |

## status

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `status.Actioned` | Actioned | कार्रवाई हुई | ಕ್ರಮ ಕೈಗೊಳ್ಳಲಾಗಿದೆ | ☐ |
| `status.Active` | Active | सक्रिय | ಸಕ್ರಿಯ | ☐ |
| `status.Approved` | Approved | स्वीकृत | ಅನುಮೋದಿಸಲಾಗಿದೆ | ☐ |
| `status.Cancelled` | Cancelled | रद्द | ರದ್ದಾಗಿದೆ | ☐ |
| `status.Claimed` | Claimed | दावा किया गया | ಕ್ಲೈಮ್ ಮಾಡಲಾಗಿದೆ | ☐ |
| `status.Collected` | Collected | ले लिया गया | ಸಂಗ್ರಹಿಸಲಾಗಿದೆ | ☐ |
| `status.Converted` | Converted | पूरा हुआ | ಪೂರ್ಣಗೊಂಡಿದೆ | ☐ |
| `status.Dismissed` | Dismissed | खारिज | ವಜಾಗೊಳಿಸಲಾಗಿದೆ | ☐ |
| `status.Draft` | Draft | ड्राफ़्ट | ಕರಡು | ☐ |
| `status.Expired` | Expired | समय समाप्त | ಅವಧಿ ಮುಗಿದಿದೆ | ☐ |
| `status.Failed` | Failed | विफल | ವಿಫಲವಾಗಿದೆ | ☐ |
| `status.Hold` | Hold | होल्ड पर | ತಡೆಹಿಡಿಯಲಾಗಿದೆ | ☐ |
| `status.Live` | Live | चालू | ಲೈವ್ | ☐ |
| `status.No-show` | No-show | नहीं आए | ಬರಲಿಲ್ಲ | ☐ |
| `status.Open` | Open | खुला | ತೆರೆದಿದೆ | ☐ |
| `status.Paid at Pickup` | Paid at Pickup | पिकअप पर भुगतान किया | ಪಿಕಪ್‌ನಲ್ಲಿ ಪಾವತಿಸಲಾಗಿದೆ | ☐ |
| `status.Paused` | Paused | रुका हुआ | ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ | ☐ |
| `status.Pending` | Pending | लंबित | ಬಾಕಿ ಇದೆ | ☐ |
| `status.Picked up` | Picked up | ले लिया गया | ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ | ☐ |
| `status.Ready` | Ready | तैयार | ಸಿದ್ಧ | ☐ |
| `status.Refund Pending` | Refund Pending | रिफ़ंड लंबित | ಮರುಪಾವತಿ ಬಾಕಿ ಇದೆ | ☐ |
| `status.Refunded` | Refunded | रिफ़ंड हो गया | ಮರುಪಾವತಿಸಲಾಗಿದೆ | ☐ |
| `status.Rejected` | Rejected | अस्वीकृत | ತಿರಸ್ಕರಿಸಲಾಗಿದೆ | ☐ |
| `status.Released` | Released | छोड़ दिया गया | ಬಿಡುಗಡೆ ಮಾಡಲಾಗಿದೆ | ☐ |
| `status.Reserved` | Reserved | आरक्षित | ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ | ☐ |
| `status.Sold Out` | Sold Out | खत्म | ಮುಗಿದಿದೆ | ☐ |
| `status.Test Payment Successful` | Test Payment Successful | टेस्ट भुगतान सफल | ಪರೀಕ್ಷಾ ಪಾವತಿ ಯಶಸ್ವಿ | ☐ |

## title

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `title.account` | My account | मेरा खाता | ನನ್ನ ಖಾತೆ | ☐ |
| `title.adminApprovals` | Admin · Approvals | एडमिन · स्वीकृतियाँ | ನಿರ್ವಾಹಕ · ಅನುಮೋದನೆಗಳು | ☐ |
| `title.adminFlagged` | Admin · Flagged | एडमिन · चिह्नित | ನಿರ್ವಾಹಕ · ಗುರುತಿಸಲಾದವು | ☐ |
| `title.adminHome` | City impact | शहर पर असर | ನಗರದ ಪರಿಣಾಮ | ☐ |
| `title.adminModeration` | Admin · Moderation | एडमिन · मॉडरेशन | ನಿರ್ವಾಹಕ · ಮಾಡರೇಶನ್ | ☐ |
| `title.adminReports` | Admin · Reports | एडमिन · रिपोर्ट | ನಿರ್ವಾಹಕ · ವರದಿಗಳು | ☐ |
| `title.adminSettings` | Admin · Platform settings | एडमिन · प्लेटफ़ॉर्म सेटिंग्स | ನಿರ್ವಾಹಕ · ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸೆಟ್ಟಿಂಗ್ಸ್ | ☐ |
| `title.analytics` | Vendor · Analytics | विक्रेता · एनालिटिक्स | ಮಾರಾಟಗಾರ · ಅನಲಿಟಿಕ್ಸ್ | ☐ |
| `title.checkout` | Checkout | चेकआउट | ಚೆಕ್‌ಔಟ್ | ☐ |
| `title.default` | SAVE A PLATE — rescue surplus food in Bengaluru | SAVE A PLATE — बेंगलुरु में बचा हुआ खाना बचाएँ | SAVE A PLATE — ಬೆಂಗಳೂರಿನಲ್ಲಿ ಉಳಿದ ಆಹಾರವನ್ನು ಉಳಿಸಿ | ☐ |
| `title.description` | Rescuing good food, reducing waste, and making every meal count. | अच्छा खाना बचाना, बर्बादी घटाना, और हर खाने को काम का बनाना। | ಒಳ್ಳೆಯ ಆಹಾರವನ್ನು ಉಳಿಸುವುದು, ವ್ಯರ್ಥ ಕಡಿಮೆ ಮಾಡುವುದು, ಪ್ರತಿ ಊಟವನ್ನು ಅರ್ಥಪೂರ್ಣಗೊಳಿಸುವುದು. | ☐ |
| `title.discover` | Discover | खोजें | ಹುಡುಕಿ | ☐ |
| `title.donationFeed` | Donation feed | दान फ़ीड | ದಾನ ಫೀಡ್ | ☐ |
| `title.editListing` | Edit listing | लिस्टिंग बदलें | ಲಿಸ್ಟಿಂಗ್ ಸಂಪಾದಿಸಿ | ☐ |
| `title.following` | Following | फ़ॉलो कर रहे हैं | ಅನುಸರಿಸುತ್ತಿರುವವು | ☐ |
| `title.impact` | My impact | मेरा असर | ನನ್ನ ಪರಿಣಾಮ | ☐ |
| `title.join` | Join a team | टीम से जुड़ें | ತಂಡಕ್ಕೆ ಸೇರಿ | ☐ |
| `title.liveListings` | Live listings | लाइव लिस्टिंग | ಲೈವ್ ಪಟ್ಟಿಗಳು | ☐ |
| `title.ngoOnboarding` | NGO verification | NGO सत्यापन | NGO ಪರಿಶೀಲನೆ | ☐ |
| `title.orders` | My orders | मेरे ऑर्डर | ನನ್ನ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `title.payouts` | Vendor · Payouts | विक्रेता · भुगतान | ಮಾರಾಟಗಾರ · ಪಾವತಿಗಳು | ☐ |
| `title.pickupPass` | Pickup pass | पिकअप पास | ಪಿಕಪ್ ಪಾಸ್ | ☐ |
| `title.quickList` | Quick list | तुरंत लिस्ट करें | ತ್ವರಿತ ಲಿಸ್ಟ್ | ☐ |
| `title.receipts` | Donation receipts | दान की रसीदें | ದಾನದ ರಸೀದಿಗಳು | ☐ |
| `title.referrals` | Credit and referrals | क्रेडिट और रेफ़रल | ಕ್ರೆಡಿಟ್ ಮತ್ತು ರೆಫರಲ್‌ಗಳು | ☐ |
| `title.scan` | Scan & hand over | स्कैन करें और सौंपें | ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಹಸ್ತಾಂತರಿಸಿ | ☐ |
| `title.signin` | Sign in | साइन इन | ಸೈನ್ ಇನ್ | ☐ |
| `title.team` | Team and outlets | टीम और आउटलेट | ತಂಡ ಮತ್ತು ಔಟ್‌ಲೆಟ್‌ಗಳು | ☐ |
| `title.vendorOnboarding` | Vendor onboarding | विक्रेता ऑनबोर्डिंग | ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ | ☐ |
| `title.vendorToday` | Vendor · Today | विक्रेता · आज | ಮಾರಾಟಗಾರ · ಇಂದು | ☐ |
| `title.verify` | Verify certificate | सर्टिफ़िकेट जाँचें | ಪ್ರಮಾಣಪತ್ರ ಪರಿಶೀಲಿಸಿ | ☐ |
| `title.volunteer` | Volunteer pickup | स्वयंसेवक पिकअप | ಸ್ವಯಂಸೇವಕ ಪಿಕಪ್ | ☐ |

## units

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `units.km` | {n} km | {n} किमी | {n} ಕಿಮೀ | ☐ |

## vanalytics

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `vanalytics.avgRating` | Average rating | औसत रेटिंग | ಸರಾಸರಿ ರೇಟಿಂಗ್ | ☐ |
| `vanalytics.bestHours` | Best-selling hours | सबसे ज़्यादा बिक्री के घंटे | ಅತ್ಯಧಿಕ ಮಾರಾಟದ ಗಂಟೆಗಳು | ☐ |
| `vanalytics.dateRange` | Date range | तारीख़ की सीमा | ದಿನಾಂಕ ವ್ಯಾಪ್ತಿ | ☐ |
| `vanalytics.days` | {n} days | {n} दिन | {n} ದಿನಗಳು | ☐ |
| `vanalytics.hourChart` | Units collected by hour of day | दिन के हर घंटे में ली गई यूनिट | ದಿನದ ಪ್ರತಿ ಗಂಟೆಯಲ್ಲಿ ಸಂಗ್ರಹಿಸಿದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `vanalytics.istNote` | IST, units collected | IST, ली गई यूनिट | IST, ಸಂಗ್ರಹಿಸಿದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `vanalytics.noActivity` | No activity in the last {n} days | पिछले {n} दिनों में कोई गतिविधि नहीं | ಕಳೆದ {n} ದಿನಗಳಲ್ಲಿ ಯಾವುದೇ ಚಟುವಟಿಕೆ ಇಲ್ಲ | ☐ |
| `vanalytics.noActivityBody` | Publish a listing and complete a handover to see numbers here. | लिस्टिंग डालें और एक हस्तांतरण पूरा करें, फिर आँकड़े यहाँ दिखेंगे। | ಲಿಸ್ಟಿಂಗ್ ಪ್ರಕಟಿಸಿ ಮತ್ತು ಒಂದು ಹಸ್ತಾಂತರ ಪೂರ್ಣಗೊಳಿಸಿ, ಸಂಖ್ಯೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. | ☐ |
| `vanalytics.noSales` | No sales yet. | अभी कोई बिक्री नहीं। | ಇನ್ನೂ ಮಾರಾಟ ಇಲ್ಲ. | ☐ |
| `vanalytics.outletCaption` | Results per outlet, last {n} days | हर आउटलेट के नतीजे, पिछले {n} दिन | ಪ್ರತಿ ಔಟ್‌ಲೆಟ್‌ನ ಫಲಿತಾಂಶ, ಕಳೆದ {n} ದಿನಗಳು | ☐ |
| `vanalytics.perDay` | ₹ recovered per day | हर दिन वसूले गए ₹ | ದಿನಕ್ಕೆ ವಸೂಲಾದ ₹ | ☐ |
| `vanalytics.perDayChart` | Rupees recovered per day, last {n} days | हर दिन वसूले गए रुपये, पिछले {n} दिन | ದಿನಕ್ಕೆ ವಸೂಲಾದ ರೂಪಾಯಿಗಳು, ಕಳೆದ {n} ದಿನಗಳು | ☐ |
| `vanalytics.recovered` | ₹ recovered | वसूले गए ₹ | ವಸೂಲಾದ ₹ | ☐ |
| `vanalytics.sellThrough` | Sell-through | बिक्री दर | ಮಾರಾಟ ಪ್ರಮಾಣ | ☐ |
| `vanalytics.sold` | Sold | बिकी | ಮಾರಾಟ | ☐ |
| `vanalytics.summary` | Summary | सारांश | ಸಾರಾಂಶ | ☐ |
| `vanalytics.title` | ANALYTICS | विश्लेषण | ವಿಶ್ಲೇಷಣೆ | ☐ |
| `vanalytics.top` | Top: {list} | सबसे ऊपर: {list} | ಅಗ್ರ: {list} | ☐ |
| `vanalytics.unitsSold` | Units sold | बिकी यूनिट | ಮಾರಾಟವಾದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `vanalytics.whyOnboard` | Complete vendor onboarding to see analytics. | विश्लेषण देखने के लिए विक्रेता ऑनबोर्डिंग पूरी करें। | ವಿಶ್ಲೇಷಣೆ ನೋಡಲು ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ. | ☐ |
| `vanalytics.whyRole` | Analytics are visible to owners and managers. | विश्लेषण सिर्फ़ मालिक और मैनेजर देख सकते हैं। | ವಿಶ್ಲೇಷಣೆ ಮಾಲೀಕರಿಗೆ ಮತ್ತು ಮ್ಯಾನೇಜರ್‌ಗಳಿಗೆ ಮಾತ್ರ ಕಾಣಿಸುತ್ತದೆ. | ☐ |

## vdash

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `vdash.appStatus` | Application {status}. | आवेदन {status}। | ಅರ್ಜಿ {status}. | ☐ |
| `vdash.cancelListing` | Cancel listing | लिस्टिंग रद्द करें | ಲಿಸ್ಟಿಂಗ್ ರದ್ದುಗೊಳಿಸಿ | ☐ |
| `vdash.cancelPrompt` | Reason for cancelling? Customers will see it. Outstanding orders are cancelled and online payments refunded (test mode). | रद्द करने का कारण? ग्राहक इसे देखेंगे। बाकी ऑर्डर रद्द होंगे और ऑनलाइन भुगतान वापस होंगे (टेस्ट मोड)। | ರದ್ದುಮಾಡಲು ಕಾರಣ? ಗ್ರಾಹಕರಿಗೆ ಕಾಣಿಸುತ್ತದೆ. ಬಾಕಿ ಆರ್ಡರ್‌ಗಳು ರದ್ದಾಗುತ್ತವೆ ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿಗಳು ಮರುಪಾವತಿಯಾಗುತ್ತವೆ (ಪರೀಕ್ಷಾ ಮೋಡ್). | ☐ |
| `vdash.cancelled` | Cancelled. {n} refund(s) issued. | रद्द किया गया। {n} रिफ़ंड जारी किए गए। | ರದ್ದುಮಾಡಲಾಗಿದೆ. {n} ಮರುಪಾವತಿ(ಗಳು) ನೀಡಲಾಗಿದೆ. | ☐ |
| `vdash.checkCode` | check the collection code | कलेक्शन कोड जाँचें | ಸಂಗ್ರಹ ಕೋಡ್ ಪರಿಶೀಲಿಸಿ | ☐ |
| `vdash.claimedBy` | Claimed by | इन्होंने लिया: | ಇವರು ಕ್ಲೈಮ್ ಮಾಡಿದ್ದಾರೆ: | ☐ |
| `vdash.col.actions` | Actions | कार्रवाई | ಕ್ರಮಗಳು | ☐ |
| `vdash.col.donateRest` | Donate rest | बाकी दान | ಉಳಿದದ್ದು ದಾನ | ☐ |
| `vdash.col.left` | Left | बाकी | ಉಳಿದಿದೆ | ☐ |
| `vdash.col.listing` | Listing | लिस्टिंग | ಲಿಸ್ಟಿಂಗ್ | ☐ |
| `vdash.col.price` | Price | कीमत | ಬೆಲೆ | ☐ |
| `vdash.col.status` | Status | स्थिति | ಸ್ಥಿತಿ | ☐ |
| `vdash.col.window` | Window | समय | ಸಮಯ | ☐ |
| `vdash.collect` | collect ₹{amount} | ₹{amount} लें | ₹{amount} ಪಡೆಯಿರಿ | ☐ |
| `vdash.collectBy` | Collect by {time} · from listing {id} | {time} तक लें · लिस्टिंग {id} से | {time} ರೊಳಗೆ ಪಡೆಯಿರಿ · ಲಿಸ್ಟಿಂಗ್ {id} ನಿಂದ | ☐ |
| `vdash.collectedSub` | Orders handed over today: {n} | आज सौंपे गए ऑर्डर: {n} | ಇಂದು ಹಸ್ತಾಂತರಿಸಿದ ಆರ್ಡರ್‌ಗಳು: {n} | ☐ |
| `vdash.collectedToday` | Collected today (demo ₹) | आज वसूला गया (डेमो ₹) | ಇಂದು ಸಂಗ್ರಹಿಸಿದ್ದು (ಡೆಮೊ ₹) | ☐ |
| `vdash.completeOnb` | Complete onboarding to start listing surplus food. | बचा हुआ खाना लिस्ट करना शुरू करने के लिए ऑनबोर्डिंग पूरी करें। | ಉಳಿದ ಆಹಾರವನ್ನು ಪಟ್ಟಿ ಮಾಡಲು ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ. | ☐ |
| `vdash.completeProfile` | Complete your profile | अपनी प्रोफ़ाइल पूरी करें | ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ | ☐ |
| `vdash.donations` | Donations | दान | ದೇಣಿಗೆಗಳು | ☐ |
| `vdash.duplicate` | Duplicate | प्रतिलिपि बनाएँ | ನಕಲು ಮಾಡಿ | ☐ |
| `vdash.fromNoShow` | From no-show orders | न आने वाले ऑर्डर से | ಬರದ ಆರ್ಡರ್‌ಗಳಿಂದ | ☐ |
| `vdash.glance` | Today at a glance | आज एक नज़र में | ಇಂದು ಒಂದು ನೋಟದಲ್ಲಿ | ☐ |
| `vdash.handedOver` | Handed over {time} | {time} पर सौंपा गया | {time} ಕ್ಕೆ ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ | ☐ |
| `vdash.handoverOk` | Handover verified. Donation recorded. | हस्तांतरण सत्यापित। दान दर्ज हो गया। | ಹಸ್ತಾಂತರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ದೇಣಿಗೆ ದಾಖಲಾಗಿದೆ. | ☐ |
| `vdash.handoverVerified` | Handover verified {time} · Donation recorded | {time} पर हस्तांतरण सत्यापित · दान दर्ज हो गया | {time} ಕ್ಕೆ ಹಸ್ತಾಂತರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ · ದೇಣಿಗೆ ದಾಖಲಾಗಿದೆ | ☐ |
| `vdash.listings` | Listings | लिस्टिंग | ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `vdash.liveListings` | Live listings | चालू लिस्टिंग | ಲೈವ್ ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `vdash.liveOrders` | Live orders | चालू ऑर्डर | ಲೈವ್ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `vdash.markReady` | Mark ready | तैयार दर्ज करें | ಸಿದ್ಧ ಎಂದು ಗುರುತಿಸಿ | ☐ |
| `vdash.miss.address` | Address | पता | ವಿಳಾಸ | ☐ |
| `vdash.miss.fssai` | FSSAI number | FSSAI नंबर | FSSAI ಸಂಖ್ಯೆ | ☐ |
| `vdash.miss.hours` | Operating hours | खुलने का समय | ಕಾರ್ಯನಿರ್ವಹಣೆ ಸಮಯ | ☐ |
| `vdash.miss.logo` | Logo | लोगो | ಲೋಗೋ | ☐ |
| `vdash.miss.map` | Map location (lat/lng) | नक्शे पर स्थान (अक्षांश/देशांतर) | ನಕ್ಷೆ ಸ್ಥಳ (ಅಕ್ಷಾಂಶ/ರೇಖಾಂಶ) | ☐ |
| `vdash.miss.upi` | Payout UPI | भुगतान पाने की UPI | ಪಾವತಿ ಪಡೆಯುವ UPI | ☐ |
| `vdash.missing` | Missing: {list}. | बाकी: {list}। | ಬಾಕಿ ಇರುವುದು: {list}. | ☐ |
| `vdash.more` | More | और | ಇನ್ನಷ್ಟು | ☐ |
| `vdash.moreFor` | More actions for {title} | {title} के लिए और विकल्प | {title} ಗಾಗಿ ಇನ್ನಷ್ಟು ಕ್ರಿಯೆಗಳು | ☐ |
| `vdash.ngoCode` | NGO collection code | NGO का कलेक्शन कोड | NGO ಸಂಗ್ರಹ ಕೋಡ್ | ☐ |
| `vdash.noBatches` | No donation batches yet. Turn on “Donate the rest at window end” when listing. | अभी कोई दान बैच नहीं। लिस्टिंग करते समय “समय खत्म होने पर बाकी दान करें” चालू करें। | ಇನ್ನೂ ದೇಣಿಗೆ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ. ಲಿಸ್ಟಿಂಗ್ ಮಾಡುವಾಗ “ಸಮಯ ಮುಗಿದಾಗ ಉಳಿದದ್ದನ್ನು ದಾನ ಮಾಡಿ” ಆನ್ ಮಾಡಿ. | ☐ |
| `vdash.noLive` | Nothing is live right now. Use Quick list to list food. | अभी कुछ भी चालू नहीं है। खाना लिस्ट करने के लिए क्विक लिस्ट खोलें। | ಈಗ ಯಾವುದೂ ಚಾಲ್ತಿಯಲ್ಲಿಲ್ಲ. ಆಹಾರ ಲಿಸ್ಟ್ ಮಾಡಲು ಕ್ವಿಕ್ ಲಿಸ್ಟ್ ಬಳಸಿ. | ☐ |
| `vdash.noTemplates` | No templates yet. Use “Save as template” on any listing below, then repost it in one tap. | अभी कोई टेम्पलेट नहीं। नीचे किसी भी लिस्टिंग पर “टेम्पलेट के रूप में सहेजें” दबाएँ, फिर एक टैप में दोबारा डालें। | ಇನ್ನೂ ಟೆಂಪ್ಲೇಟ್‌ಗಳಿಲ್ಲ. ಕೆಳಗಿನ ಯಾವುದೇ ಲಿಸ್ಟಿಂಗ್‌ನಲ್ಲಿ “ಟೆಂಪ್ಲೇಟ್ ಆಗಿ ಉಳಿಸಿ” ಬಳಸಿ, ನಂತರ ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಮತ್ತೆ ಹಾಕಿ. | ☐ |
| `vdash.none` | None | कोई नहीं | ಯಾವುದೂ ಇಲ್ಲ | ☐ |
| `vdash.online` | Online | ऑनलाइन | ಆನ್‌ಲೈನ್ | ☐ |
| `vdash.onlyApproved` | Only approved vendors can publish listings or accept reservations. | सिर्फ़ स्वीकृत विक्रेता ही लिस्टिंग डाल सकते हैं या आरक्षण ले सकते हैं। | ಅನುಮೋದಿತ ಮಾರಾಟಗಾರರು ಮಾತ್ರ ಲಿಸ್ಟಿಂಗ್ ಪ್ರಕಟಿಸಬಹುದು ಅಥವಾ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಸ್ವೀಕರಿಸಬಹುದು. | ☐ |
| `vdash.onlyLive` | Live listings only. Ended, sold-out and paused ones are in | यहाँ सिर्फ़ चालू लिस्टिंग दिखती हैं। खत्म, बिक चुकी और रोकी हुई लिस्टिंग यहाँ हैं: | ಇಲ್ಲಿ ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಲಿಸ್ಟಿಂಗ್‌ಗಳು ಮಾತ್ರ ಕಾಣುತ್ತವೆ. ಮುಗಿದ, ಮಾರಾಟವಾದ ಮತ್ತು ವಿರಾಮದಲ್ಲಿರುವವು ಇಲ್ಲಿವೆ: | ☐ |
| `vdash.opensAt` | Pickup opens at {time}. The code works from then. | पिकअप {time} पर खुलेगा। कोड तभी से काम करता है। | ಪಿಕಪ್ {time} ಕ್ಕೆ ತೆರೆಯುತ್ತದೆ. ಆ ಸಮಯದಿಂದ ಕೋಡ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ. | ☐ |
| `vdash.pause` | Pause | रोकें | ನಿಲ್ಲಿಸಿ | ☐ |
| `vdash.photo` | photo | फ़ोटो | ಫೋಟೋ | ☐ |
| `vdash.pickup` | Pickup {window} | पिकअप {window} | ಪಿಕಪ್ {window} | ☐ |
| `vdash.pickups30` | Pickups in next 30 min | अगले 30 मिनट में पिकअप | ಮುಂದಿನ 30 ನಿಮಿಷದಲ್ಲಿ ಪಿಕಪ್‌ಗಳು | ☐ |
| `vdash.profile` | Profile {pct}% complete. | प्रोफ़ाइल {pct}% पूरी। | ಪ್ರೊಫೈಲ್ {pct}% ಪೂರ್ಣ. | ☐ |
| `vdash.reason` | Reason: {reason}. | कारण: {reason}। | ಕಾರಣ: {reason}. | ☐ |
| `vdash.resume` | Resume | फिर शुरू करें | ಮುಂದುವರಿಸಿ | ☐ |
| `vdash.saveTemplate` | Save as template | टेम्पलेट के रूप में सहेजें | ಟೆಂಪ್ಲೇಟ್ ಆಗಿ ಉಳಿಸಿ | ☐ |
| `vdash.scanOrEnter` | Scan or enter code | स्कैन करें या कोड डालें | ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಕೋಡ್ ನಮೂದಿಸಿ | ☐ |
| `vdash.settings` | Settings | सेटिंग्स | ಸೆಟ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `vdash.startOnb` | Start vendor onboarding | विक्रेता ऑनबोर्डिंग शुरू करें | ಮಾರಾಟಗಾರ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಆರಂಭಿಸಿ | ☐ |
| `vdash.templates` | Templates | टेम्पलेट | ಟೆಂಪ್ಲೇಟ್‌ಗಳು | ☐ |
| `vdash.today` | TODAY | आज | ಇಂದು | ☐ |
| `vdash.tplLine` | ₹{price} · {qty} units · {min} min window | ₹{price} · {qty} यूनिट · {min} मिनट का समय | ₹{price} · {qty} ಯೂನಿಟ್ · {min} ನಿಮಿಷದ ಸಮಯ | ☐ |
| `vdash.unitsLeft` | Units left | बची हुई यूनिट | ಉಳಿದ ಯೂನಿಟ್‌ಗಳು | ☐ |
| `vdash.updateResubmit` | Update and resubmit | अपडेट करके दोबारा भेजें | ಅಪ್‌ಡೇಟ್ ಮಾಡಿ ಮತ್ತೆ ಸಲ್ಲಿಸಿ | ☐ |
| `vdash.verifyHandover` | Verify handover | हस्तांतरण सत्यापित करें | ಹಸ್ತಾಂತರ ಪರಿಶೀಲಿಸಿ | ☐ |
| `vdash.viewApp` | View application | आवेदन देखें | ಅರ್ಜಿ ನೋಡಿ | ☐ |
| `vdash.volunteerComing` | Volunteer coming: | स्वयंसेवक आ रहे हैं: | ಸ್ವಯಂಸೇವಕರು ಬರುತ್ತಿದ್ದಾರೆ: | ☐ |
| `vdash.waitingNgo` | Waiting for an approved NGO to claim. | किसी स्वीकृत NGO के लेने का इंतज़ार है। | ಅನುಮೋದಿತ NGO ಕ್ಲೈಮ್ ಮಾಡುವುದನ್ನು ಕಾಯಲಾಗುತ್ತಿದೆ. | ☐ |
| `vdash.welcome` | WELCOME | स्वागत है | ಸ್ವಾಗತ | ☐ |

## vform

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `vform.allergens` | Allergens (optional — only what you know) | एलर्जी वाली चीज़ें (वैकल्पिक — सिर्फ़ जो आपको पता हो) | ಅಲರ್ಜಿಕಾರಕಗಳು (ಐಚ್ಛಿಕ — ನಿಮಗೆ ತಿಳಿದಿರುವುದು ಮಾತ್ರ) | ☐ |
| `vform.applySuggested` | Apply suggested price ₹{price} | लागू करें: सुझाई गई कीमत ₹{price} | ಸಲಹೆ ನೀಡಿದ ಬೆಲೆ ₹{price} ಅನ್ವಯಿಸಿ | ☐ |
| `vform.backKitchen` | Back to the kitchen | रसोई पर वापस | ಅಡುಗೆಮನೆಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `vform.backToday` | Back to today | आज पर वापस जाएँ | ಇಂದಿಗೆ ಹಿಂತಿರುಗಿ | ☐ |
| `vform.category` | Category * | श्रेणी * | ವರ್ಗ * | ☐ |
| `vform.choose` | — Choose — | — चुनें — | — ಆಯ್ಕೆಮಾಡಿ — | ☐ |
| `vform.declaration` | Food-safety declaration * | खाद्य-सुरक्षा घोषणा * | ಆಹಾರ ಸುರಕ್ಷತಾ ಘೋಷಣೆ * | ☐ |
| `vform.declarationBody` | — I confirm this food was prepared and stored hygienically, the details above are accurate, and it is fit to eat within the stated time. | — पुष्टि की जाती है कि यह खाना साफ़-सफ़ाई से बनाया और रखा गया है, ऊपर दी गई जानकारी सही है, और यह बताए गए समय तक खाने योग्य है। | — ಈ ಆಹಾರವನ್ನು ಶುಚಿಯಾಗಿ ತಯಾರಿಸಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ, ಮೇಲಿನ ವಿವರಗಳು ಸರಿಯಾಗಿವೆ ಮತ್ತು ತಿಳಿಸಿದ ಸಮಯದೊಳಗೆ ತಿನ್ನಲು ಯೋಗ್ಯವಾಗಿದೆ ಎಂದು ನಾನು ದೃಢೀಕರಿಸುತ್ತೇನೆ. | ☐ |
| `vform.decrease` | Decrease | घटाएँ | ಕಡಿಮೆ ಮಾಡಿ | ☐ |
| `vform.description` | Description | विवरण | ವಿವರಣೆ | ☐ |
| `vform.diet` | Diet * (exactly one) | खान-पान * (सिर्फ़ एक) | ಆಹಾರ ಪದ್ಧತಿ * (ಒಂದೇ ಆಯ್ಕೆ) | ☐ |
| `vform.donateRest` | Donate the rest at window end | समय खत्म होने पर बाकी दान करें | ಸಮಯ ಮುಗಿದಾಗ ಉಳಿದದ್ದನ್ನು ದಾನ ಮಾಡಿ | ☐ |
| `vform.donateRestHelp` | Unreserved units become one free batch for verified NGOs, if still safe. | जो यूनिट आरक्षित नहीं हुईं, वे सत्यापित NGO के लिए एक मुफ़्त बैच बन जाती हैं, अगर अब भी सुरक्षित हों। | ಕಾಯ್ದಿರಿಸದ ಯೂನಿಟ್‌ಗಳು, ಇನ್ನೂ ಸುರಕ್ಷಿತವಾಗಿದ್ದರೆ, ಪರಿಶೀಲಿತ NGO ಗಳಿಗೆ ಒಂದು ಉಚಿತ ಬ್ಯಾಚ್ ಆಗುತ್ತವೆ. | ☐ |
| `vform.donationOnly` | Donation-only | सिर्फ़ दान | ದೇಣಿಗೆ ಮಾತ್ರ | ☐ |
| `vform.donationOnlyHelp` | Never sold. Goes straight to verified NGOs. | कभी बेचा नहीं जाता। सीधे सत्यापित NGO को जाता है। | ಎಂದಿಗೂ ಮಾರಾಟವಾಗುವುದಿಲ್ಲ. ನೇರವಾಗಿ ಪರಿಶೀಲಿತ NGO ಗಳಿಗೆ ಹೋಗುತ್ತದೆ. | ☐ |
| `vform.donationOnlyNote` | Donation-only: no price. Charities can claim it free until the pickup window ends. | सिर्फ़ दान: कोई कीमत नहीं। पिकअप का समय खत्म होने तक चैरिटी इसे मुफ़्त ले सकती हैं। | ದೇಣಿಗೆ ಮಾತ್ರ: ಬೆಲೆ ಇಲ್ಲ. ಪಿಕಪ್ ಸಮಯ ಮುಗಿಯುವವರೆಗೆ ದತ್ತಿ ಸಂಸ್ಥೆಗಳು ಉಚಿತವಾಗಿ ಪಡೆಯಬಹುದು. | ☐ |
| `vform.editNote` | {n} unit(s) already reserved or held — total quantity cannot go below that. Price changes do not affect existing orders. | {n} यूनिट पहले से आरक्षित या होल्ड पर हैं — कुल मात्रा इससे कम नहीं हो सकती। कीमत बदलने से मौजूदा ऑर्डर पर असर नहीं पड़ता। | {n} ಯೂನಿಟ್(ಗಳು) ಈಗಾಗಲೇ ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ ಅಥವಾ ಹೋಲ್ಡ್‌ನಲ್ಲಿವೆ — ಒಟ್ಟು ಪ್ರಮಾಣ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ ಆಗುವಂತಿಲ್ಲ. ಬೆಲೆ ಬದಲಾವಣೆ ಈಗಿರುವ ಆರ್ಡರ್‌ಗಳ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರುವುದಿಲ್ಲ. | ☐ |
| `vform.editTitle` | EDIT LISTING | लिस्टिंग बदलें | ಲಿಸ್ಟಿಂಗ್ ಸಂಪಾದಿಸಿ | ☐ |
| `vform.foodTitle` | Food title * | खाने का नाम * | ಆಹಾರದ ಹೆಸರು * | ☐ |
| `vform.goOnboarding` | Go to onboarding | ऑनबोर्डिंग पर जाएँ | ಆನ್‌ಬೋರ್ಡಿಂಗ್‌ಗೆ ಹೋಗಿ | ☐ |
| `vform.historyUsed` | based on your last 7 days | आपके पिछले 7 दिनों के आधार पर | ನಿಮ್ಮ ಕಳೆದ 7 ದಿನಗಳ ಆಧಾರದ ಮೇಲೆ | ☐ |
| `vform.increase` | Increase | बढ़ाएँ | ಹೆಚ್ಚಿಸಿ | ☐ |
| `vform.noHistory` | no history yet | अभी कोई इतिहास नहीं | ಇನ್ನೂ ಇತಿಹಾಸ ಇಲ್ಲ | ☐ |
| `vform.notRoleBody` | Your {role} role can handle orders but not create listings. Ask the owner or a manager. | आपकी {role} भूमिका ऑर्डर संभाल सकती है, लिस्टिंग नहीं बना सकती। मालिक या मैनेजर से कहें। | ನಿಮ್ಮ {role} ಪಾತ್ರ ಆರ್ಡರ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಬಹುದು, ಆದರೆ ಲಿಸ್ಟಿಂಗ್ ರಚಿಸಲಾಗದು. ಮಾಲೀಕರನ್ನು ಅಥವಾ ಮ್ಯಾನೇಜರ್ ಅನ್ನು ಕೇಳಿ. | ☐ |
| `vform.notRoleTitle` | NOT FOR YOUR ROLE | आपकी भूमिका के लिए नहीं | ನಿಮ್ಮ ಪಾತ್ರಕ್ಕೆ ಅಲ್ಲ | ☐ |
| `vform.notStarted` | not started | शुरू नहीं हुआ | ಆರಂಭವಾಗಿಲ್ಲ | ☐ |
| `vform.notYetBody` | Only approved vendors can publish listings. Your application is {status}. | सिर्फ़ स्वीकृत विक्रेता ही लिस्टिंग डाल सकते हैं। आपका आवेदन {status} है। | ಅನುಮೋದಿತ ಮಾರಾಟಗಾರರು ಮಾತ್ರ ಲಿಸ್ಟಿಂಗ್ ಪ್ರಕಟಿಸಬಹುದು. ನಿಮ್ಮ ಅರ್ಜಿ {status} ಆಗಿದೆ. | ☐ |
| `vform.notYetTitle` | NOT YET | अभी नहीं | ಇನ್ನೂ ಇಲ್ಲ | ☐ |
| `vform.origPrice` | Original price ₹ * | असली कीमत ₹ * | ಮೂಲ ಬೆಲೆ ₹ * | ☐ |
| `vform.outlet` | Outlet * | आउटलेट * | ಔಟ್‌ಲೆಟ್ * | ☐ |
| `vform.pctBad` | {pct}% off · must be at least 30% off | {pct}% छूट · कम से कम 30% छूट ज़रूरी है | {pct}% ರಿಯಾಯಿತಿ · ಕನಿಷ್ಠ 30% ರಿಯಾಯಿತಿ ಬೇಕು | ☐ |
| `vform.pctOk` | {pct}% off · meets the 30% minimum | {pct}% छूट · 30% की न्यूनतम सीमा पूरी | {pct}% ರಿಯಾಯಿತಿ · ಕನಿಷ್ಠ 30% ಮಿತಿ ಪೂರೈಸಿದೆ | ☐ |
| `vform.photo` | Photo of the item | आइटम की फ़ोटो | ಐಟಂ ಫೋಟೋ | ☐ |
| `vform.photoAdd` | Add a photo | फ़ोटो जोड़ें | ಫೋಟೋ ಸೇರಿಸಿ | ☐ |
| `vform.photoChange` | Change photo | फ़ोटो बदलें | ಫೋಟೋ ಬದಲಿಸಿ | ☐ |
| `vform.photoHint` | (optional, but customers choose faster with one) | (वैकल्पिक, पर फ़ोटो हो तो ग्राहक जल्दी चुनते हैं) | (ಐಚ್ಛಿಕ, ಆದರೆ ಫೋಟೋ ಇದ್ದರೆ ಗ್ರಾಹಕರು ಬೇಗ ಆರಿಸುತ್ತಾರೆ) | ☐ |
| `vform.photoPreview` | Photo of the item you added | आपके जोड़े गए आइटम की फ़ोटो | ನೀವು ಸೇರಿಸಿದ ಐಟಂ ಫೋಟೋ | ☐ |
| `vform.photoRemove` | Remove photo | फ़ोटो हटाएँ | ಫೋಟೋ ತೆಗೆಯಿರಿ | ☐ |
| `vform.pickupFrom` | Pickup from * | पिकअप शुरू * | ಪಿಕಪ್ ಆರಂಭ * | ☐ |
| `vform.prepared` | Prepared at * | तैयार किया गया * | ತಯಾರಿಸಿದ ಸಮಯ * | ☐ |
| `vform.publish` | Publish now | अभी प्रकाशित करें | ಈಗ ಪ್ರಕಟಿಸಿ | ☐ |
| `vform.quantity` | Quantity * | मात्रा * | ಪ್ರಮಾಣ * | ☐ |
| `vform.quantityAria` | Quantity | मात्रा | ಪ್ರಮಾಣ | ☐ |
| `vform.quickList` | QUICK LIST | क्विक लिस्ट | ತ್ವರಿತ ಪಟ್ಟಿ | ☐ |
| `vform.quickListDup` | QUICK LIST · DUPLICATE | क्विक लिस्ट · प्रतिलिपि | ತ್ವರಿತ ಪಟ್ಟಿ · ನಕಲು | ☐ |
| `vform.rescuePrice` | Rescue price ₹ * | बचाव कीमत ₹ * | ರಕ್ಷಣಾ ಬೆಲೆ ₹ * | ☐ |
| `vform.risk.dairy_dessert` | Dairy dessert | डेयरी मिठाई | ಡೈರಿ ಸಿಹಿ | ☐ |
| `vform.risk.raw` | Raw | कच्चा | ಹಸಿ | ☐ |
| `vform.risk.seafood` | Seafood | समुद्री भोजन | ಸಮುದ್ರಾಹಾರ | ☐ |
| `vform.riskNone` | None | कोई नहीं | ಯಾವುದೂ ಇಲ್ಲ | ☐ |
| `vform.riskNote` | High-risk items: pickup window max 2 hours. | ज़्यादा जोखिम वाली चीज़ें: पिकअप का समय अधिकतम 2 घंटे। | ಹೆಚ್ಚು ಅಪಾಯದ ಪದಾರ್ಥಗಳು: ಪಿಕಪ್ ಸಮಯ ಗರಿಷ್ಠ 2 ಗಂಟೆ. | ☐ |
| `vform.riskTag` | Food risk tag | खाने के जोखिम का टैग | ಆಹಾರ ಅಪಾಯ ಟ್ಯಾಗ್ | ☐ |
| `vform.safeUntil` | Safe to eat until | इस समय तक खाना सुरक्षित | ಇದುವರೆಗೆ ತಿನ್ನಲು ಸುರಕ್ಷಿತ | ☐ |
| `vform.saveChanges` | Save changes | बदलाव सहेजें | ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ | ☐ |
| `vform.startInMin` | in {n} min | {n} मिनट में | {n} ನಿಮಿಷದಲ್ಲಿ | ☐ |
| `vform.startSoon` | Open pickup: | पिकअप खोलें: | ಪಿಕಪ್ ತೆರೆಯಿರಿ: | ☐ |
| `vform.storage` | Storage / handling note | रखने / संभालने की जानकारी | ಸಂಗ್ರಹಣೆ / ನಿರ್ವಹಣೆ ಟಿಪ್ಪಣಿ | ☐ |
| `vform.storagePh` | e.g. Keep refrigerated; reheat thoroughly | जैसे: फ़्रिज में रखें; अच्छी तरह गर्म करें | ಉದಾ: ಫ್ರಿಜ್‌ನಲ್ಲಿಡಿ; ಚೆನ್ನಾಗಿ ಬಿಸಿ ಮಾಡಿ | ☐ |
| `vform.suggested` | Suggested ₹{price} | सुझाव ₹{price} | ಸಲಹೆ ₹{price} | ☐ |
| `vform.suggestedRest` | ({pct}% off) · {hours} h left | ({pct}% छूट) · {hours} घंटे बाकी | ({pct}% ರಿಯಾಯಿತಿ) · {hours} ಗಂಟೆ ಉಳಿದಿದೆ | ☐ |
| `vform.surprise` | Surprise Bag (fixed price, contents hidden until pickup) | सरप्राइज़ बैग (तय कीमत, सामान पिकअप तक छिपा) | ಸರ್ಪ್ರೈಸ್ ಬ್ಯಾಗ್ (ನಿಗದಿತ ಬೆಲೆ, ಪಿಕಪ್‌ವರೆಗೆ ವಿಷಯ ಮರೆಮಾಡಲಾಗಿದೆ) | ☐ |
| `vform.template` | Start from a template | टेम्पलेट से शुरू करें | ಟೆಂಪ್ಲೇಟ್‌ನಿಂದ ಆರಂಭಿಸಿ | ☐ |
| `vform.timeToList` | Time to list: {s}s | लिस्ट करने में समय: {s} सेकंड | ಲಿಸ್ಟ್ ಮಾಡಲು ಸಮಯ: {s} ಸೆಕೆಂಡ್ | ☐ |
| `vform.until` | Until * | तक * | ವರೆಗೆ * | ☐ |
| `vform.useHalf` | Use 50% off (₹{price}) | 50% छूट लगाएँ (₹{price}) | 50% ರಿಯಾಯಿತಿ ಬಳಸಿ (₹{price}) | ☐ |
| `vform.windowNote` | Pickup must start in the future and within 12 hours of creating the listing. | पिकअप भविष्य में और लिस्टिंग बनाने के 12 घंटे के भीतर शुरू होना चाहिए। | ಪಿಕಪ್ ಭವಿಷ್ಯದಲ್ಲಿ ಮತ್ತು ಲಿಸ್ಟಿಂಗ್ ರಚಿಸಿದ 12 ಗಂಟೆಗಳ ಒಳಗೆ ಆರಂಭವಾಗಬೇಕು. | ☐ |

## vlist

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `vlist.back` | Back to Today | आज पर वापस | ಇಂದು ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ | ☐ |
| `vlist.col.collected` | Collected | वसूला | ಸಂಗ್ರಹ | ☐ |
| `vlist.col.donated` | Donated | दान | ದಾನ | ☐ |
| `vlist.col.ended` | Ended | खत्म | ಮುಗಿದದ್ದು | ☐ |
| `vlist.col.missed` | Missed orders | छूटे ऑर्डर | ತಪ್ಪಿದ ಆರ್ಡರ್‌ಗಳು | ☐ |
| `vlist.col.sold` | Sold | बिकी | ಮಾರಾಟ | ☐ |
| `vlist.empty` | Nothing in this range. Try a longer date range or another status. | इस सीमा में कुछ नहीं है। लंबी तारीख़ सीमा या दूसरी स्थिति आज़माएँ। | ಈ ಶ್ರೇಣಿಯಲ್ಲಿ ಏನೂ ಇಲ್ಲ. ದೀರ್ಘ ದಿನಾಂಕ ಶ್ರೇಣಿ ಅಥವಾ ಬೇರೆ ಸ್ಥಿತಿ ಪ್ರಯತ್ನಿಸಿ. | ☐ |
| `vlist.emptyTitle` | No past listings | कोई पिछली लिस्टिंग नहीं | ಹಿಂದಿನ ಲಿಸ್ಟಿಂಗ್‌ಗಳಿಲ್ಲ | ☐ |
| `vlist.f.all` | All | सभी | ಎಲ್ಲಾ | ☐ |
| `vlist.f.cancelled` | Cancelled | रद्द | ರದ್ದಾದ | ☐ |
| `vlist.f.ended` | Ended | खत्म | ಮುಗಿದ | ☐ |
| `vlist.f.paused` | Paused | रोकी हुई | ವಿರಾಮದಲ್ಲಿರುವ | ☐ |
| `vlist.f.soldout` | Sold out | बिक चुकी | ಮಾರಾಟವಾದ | ☐ |
| `vlist.filterRange` | Date range | तारीख़ की सीमा | ದಿನಾಂಕ ಶ್ರೇಣಿ | ☐ |
| `vlist.filterStatus` | Filter by status | स्थिति से छाँटें | ಸ್ಥಿತಿಯ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ | ☐ |
| `vlist.intro` | Listings that are not live any more: ended, sold out, paused or cancelled. What is live is on Today. | वे लिस्टिंग जो अब चालू नहीं हैं: खत्म, बिक चुकी, रोकी या रद्द। जो चालू है वह आज पेज पर है। | ಇನ್ನು ಚಾಲ್ತಿಯಲ್ಲಿಲ್ಲದ ಲಿಸ್ಟಿಂಗ್‌ಗಳು: ಮುಗಿದ, ಮಾರಾಟವಾದ, ವಿರಾಮದಲ್ಲಿರುವ ಅಥವಾ ರದ್ದಾದವು. ಚಾಲ್ತಿಯಲ್ಲಿರುವವು ಇಂದು ಪುಟದಲ್ಲಿವೆ. | ☐ |
| `vlist.next` | Next | अगला | ಮುಂದಿನದು | ☐ |
| `vlist.page` | Page {n} of {m} | पेज {n} / {m} | ಪುಟ {n} / {m} | ☐ |
| `vlist.pages` | Pages | पेज | ಪುಟಗಳು | ☐ |
| `vlist.prev` | Previous | पिछला | ಹಿಂದಿನದು | ☐ |
| `vlist.r.all` | All time | पूरा समय | ಎಲ್ಲಾ ಸಮಯ | ☐ |
| `vlist.sum.collected` | Collected | वसूला गया | ಸಂಗ್ರಹವಾದ ಮೊತ್ತ | ☐ |
| `vlist.sum.donated` | Units donated | दान की इकाइयाँ | ದಾನ ಮಾಡಿದ ಘಟಕಗಳು | ☐ |
| `vlist.sum.listings` | Listings | लिस्टिंग | ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |
| `vlist.sum.sold` | Units sold | बिकी इकाइयाँ | ಮಾರಾಟವಾದ ಘಟಕಗಳು | ☐ |
| `vlist.summary` | Totals for the listings shown | दिखाई गई लिस्टिंग का कुल | ತೋರಿಸಿರುವ ಲಿಸ್ಟಿಂಗ್‌ಗಳ ಒಟ್ಟು | ☐ |
| `vlist.title` | Past listings | पिछली लिस्टिंग | ಹಿಂದಿನ ಲಿಸ್ಟಿಂಗ್‌ಗಳು | ☐ |

## volunteer

| Key | English | हिन्दी | ಕನ್ನಡ | OK? |
|---|---|---|---|---|
| `volunteer.allDone` | All done | सब पूरा हुआ | ಎಲ್ಲಾ ಮುಗಿದಿದೆ | ☐ |
| `volunteer.call` | Call the vendor: {phone} | विक्रेता को फ़ोन करें: {phone} | ಮಾರಾಟಗಾರರಿಗೆ ಕರೆ ಮಾಡಿ: {phone} | ☐ |
| `volunteer.codeAria` | Pickup code {code} | पिकअप कोड {code} | ಪಿಕಪ್ ಕೋಡ್ {code} | ☐ |
| `volunteer.collectBy` | collect by | आखिरी समय | ಕೊನೆಯ ಸಮಯ | ☐ |
| `volunteer.collectedMsg` | This pickup has already been collected. Thank you! | यह पिकअप पहले ही लिया जा चुका है। धन्यवाद! | ಈ ಪಿಕಪ್ ಈಗಾಗಲೇ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ. ಧನ್ಯವಾದ! | ☐ |
| `volunteer.expired` | Link expired | लिंक की समय सीमा खत्म | ಲಿಂಕ್ ಅವಧಿ ಮುಗಿದಿದೆ | ☐ |
| `volunteer.expiredMsg` | The pickup deadline has passed, so this link no longer works. | पिकअप की समय सीमा बीत चुकी है, इसलिए यह लिंक अब काम नहीं करता। | ಪಿಕಪ್ ಗಡುವು ಮುಗಿದಿದೆ, ಆದ್ದರಿಂದ ಈ ಲಿಂಕ್ ಇನ್ನು ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ. | ☐ |
| `volunteer.footer` | No login needed. This link stops working after the pickup deadline. Demo data, fictional vendor. | लॉगिन की ज़रूरत नहीं। पिकअप की समय सीमा के बाद यह लिंक काम नहीं करेगा। डेमो डेटा, काल्पनिक विक्रेता। | ಲಾಗಿನ್ ಬೇಡ. ಪಿಕಪ್ ಗಡುವಿನ ನಂತರ ಈ ಲಿಂಕ್ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ. ಡೆಮೊ ಡೇಟಾ, ಕಾಲ್ಪನಿಕ ಮಾರಾಟಗಾರ. | ☐ |
| `volunteer.for` | For {name} | {name} के लिए | {name} ಅವರಿಗಾಗಿ | ☐ |
| `volunteer.notFound` | Not found | नहीं मिला | ಸಿಗಲಿಲ್ಲ | ☐ |
| `volunteer.notFoundMsg` | We couldn't find this pickup link. Check it with your organisation. | हमें यह पिकअप लिंक नहीं मिला। अपनी संस्था से इसकी जाँच करें। | ಈ ಪಿಕಪ್ ಲಿಂಕ್ ನಮಗೆ ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ಸಂಸ್ಥೆಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ. | ☐ |
| `volunteer.pass` | Volunteer pickup · {ref} | स्वयंसेवक पिकअप · {ref} | ಸ್ವಯಂಸೇವಕ ಪಿಕಪ್ · {ref} | ☐ |
| `volunteer.pickupTime` | Pickup time | पिकअप का समय | ಪಿಕಪ್ ಸಮಯ | ☐ |
| `volunteer.showCode` | Show this code to the vendor | यह कोड विक्रेता को दिखाएँ | ಈ ಕೋಡ್ ಅನ್ನು ಮಾರಾಟಗಾರರಿಗೆ ತೋರಿಸಿ | ☐ |
