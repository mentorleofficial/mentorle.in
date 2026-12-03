// Mentorle Books (/books, book details + checkout in the site modal, /orders, the homepage and mentor-profile blocks).
// The catalogue, prices and discounts come from the platform's database (Admin → Books); this file holds the copy.
// No Figma: modelled on mentorle-context/Mentorle_Books (1).html in the site's theme (SPEC-VS-DESIGN BO rows).

export const BOOKS_PATH = "/books";
export const ORDERS_PATH = "/orders";

export type BookFormat = "ebook" | "paperback";

export type BookFormatOption = {
  id: string;
  format: BookFormat;
  mrp: number;
  discountPercent: number; // everyone
  memberDiscountPercent: number; // students with an active plan
  gstPercent: number;
  shippingFee: number; // paperback; 0 = free shipping
};

export type Book = {
  id: string;
  slug: string;
  title: string;
  blurb: string | null;
  description: string | null;
  category: { slug: string; label: string; sortOrder?: number } | null;
  coverUrl: string | null;
  author: { name: string; mentorSlug: string | null };
  mentorId: string | null;
  featured: boolean;
  formats: BookFormatOption[];
};

export const formatLabel: Record<BookFormat, string> = { ebook: "E-book", paperback: "Paperback" };

// Mirrors the database's price_resource_format(): the better discount (no stacking), whole rupees, GST on top.
// For display only; the charge is always worked out on the server.
export function priceOf(option: BookFormatOption, member = false) {
  const memberBetter = member && option.memberDiscountPercent > option.discountPercent;
  const discount = memberBetter ? option.memberDiscountPercent : option.discountPercent;
  const price = Math.round(option.mrp * (1 - discount / 100));
  return { mrp: option.mrp, discount, member: memberBetter, price, gst: Math.round(price * option.gstPercent) / 100, shipping: option.format === "paperback" ? option.shippingFee : 0 };
}

// The cheapest way in, for cards ("₹449").
export const startingPrice = (book: Book) => Math.min(...book.formats.map((option) => priceOf(option).price));
export const bestMemberDiscount = (book: Book) => Math.max(0, ...book.formats.map((option) => option.memberDiscountPercent - option.discountPercent > 0 ? option.memberDiscountPercent : 0));

export const booksPage = {
  metaTitle: "Mentorle Books",
  // A book page's description ends with its formats (src/app/books/[slug]/page.tsx).
  metaFormats: (formats: BookFormat[]) =>
    formats.length > 1 ? "Available as an e-book and paperback." : formats[0] === "paperback" ? "Available as a paperback." : "Available as an e-book.",
  metaDescription: "Books written by Mentorle mentors: practical guides to mobile development, system design and technical interviews.",
  hero: {
    eyebrow: "Mentorle Books",
    title: "Books from\nour mentors",
    subtitle: "Practical guides written by the people who mentor on Mentorle: build better apps and prepare for your next technical interview.",
  },
  catalogue: {
    label: "Books",
    all: "All books",
    count: (count: number) => (count === 1 ? "1 book" : `${count} books`),
    empty: "No books here yet. Check back soon.",
    searchLabel: "Search books",
    searchPlaceholder: "Search by title, author or topic",
    noMatch: "No books match your search.",
    clear: "Clear filters",
    pagination: "Book pages",
    pageOf: (page: number, count: number) => `page ${page} of ${count}`,
    showing: (from: number, to: number, total: number) => (total <= to - from + 1 ? `Showing all ${total}` : `Showing ${from}–${to} of ${total}`),
  },
  card: {
    by: (name: string) => `By ${name}`,
    from: "From",
    view: "View details",
    formats: (formats: BookFormat[]) => formats.map((format) => formatLabel[format]).join(" · "),
  },
};

export const homeBooks = {
  eyebrow: "Mentorle Books",
  title: "Books from\nour mentors",
  description: "Practical guides to mobile development, system design and technical interviews, written by Mentorle mentors.",
  action: "View all books",
};

export const mentorBooksCopy = {
  eyebrow: "BOOKS",
  title: (firstName: string) => `Books by ${firstName}`,
};

export const bookDialogCopy = {
  close: "Close",
  details: {
    by: "By",
    chooseFormat: "Choose a format",
    shipping: (fee: string) => `+ ${fee} shipping`,
    freeShipping: "Free shipping",
    gst: (percent: number) => `+ ${percent}% GST`,
    instant: "Instant download",
    delivered: "Delivered to your door",
    memberPrice: (price: string, percent: number) => `Pro members pay ${price} (${percent}% off).`,
    memberLink: "See Mentorle Plus",
    youAreMember: "Your member price is applied.",
    buy: (price: string) => `Buy now · ${price}`,
    owned: "You already own this e-book.",
    openOrders: "Open My orders",
    unavailable: "This book isn’t available right now.",
  },
  account: {
    title: "Create your account",
    subtitle: "We’ll keep your order and e-book in your Mentorle account. It takes a minute.",
    haveAccount: "Already on Mentorle?",
    logIn: "Log in",
    loginTitle: "Log in to continue",
    loginSubtitle: "Use your Mentorle account to buy this book.",
    newHere: "New to Mentorle?",
    createAccount: "Create an account",
    continue: "Continue",
    continuing: "One moment…",
    logInCta: "Log in & continue",
    terms: { before: "I agree to the", terms: "Terms", and: "and", privacy: "Privacy Policy" },
    emailTaken: "This email already has an account. Log in instead.",
  },
  checkout: {
    title: "Checkout",
    contact: "Your details",
    name: "Full name",
    email: "Email",
    phone: "Phone",
    address: "Delivery address",
    shipName: "Recipient’s name",
    shipPhone: "Recipient’s phone",
    line1: "House / flat, street",
    line2: "Area, landmark",
    line2Suffix: "(optional)",
    city: "City",
    state: "State",
    choose: "Choose",
    pincode: "PIN code",
    summary: "Order summary",
    copy: "1 copy",
    mrp: "Price (MRP)",
    discount: (percent: number) => `Discount (${percent}%)`,
    memberDiscount: (percent: number) => `Member discount (${percent}%)`,
    gst: (percent: number) => `GST (${percent}%)`,
    shipping: "Shipping",
    free: "Free",
    total: "Total",
    pay: (amount: string) => `Pay ${amount}`,
    paying: "Opening checkout…",
    note: "You’ll pay securely on Cashfree.",
    ebookNote: "Your e-book appears in My orders as soon as you’ve paid, and we email you too.",
    paperbackNote: "We’ll email you the tracking link once your book is dispatched.",
    back: "Back",
    mentorAccount: "Mentor and admin accounts can’t buy books. Log in with a student account.",
  },
  errors: {
    name: "Enter your full name.",
    phone: "Enter a valid 10-digit phone number.",
    line1: "Enter your house or flat and street.",
    city: "Enter your city.",
    state: "Choose your state.",
    pincode: "Enter a 6-digit PIN code.",
    generic: "Couldn’t start the payment. Please try again.",
  },
};

export const ordersCopy = {
  eyebrow: "Your account",
  title: "My orders",
  subtitle: "Your books from Mentorle: download e-books and track deliveries here.",
  loading: "Loading your orders…",
  signedOut: { title: "Log in to see your orders", body: "Your book orders and e-books live in your Mentorle account.", login: "Log in", signup: "Create an account" },
  empty: { title: "No orders yet", body: "Books from our mentors will show up here once you buy one.", cta: "Browse books" },
  error: "Couldn’t load your orders. Please refresh.",
  placed: (date: string) => `Placed ${date}`,
  total: "Total",
  download: "Download e-book",
  downloading: "Preparing…",
  downloadError: "Couldn’t open the e-book. Please try again.",
  notReady: "This e-book isn’t ready to download. Email support@mentorle.in with your order number and we’ll send it.",
  track: "Track parcel",
  tracking: (number: string) => `Tracking number ${number}`,
  deliverTo: "Delivering to",
  timeline: "Order updates",
  status: {
    pending_payment: "Awaiting payment",
    failed: "Payment failed",
    paid: "Paid",
    processing: "Being prepared",
    dispatched: "Dispatched",
    delivered: "Delivered",
    cancelled: "Cancelled",
    refunded: "Refunded",
  } as Record<string, string>,
};

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];
