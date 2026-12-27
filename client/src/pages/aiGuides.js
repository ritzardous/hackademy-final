export const artwork = {
  fakeTool: ['aiguide6', 'CERT-In', 'AI-assisted malware', 'CERT-In explains how malicious downloads can be disguised as useful software.'],
  voice: ['aiguide5', 'CERT-In', 'Voice and video deepfakes', 'A familiar voice can be copied. Notice how a second call gives the family a separate way to check.'],
  pairing: ['rbi15', 'RBI', 'Impersonation on social media', 'A message can come from a familiar profile even when someone else controls it.'],
  delivery: ['rbi6', 'RBI', 'Phishing links', 'Compare the address in the message with the service you normally use to track your parcel.'],
  parking: ['rbi14', 'RBI', 'QR code fraud', 'Before paying, check the recipient shown in your UPI app. A sticker can change who gets paid.'],
  rental: ['rbi19', 'RBI', 'Money mules', 'Follow the transfers through the middle account. Its owner may be asked to explain where the funds came from.'],
  shares: ['sebiguide17', 'SEBI', 'Deepfake stock price manipulation', 'Follow the sequence from a fabricated endorsement to the promoter selling shares after the price rises.'],
  benefits: ['aiguide4', 'CERT-In', 'AI-assisted impersonation', 'Personal details and fluent language can make a fabricated government notice feel authentic.'],
  bot: ['aiguide7', 'CERT-In', 'Imitation websites and chatbots', 'A convincing support conversation can take place entirely on a fake website.'],
  privacy: ['aiguide11', 'CERT-In', 'Protecting personal information', 'Check the information leaving your device before sending a document to an AI service.'],
}

export function sourceFor(file) {
  if (file.startsWith('rbi')) return 'https://www.rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf#page=' + file.slice(3)
  if (file.startsWith('sebi')) return 'https://investor.sebi.gov.in/pdf/reference-material/ppt/PPT-20-SASMF.pdf#page=17'
  return 'https://cert-in.org.in/PDF/AI_booklet.pdf#page=' + file.slice(7)
}

export const aiGuides = [
  {
    slug: 'fake-ai-app-downloads', kind: 'fakeTool',
    title: 'Fake AI apps and browser extensions',
    summary: 'A free AI translator asks you to install an app or let an extension read every website you visit. Decide what to trust before you give it access.',
    story: 'Imagine a WhatsApp forward offering a free Hindi voice-to-text tool for Android. The download asks for permission to read notifications. A desktop version offers to summarise bank statements but asks to read and change data on every website. These are fictional examples.',
    clue: 'A polished demo and a brand logo can be copied. Notification access may expose messages that appear on screen, including one-time codes. An extension with broad site access may be able to see information on pages where you are signed in. Look at what the software can access and whether it needs that access for the task.',
    lesson: 'Installation and permission are separate decisions',
    detail: 'Downloading an Android installer does not by itself grant notification access. If the phone asks you to install the file or turn on access, cancel. Even after installing an app from a store, review what it asks to see before allowing it.',
    check: 'Start at the AI provider’s official website and follow its download link. Compare the store publisher with the developer listed there. If you only need to transcribe your own recording, ask why the app needs bank alerts or why a browser extension needs every site. Try the service with a sample clip without private details.',
    recovery: 'If you installed it, remove the unfamiliar app or browser extension and review any access you granted. If someone may still have access to the device, disconnect it from the network and use a different trusted device to secure affected accounts. If payment details were exposed or money moved, contact your bank immediately. Keep the listing address and receipts privately.',
    question: 'A translator works on your voice note, then asks for access to your SMS to offer more features. Should you allow it?',
    answer: 'Decline. A working translation shows it can process the clip. Check the official app listing and use a tool that can do the job without access to your messages.',
    extra: ['Get a recovery plan', '/recovery']
  },
  {
    slug: 'deepfake-stock-tips', kind: 'shares',
    title: 'Deepfake stock tips',
    summary: 'A familiar market expert recommends a small company in a video. Who benefits if everyone buys today?',
    story: 'Imagine a clip in your housing society group. A TV anchor seems to recommend a share just before markets open. A link below the clip takes you to a private group where members post screenshots of profits. You can see the price rising in your own broker’s app.',
    clue: 'A real price rise can accompany a fake recommendation. Buying by viewers can move a thinly traded share. A promoter who already owns it may sell into that demand. You could be left with shares you cannot sell at the price you expected.',
    check: 'Look up the full programme on the broadcaster’s own channel. Compare the company name and date. Check the company’s announcements on NSE or BSE. If an adviser claims SEBI registration, compare the registered contact details with the person messaging you independently.',
    recovery: 'Save the clip link, group invitation, trading contract note and order time. Tell your broker whether you placed the order yourself or saw an unfamiliar trade. Report suspected manipulation to the exchange through its official website. If you transferred money to a fake broker, contact your bank immediately.',
    lesson: 'Two different ways to lose money',
    detail: 'With a real trade your broker can show an order record. With a fake trading app, the profit balance may exist only on the screen. Check the order through your existing broker. Refuse a demand to pay an extra tax to a personal UPI address to unlock withdrawals.',
    question: 'The anchor really appeared on television yesterday. Does that confirm the clip?',
    answer: 'Look for the exact recommendation in the original broadcast. A genuine recording can be edited and given a new voice. Even an authentic opinion cannot guarantee a return.'
  },
  {
    slug: 'ai-government-schemes', kind: 'benefits',
    title: 'Fake government benefit videos',
    summary: 'A video promises a new monthly allowance. Check the scheme before sharing Aadhaar or paying a registration fee.',
    story: 'A Hindi video shows a minister announcing ₹3,000 a month for every household. A neighbour forwards it with a registration form and says applications close tonight. The amount and deadline in this example are fictional.',
    clue: 'A convincing clip can combine footage from a real speech with altered audio or invented subtitles. Even if the scheme exists, the form under the video may belong to somebody else.',
    check: 'Type myscheme.gov.in into your browser. Search by the scheme name and check the state, eligibility, issuing department and application process. For a state benefit, confirm the details with the department or local office if the listing is missing. Ask which fees, if any, are officially published.',
    recovery: 'If you submitted documents, record which ones and save the form address privately. Contact the department through its own directory. If you shared Aadhaar, review authentication history through myAadhaar. Tell the group admin the registration link is unverified.',
    lesson: 'Check the application separately',
    detail: 'Suppose the official scheme covers pensioners in one state while the video offers it to everyone in India. That difference is enough to pause. Start the application again from the department’s own page rather than returning to the forwarded form.',
    question: 'Your neighbour received an acknowledgement PDF with a government emblem. Should you use the same link?',
    answer: 'Anyone can put an emblem on a PDF. Ask the department how to check the acknowledgement through its own service. Keep your neighbour’s personal details private.',
    extra: ['Find schemes on myScheme', 'https://www.myscheme.gov.in/']
  },
  {
    slug: 'fake-ai-support', kind: 'bot',
    title: 'Fake AI customer support',
    summary: 'A support chat knows your order number. Find out whether it can really issue a refund.',
    story: 'After a failed ₹850 order, you search for a helpline. A search result opens a chat assistant that replies in Marathi and repeats the order number you just typed. It sends a link to verify your UPI account and offers to watch your screen.',
    clue: 'A chatbot can remember your previous reply and translate it instantly. Repeating a detail you supplied proves little about access to the retailer’s records. A human operator can also take over midway through the chat.',
    check: 'Leave the chat. Open the shopping app from your home screen, choose the order and find Help there. Ask whether a refund exists and which payment method it will return to. Compare the reference with your own transaction history.',
    recovery: 'If you allowed screen sharing, end it and disconnect the affected device. Use a different trusted phone to contact your bank if payment details were visible. Save the chat address and report the fake support listing. If you shared a login, secure it from a trusted device.',
    lesson: 'Read the payment screen aloud',
    detail: 'Say who pays, who receives and how much. If the screen says you pay ₹850 to a support agent, approving it sends money out. A UPI PIN is unnecessary to receive a refund. Close the request and check the actual bank credit.',
    question: 'The assistant offers a video call to prove it works for the shop. What would you do?',
    answer: 'Start a new support conversation inside the original order. A video cannot establish that the first chat belongs to the retailer.',
    extra: ['Practise a UPI refund call', '/practice-call']
  },
  {
    slug: 'ai-document-privacy', kind: 'privacy',
    title: 'What your AI assistant can see',
    summary: 'Before asking AI to translate a bank message or explain a payslip, check what else you are sending.',
    story: 'You want help understanding one unfamiliar debit on a bank statement. You attach the entire PDF to an online assistant. The other pages show your salary, home address, loan instalments and regular transfers to family.',
    clue: 'The service receives the file you attach. A question about one entry can therefore expose the rest of the statement. Storage and use depend on the service, account settings and type of product.',
    check: 'Write the question using invented details. For example, “What does a recurring debit mean?” Leave out the bank account number, UPI ID, reference, names and exact balance. Ask your bank directly to identify an individual transaction.',
    recovery: 'If you uploaded a document, check whether you created a public share link and revoke it. Review the service’s file and chat deletion settings. If a password or active credential was visible, replace it through the original service. Contact your bank if banking secrets were included.',
    lesson: 'A black rectangle can leave text behind',
    detail: 'Drawing over a number in a PDF can leave selectable text underneath. Try copying the covered area into an empty local note. If the number appears, it is still in the file. For a simple translation, retype just the sentence you need.',
    question: 'A family member asks you to translate their medical report using a chatbot. Where do you start?',
    answer: 'Ask their permission and explain where the text would go. You can ask about an unfamiliar term without uploading their report. For a treatment decision, check with the clinician.'
  }
]
