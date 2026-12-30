import type {
  SiteData,
  HomeSlidersConfig,
  SocialConfig,
  FaqConfig,
  LegalConfig,
  TeamConfig,
  AnnouncementConfig,
  NewArrivalsConfig,
  NavigationConfig,
} from '../src/types.ts';

export function createDefaultSliders(): HomeSlidersConfig {
  return {
    showHeroSlider: true,
    heroAutoplay: true,
    heroIntervalSec: 6,
    heroSlides: [
      {
        id: 'hslide-1',
        kicker: 'Tennessee Cash-and-Carry Wholesale Distributor',
        title: 'Wholesale Tobacco, Vape & Store Essentials Built for Retailers',
        subtitle:
          'Stock your convenience store, smoke shop, or gas station directly from our Knoxville warehouse with deep everyday inventory and fast in-store pickup.',
        ctaText: 'Browse Categories',
        ctaLink: '/categories',
        imageUrl: '',
        enabled: true,
      },
      {
        id: 'hslide-2',
        kicker: '24 Hour Delivery & Warehouse Restocking',
        title: 'High-Turn Cigars, Wraps, Papers & Countertop Displays',
        subtitle:
          'Explore fast-moving domestic tobacco cartons, foil cigarillo boxes, unrefined rolling papers, and impulse essentials ready for licensed retailers.',
        ctaText: 'View Cigars & Wraps',
        ctaLink: '/categories?cat=cigars-wraps',
        imageUrl: '',
        enabled: true,
      },
      {
        id: 'hslide-3',
        kicker: 'Visit Us in Knoxville, TN 37932',
        title: 'Flexible Wholesale Service & Dedicated Account Support',
        subtitle:
          'Free shipping over $2000, multiple credit card options, and 30-day exchange support for qualified retail partners.',
        ctaText: 'Plan Store Visit',
        ctaLink: '/contact',
        imageUrl: '',
        enabled: true,
      },
    ],
    showTopProductsSlider: true,
    topProductsHeading: 'Top Selling Products',
    topProductsSubheading:
      'Fast-moving wholesale picks requested most by Tennessee convenience stores and smoke shops.',
    topProductsAutoplay: true,
    topProductsSlides: [
      {
        id: 'tps-1',
        title: 'Domestic Full-Flavor Cartons',
        subtitle: 'Cigarettes & Tobacco',
        meta: '60 Cartons / Case',
        imageUrl: '',
        link: '/categories?cat=cigarettes-tobacco',
        iconKey: 'leaf',
        enabled: true,
      },
      {
        id: 'tps-2',
        title: '2-Pack Foil Cigarillo Boxes',
        subtitle: 'Cigars & Blunt Wraps',
        meta: '30 Pouches / Box',
        imageUrl: '',
        link: '/categories?cat=cigars-wraps',
        iconKey: 'flame',
        enabled: true,
      },
      {
        id: 'tps-3',
        title: 'Unrefined Classic Papers (1¼)',
        subtitle: 'Rolling Papers & Cones',
        meta: '24 Booklets / Box',
        imageUrl: '',
        link: '/categories?cat=rolling-papers-cones',
        iconKey: 'scroll',
        enabled: true,
      },
      {
        id: 'tps-4',
        title: 'Countertop Vapor Displays',
        subtitle: 'Vapes & Devices',
        meta: '5–10 Units / Box',
        imageUrl: '',
        link: '/categories?cat=vapes-accessories',
        iconKey: 'wind',
        enabled: true,
      },
      {
        id: 'tps-5',
        title: 'Classic Disposable Lighter Trays',
        subtitle: 'Lighters & Butane',
        meta: '50 Lighters / Tray',
        imageUrl: '',
        link: '/categories?cat=lighters-butane',
        iconKey: 'sparkles',
        enabled: true,
      },
      {
        id: 'tps-6',
        title: 'Energy Shot Displays (2 oz)',
        subtitle: 'Snacks & Beverages',
        meta: '12 Bottles / Display',
        imageUrl: '',
        link: '/categories?cat=snacks-beverages',
        iconKey: 'coffee',
        enabled: true,
      },
      {
        id: 'tps-7',
        title: 'Natural Leaf Cigar Packs (5-ct)',
        subtitle: 'Cigars & Blunt Wraps',
        meta: '8 Packs / Box',
        imageUrl: '',
        link: '/categories?cat=cigars-wraps',
        iconKey: 'flame',
        enabled: true,
      },
      {
        id: 'tps-8',
        title: 'Refined Butane Canisters',
        subtitle: 'Lighters & Butane',
        meta: '12 Cans / Case',
        imageUrl: '',
        link: '/categories?cat=lighters-butane',
        iconKey: 'droplet',
        enabled: true,
      },
    ],
    showCategoriesSlider: true,
    categoriesSliderHeading: 'Shop by Category',
    categoriesSliderSubheading:
      'Quickly slide through our main wholesale departments and jump right into the items you need.',
    categoriesSliderAutoplay: false,
    showVideoSlider: true,
    videoSliderHeading: 'Warehouse & Product Videos',
    videoSliderSubheading:
      'Watch quick product highlights and warehouse tours. Click any video to expand full screen.',
    videoSliderAutoplay: true,
    videoSliderIntervalSec: 5,
    videoSlides: [
      {
        id: 'vslide-1',
        title: 'Warehouse Walkthrough & Inventory',
        subtitle: 'Upload an MP4/WebM clip or paste a YouTube/Vimeo link in Admin → Home Sliders.',
        videoUrl: '',
        thumbnailUrl: '',
        enabled: true,
      },
      {
        id: 'vslide-2',
        title: 'Top Moving Tobacco & Cigar Displays',
        subtitle: 'Quick look at fast-turn counter racks ready for in-store pickup.',
        videoUrl: '',
        thumbnailUrl: '',
        enabled: true,
      },
      {
        id: 'vslide-3',
        title: 'New Arrivals & Seasonal Restock',
        subtitle: 'Showcase your latest arrivals in full screen for wholesale buyers.',
        videoUrl: '',
        thumbnailUrl: '',
        enabled: true,
      },
    ],
  };
}

export function createDefaultSocial(): SocialConfig {
  return {
    showIcons: true,
    showInFooter: true,
    showInContact: true,
    links: [
      {
        id: 'soc-facebook',
        platform: 'facebook',
        label: 'Facebook',
        url: '',
        enabled: true,
      },
      {
        id: 'soc-instagram',
        platform: 'instagram',
        label: 'Instagram',
        url: '',
        enabled: true,
      },
      {
        id: 'soc-youtube',
        platform: 'youtube',
        label: 'YouTube',
        url: '',
        enabled: true,
      },
      {
        id: 'soc-tiktok',
        platform: 'tiktok',
        label: 'TikTok',
        url: '',
        enabled: true,
      },
      {
        id: 'soc-whatsapp',
        platform: 'whatsapp',
        label: 'WhatsApp',
        url: 'https://wa.me/18656254097',
        enabled: true,
      },
      {
        id: 'soc-x',
        platform: 'x',
        label: 'X (Twitter)',
        url: '',
        enabled: false,
      },
      {
        id: 'soc-linkedin',
        platform: 'linkedin',
        label: 'LinkedIn',
        url: '',
        enabled: false,
      },
    ],
  };
}

export function createDefaultFaq(): FaqConfig {
  return {
    showSection: true,
    heading: 'Frequently Asked Questions',
    subheading:
      'Quick answers about visiting our Knoxville warehouse, eligibility requirements, delivery, and wholesale policies.',
    items: [
      {
        id: 'faq-1',
        question: 'Can I purchase tobacco products online from K-Town Wholesale?',
        answer:
          'No. K-Town Wholesale operates strictly as an in-store wholesale showcase and cash-and-carry warehouse. You can browse our categories online and contact us to confirm stock, then complete all purchases in person at 10646 Checkerboard Lane, Knoxville, TN 37932.',
        enabled: true,
      },
      {
        id: 'faq-2',
        question: 'What documents do first-time buyers need to bring?',
        answer:
          'All buyers must be 21 years of age or older. Please bring a valid government-issued photo ID, your active business license, and your Tennessee Sales Tax Certificate / resale documentation before purchasing tobacco or age-restricted products.',
        enabled: true,
      },
      {
        id: 'faq-3',
        question: 'Do you offer delivery or free shipping?',
        answer:
          'We offer 24-hour delivery coordination for qualified wholesale accounts, with free shipping on qualifying orders over $2,000. Call us at 865-625-4097 or email Ktownwhole1025@gmail.com to confirm eligibility for your store location.',
        enabled: true,
      },
      {
        id: 'faq-4',
        question: 'Which payment methods are accepted at the warehouse?',
        answer:
          'We accept multiple credit cards as well as standard business payment methods in store. Contact our counter team ahead of your visit if you have questions about large case invoices.',
        enabled: true,
      },
      {
        id: 'faq-5',
        question: 'What is your return or exchange policy?',
        answer:
          'Unopened, resalable wholesale merchandise may be eligible for an exchange within 30 days of purchase with your original invoice. Please check with our warehouse team before bringing items back for exchange.',
        enabled: true,
      },
      {
        id: 'faq-6',
        question: 'What are your Knoxville warehouse hours and how can I check stock?',
        answer:
          'We are open Monday through Friday from 8:30 AM to 6:00 PM EST and Saturday from 9:00 AM to 4:00 PM EST (closed Sunday). You can submit an inquiry through our Contact page, call 865-625-4097, or email Ktownwhole1025@gmail.com to verify stock counts before driving over.',
        enabled: true,
      },
    ],
  };
}

export function createDefaultLegal(): LegalConfig {
  const today = 'December 30, 2026';
  return {
    privacyPolicy: {
      title: 'Privacy Policy',
      subtitle:
        'How K-Town Wholesale collects, uses, and protects information submitted through this website.',
      lastUpdated: today,
      sections: [
        {
          id: 'pp-1',
          heading: '1. Overview & Business Scope',
          body: 'K-Town Wholesale ("we," "our," or "us"), located at 10646 Checkerboard Lane, Knoxville, TN 37932, operates this website strictly as a product showcase and wholesale inquiry portal for licensed retailers aged 21 and older. We do not process online retail purchases or store payment card numbers on this website.',
        },
        {
          id: 'pp-2',
          heading: '2. Information We Collect',
          body: 'When you submit a contact or stock inquiry form, we collect the information you voluntarily provide—such as your name, business name, email address, phone number, inquiry type, optional product reference, and message. We also store a local age-verification acknowledgment flag on your browser so you do not have to re-confirm on every page load.',
        },
        {
          id: 'pp-3',
          heading: '3. How We Use Your Information',
          body: 'We use submitted inquiry details solely to respond to your wholesale questions, confirm warehouse stock availability, assist with new retailer onboarding, and improve our catalog. We do not sell, rent, or trade your personal contact information to third-party marketers.',
        },
        {
          id: 'pp-4',
          heading: '4. Data Security & Retention',
          body: 'We take reasonable administrative and technical measures to safeguard inquiry records from unauthorized access. Inquiry submissions are retained only as long as necessary for customer service, wholesale recordkeeping, or compliance with applicable Tennessee and federal laws.',
        },
        {
          id: 'pp-5',
          heading: '5. Your Choices & Contact Information',
          body: 'You may request access to, correction of, or deletion of your submitted inquiry details at any time by contacting us at Ktownwhole1025@gmail.com or calling 865-625-4097.',
        },
      ],
    },
    termsAndConditions: {
      title: 'Terms & Conditions',
      subtitle:
        'Rules and wholesale eligibility requirements governing the use of the K-Town Wholesale website and in-store purchasing.',
      lastUpdated: today,
      sections: [
        {
          id: 'tc-1',
          heading: '1. Age Restriction (21+ Only)',
          body: 'You must be at least 21 years of age to access or use this website. By entering this site, you confirm that you are 21 years of age or older and are accessing this catalog solely for lawful, business-to-business wholesale purposes. Falsifying your age to obtain age-restricted products is illegal and punishable by law.',
        },
        {
          id: 'tc-2',
          heading: '2. In-Store Wholesale Showcase Only',
          body: 'This website does not conduct online sales, e-commerce checkout, or direct-to-consumer shipping of tobacco or nicotine products. Product listings, pack sizes, and availability indicators are provided for informational purposes only and are subject to change without notice. All wholesale transactions are completed in accordance with valid business documentation.',
        },
        {
          id: 'tc-3',
          heading: '3. Retailer Licensing & Compliance',
          body: 'Purchasers of age-restricted merchandise must present a valid government-issued photo ID (21+), active business license, and applicable Tennessee Sales Tax Certificate / tobacco resale documentation. We reserve the right to refuse service or account access if required credentials are missing, expired, or invalid.',
        },
        {
          id: 'tc-4',
          heading: '4. Exchanges & Product Availability',
          body: 'Product availability shown on this site reflects typical warehouse inventory and is not a binding reservation until confirmed by our staff. Exchanges are handled in person within 30 days for eligible, unopened items accompanied by the original invoice, subject to warehouse inspection.',
        },
        {
          id: 'tc-5',
          heading: '5. Intellectual Property & Limitation of Liability',
          body: 'All original logos, text, and layouts on this site are owned by K-Town Wholesale or their respective brand owners. We strive to keep catalog descriptions accurate but are not liable for typographical errors or temporary out-of-stock notices.',
        },
        {
          id: 'tc-6',
          heading: '6. Changes to These Terms & Contact',
          body: 'We may update these Terms & Conditions periodically to reflect legal or operational changes. Questions regarding these terms may be sent to Ktownwhole1025@gmail.com or directed to 10646 Checkerboard Lane, Knoxville, TN 37932.',
        },
      ],
    },
    cookiePolicy: {
      title: 'Cookie Policy',
      subtitle:
        'Details about how K-Town Wholesale uses essential browser storage and cookies to keep this site working reliably.',
      lastUpdated: today,
      sections: [
        {
          id: 'cp-1',
          heading: '1. What Are Cookies & Local Storage?',
          body: 'Cookies and browser local storage are small text entries saved on your device when you visit a website. They help remember essential preferences—such as confirming you are 21+—so the site behaves smoothly as you move between pages.',
        },
        {
          id: 'cp-2',
          heading: '2. Essential Storage We Use',
          body: 'We use strictly necessary browser storage solely for core site functionality:\n• Age Verification Confirmation ("ktown_age_verified_21"): Remembers that you accepted the 21+ entry notice so the popup does not appear on every visit.\n• Security & Session Handling: Protects form submissions and authorized administrator sessions (stored strictly in memory during active sign-in).',
        },
        {
          id: 'cp-3',
          heading: '3. Third-Party Services (Maps & Video)',
          body: 'Our Contact page displays an interactive Google Map to help you find our Knoxville warehouse, and our Video Showcase slider may display embedded YouTube or Vimeo videos. Those third-party services may set their own cookies in accordance with their respective privacy policies when loaded or played.',
        },
        {
          id: 'cp-4',
          heading: '4. Managing or Clearing Cookies',
          body: 'You can clear or block cookies and local storage at any time through your browser settings. Please note that clearing site storage will reset your 21+ age verification confirmation and prompt you to re-confirm on your next visit.',
        },
        {
          id: 'cp-5',
          heading: '5. Questions About This Policy',
          body: 'If you have questions about how cookies or browser storage are used on this site, please contact K-Town Wholesale at Ktownwhole1025@gmail.com or call 865-625-4097.',
        },
      ],
    },
  };
}

export function createDefaultTeam(): TeamConfig {
  return {
    heroHeading: 'Meet the People Behind K-Town Wholesale',
    heroSubheading:
      'Dedicated leadership and warehouse staff focused on dependable stock, honest wholesale pricing, and fast in-store service across Knoxville and East Tennessee.',
    founder: {
      showFounder: true,
      name: 'Your Name',
      role: 'Owner & Founder',
      photoUrl: '',
      quote:
        'Our promise is simple: treat every independent store owner like a partner with reliable inventory, fair wholesale pricing, and fast, respectful service.',
      bio: 'Dedicated to dependable wholesale distribution, long-term partnerships with Tennessee retailers, and consistent service at K-Town Wholesale.',
    },
    showTeamSection: true,
    teamHeading: 'Our Warehouse & Sales Team',
    teamSubheading:
      'Friendly, knowledgeable team members ready to assist you with stock checks, account setup, and quick pickup.',
    members: [
      {
        id: 'tm-1',
        name: 'Team Member Name',
        role: 'Warehouse Operations Manager',
        bio: 'Oversees warehouse inventory, receiving, and fast in-store pickup coordination.',
        photoUrl: '',
        enabled: true,
      },
      {
        id: 'tm-2',
        name: 'Team Member Name',
        role: 'Wholesale Account Specialist',
        bio: 'Helps licensed retailers select top-moving products and manage restock lists.',
        photoUrl: '',
        enabled: true,
      },
      {
        id: 'tm-3',
        name: 'Team Member Name',
        role: 'Inventory & Counter Support',
        bio: 'Supports counter checkout, stock checks, and day-to-day retailer questions.',
        photoUrl: '',
        enabled: true,
      },
    ],
  };
}

export function createDefaultAnnouncement(): AnnouncementConfig {
  return {
    enabled: true,
    text: 'Free 24-hour delivery coordination on qualifying wholesale orders over $2,000 · Knoxville, TN Cash-and-Carry',
    linkText: 'View New Arrivals',
    linkUrl: '/categories?filter=new',
  };
}

export function createDefaultNewArrivals(): NewArrivalsConfig {
  return {
    showSection: true,
    heading: 'New Arrivals & Featured Restocks',
    subheading:
      'Freshly stocked wholesale lines ready for licensed retailer pickup. Click any item for case details or add it to your call-ahead inquiry list.',
  };
}

export function createDefaultSiteData(): SiteData {
  return {
    general: {
      businessName: 'K-Town Wholesale',
      tagline: 'Your Convenient Solution',
      logoUrl: '/assets/aistudio/logo_with_bgc_a8d20d7d.png',
      ageNoticeText:
        'B2B Wholesale Showcase · Licensed Retailers Only (21+) · Valid TN Sales Tax Certificate Required for Tobacco Purchases',
      inStoreOnlyLabel: 'In-Store Wholesale Pickup Only — No Online Checkout',
      copyrightText: 'K-Town Wholesale. All rights reserved.',
    },
    home: {
      heroKicker: 'Tennessee Cash-and-Carry Wholesale Distributor',
      heroTitle: 'Wholesale Tobacco, Vape & Store Essentials Built for Retailers',
      heroSubtitle:
        'Stock your convenience store, smoke shop, or gas station directly from our Tennessee warehouse. Transparent case pricing, deep everyday inventory, and fast in-store pickup.',
      primaryCtaText: 'Browse Categories',
      secondaryCtaText: 'Plan Store Visit',
      highlights: [
        {
          value: '01',
          label: '24 Hour Delivery',
          detail: 'Get free shipping over $2000.',
        },
        {
          value: '02',
          label: 'Guaranteed Satisfaction',
          detail: 'Top notch customer service.',
        },
        {
          value: '03',
          label: 'Trusted by Professionals',
          detail: 'Within 30 days for an exchange.',
        },
        {
          value: '04',
          label: 'Customs-free Delivery',
          detail: 'Pay with Multiple Credit Cards',
        },
      ],
      sliders: createDefaultSliders(),
      featuredCategoriesHeading: 'Wholesale Departments',
      featuredCategoriesSubheading:
        'Explore our core in-store inventory organized for quick retailer restocking. Filter items dynamically by department, brand, or availability.',
      whyChooseHeading: 'Built for Independent Store Owners',
      whyChooseSubheading:
        'No dropship delays, no mystery fees. Walk into our warehouse and work directly with a Tennessee team that knows fast-moving convenience retail.',
      whyChoosePoints: [
        {
          number: '01',
          title: 'Fast Cash-and-Carry Turnaround',
          description:
            'Inspect fresh stock in person, compare pack formats, and load directly to your vehicle without waiting on multi-day freight windows.',
        },
        {
          number: '02',
          title: 'One-Stop Counter & Shelf Restocking',
          description:
            'Pair core tobacco and cigar lines with lighters, papers, beverages, snacks, and everyday counter goods on a single wholesale invoice.',
        },
        {
          number: '03',
          title: 'Upfront Stock Verification',
          description:
            'Call, email, or send an inquiry before driving over so our warehouse team can confirm case counts and hold high-demand SKUs.',
        },
      ],
      ctaHeading: 'Planning Your Next Restock Trip?',
      ctaSubheading:
        'Contact our warehouse team to confirm product availability, ask about case quantities, or get directions for your first visit.',
      ctaButtonText: 'Contact & Directions',
    },
    about: {
      heroHeading: 'Your Reliable Tennessee Wholesale Partner',
      heroSubheading:
        'K-Town Wholesale supplies licensed smoke shops, convenience stores, and gas stations with dependable tobacco lines, counter essentials, and everyday retail goods.',
      storyTitle: 'Built Around Fast, Honest In-Store Wholesale',
      storyParagraphs: [
        'K-Town Wholesale was founded with a straightforward goal: give independent Tennessee retailers a single, well-organized wholesale destination where they can see products firsthand, get straight answers on stock, and restock efficiently.',
        'Whether you operate a neighborhood convenience store, a multi-location fuel station, or a specialty smoke shop, shelf uptime drives repeat traffic. Our warehouse stocks top-moving tobacco products, cigars, rolling papers, vapes, glass, lighters, beverages, and snacks ready for same-day pickup.',
        'Because we focus strictly on in-store wholesale relationships rather than anonymous online shipping, our team stays closely connected to what customers are actually asking for across East Tennessee and neighboring markets.',
      ],
      missionTitle: 'Our Mission',
      missionText:
        'To be the most convenient, reliable cash-and-carry wholesale partner for local retailers by combining deep stock depth, fair case pricing, and respectful, fast counter service.',
      visionTitle: 'Our Vision',
      visionText:
        'To help independent store owners across Tennessee keep high-margin categories consistently stocked and grow stronger repeat business in their communities.',
      valuesHeading: 'How We Operate',
      values: [
        {
          title: 'In-Stock Reliability',
          description:
            'We track core SKUs closely so your everyday bestsellers are on the shelf when you pull up to our warehouse.',
        },
        {
          title: 'Transparent B2B Service',
          description:
            'Clear pack counts, straightforward communication by phone or email, and honest stock updates with zero gimmicks.',
        },
        {
          title: 'Strict Age & License Compliance',
          description:
            'We sell exclusively to verified, licensed retailers aged 21 and older in accordance with federal and Tennessee regulations.',
        },
        {
          title: 'Curated Store Variety',
          description:
            'Alongside core tobacco products, we regularly source trending novelty, beverage, snack, and impulse items that lift basket size.',
        },
      ],
      complianceTitle: 'Regulatory & Age-Verification Policy (21+)',
      complianceText:
        'K-Town Wholesale does not conduct online sales or direct-to-consumer shipping of tobacco or nicotine products. All purchases occur in person at our Tennessee wholesale facility. First-time buyers must present valid government-issued photo ID (21+), a copy of their active business license, and their Tennessee Sales Tax Certificate / tobacco resale documentation prior to purchasing age-restricted merchandise.',
      coverageHeading: 'Primary Service Region',
      coverageAreas: [
        'Knoxville & Knox County',
        'Oak Ridge & Anderson County',
        'Maryville & Blount County',
        'Sevierville & Pigeon Forge',
        'Morristown & Hamblen County',
        'Chattanooga & Corridor Retailers',
        'Crossville & Cumberland Plateau',
        'Tri-Cities & Surrounding East TN',
      ],
    },
    services: {
      heroHeading: 'Wholesale Services & Store Support',
      heroSubheading:
        'Practical, hands-on services designed to shorten your restocking trips and keep high-margin store shelves profitable.',
      processHeading: 'How In-Store Purchasing Works',
      processSubheading:
        'Visit us in Tennessee with your business documentation to start buying at wholesale case pricing.',
      processSteps: [
        {
          number: '01',
          title: 'Reach Out or Check Stock',
          description:
            'Browse our online categories, then call, email, or submit an inquiry to verify specific items before making the drive.',
        },
        {
          number: '02',
          title: 'Bring Business Credentials',
          description:
            'On your first visit, bring valid 21+ ID, business license, and Tennessee sales tax resale certificate for quick account setup.',
        },
        {
          number: '03',
          title: 'Shop & Load On Site',
          description:
            'Walk our organized aisles, inspect packaging and pack sizes directly, check out at the counter, and load up immediately.',
        },
        {
          number: '04',
          title: 'Schedule Repeat Restocks',
          description:
            'Establish a weekly or bi-weekly pickup routine with our team to keep top-moving tobacco and convenience items always in stock.',
        },
      ],
      items: [
        {
          id: 'srv-cash-carry',
          number: '01',
          title: 'Bulk Cash-and-Carry Warehouse Pickup',
          description:
            'Walk-in wholesale purchasing built for speed. Pick single displays, half-cases, or full master cases with immediate loading at our Tennessee facility.',
          details: [
            'Wide selection of core tobacco, cigars, wraps, and smoke shop lines',
            'Clear shelf labeling and rapid counter checkout',
            'No shipping delays, freight damage, or minimum-pallet barriers',
          ],
          highlight: 'Core Service',
        },
        {
          id: 'srv-call-ahead',
          number: '02',
          title: 'Call-Ahead Stock Holds & Inquiry Support',
          description:
            'Save valuable time off the store floor. Send us your restock list by phone, email, or contact form so we can verify inventory ahead of your arrival.',
          details: [
            'Fast confirmation of flavors, carton styles, and display counts',
            'Advance notice on low-stock or seasonal SKUs',
            'Dedicated point of contact for repeat Tennessee buyers',
          ],
        },
        {
          id: 'srv-new-store',
          number: '03',
          title: 'New Store Opening Assortments',
          description:
            'Launching a new convenience store, gas station, or smoke shop? Our staff helps you build a balanced opening inventory focused on proven movers.',
          details: [
            'Practical mix of tobacco, papers, lighters, snacks, and counter items',
            'Balanced case quantities so cash flow stays flexible',
            'Planogram suggestions for high-visibility front-counter racks',
          ],
        },
        {
          id: 'srv-trending',
          number: '04',
          title: 'Seasonal & Trending Product Sourcing',
          description:
            'Customer tastes move quickly. We continuously evaluate new wraps, hardware accessories, energy drinks, and impulse products worth testing on your shelves.',
          details: [
            'Fresh display units and countertop point-of-sale packs',
            'Seasonal beverage and snack additions for peak travel months',
            'Direct feedback loop to request lines your shoppers ask for',
          ],
        },
        {
          id: 'srv-multi-store',
          number: '05',
          title: 'Multi-Location Retailer Restocking',
          description:
            'Operate two or more locations across Tennessee? Consolidate your purchasing paperwork and standardize best-selling assortments across every store.',
          details: [
            'Organized invoices suited for multi-site bookkeeping',
            'Volume allocation planning for flagship SKUs',
            'Consistent pickup scheduling for managers or buyers',
          ],
        },
        {
          id: 'srv-compliance',
          number: '06',
          title: 'Trade Account & Resale Documentation',
          description:
            'Straightforward onboarding for licensed retailers. We maintain clean wholesale account files so repeat visits stay quick and compliant.',
          details: [
            'Clear checklist for Tennessee resale certificates and permits',
            'Accurate wholesale invoicing for tobacco tax recordkeeping',
            'Strict 21+ B2B standards across all age-restricted products',
          ],
        },
      ],
      bottomNote:
        'Note: K-Town Wholesale operates exclusively as an in-store wholesale supplier. We do not ship tobacco or nicotine products online.',
    },
    contact: {
      heroHeading: 'Visit Our Warehouse or Get in Touch',
      heroSubheading:
        'Visit our Knoxville, Tennessee wholesale warehouse or reach our team directly by phone or email for stock checks and account inquiries.',
      streetAddress: '10646 Checkerboard Lane',
      city: 'Knoxville',
      state: 'TN',
      zipCode: '37932',
      country: 'USA',
      addressNote: '10646 Checkerboard Lane, Knoxville, TN 37932',
      latitude: 35.9606,
      longitude: -83.9207,
      phone: '865-625-4097',
      secondaryPhone: '',
      email: 'Ktownwhole1025@gmail.com',
      salesEmail: '',
      hours: [
        { days: 'Monday – Friday', hours: '8:30 AM – 6:00 PM EST' },
        { days: 'Saturday', hours: '9:00 AM – 4:00 PM EST' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      pickupNote:
        'In-store wholesale pickup only. First-time buyers should bring valid 21+ ID, business license, and TN Sales Tax Certificate.',
      directionsNote:
        'Convenient access in West Knoxville (37932) with loading area parking for vans, box trucks, and SUVs.',
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=10646+Checkerboard+Lane+Knoxville+TN+37932',
    },
    categories: [
      {
        id: 'cat-tobacco',
        slug: 'cigarettes-tobacco',
        name: 'Cigarettes & Tobacco',
        shortDescription: 'Major domestic carton lines, pipe tobacco bags, and filtered cigars for licensed retailers.',
        imageUrl: '',
        iconKey: 'leaf',
        sortOrder: 1,
        featured: true,
      },
      {
        id: 'cat-cigars-wraps',
        slug: 'cigars-wraps',
        name: 'Cigars & Blunt Wraps',
        shortDescription: 'Foil pouches, tipped cigarillos, natural leaf wraps, and high-turn countertop boxes.',
        imageUrl: '',
        iconKey: 'flame',
        sortOrder: 2,
        featured: true,
      },
      {
        id: 'cat-papers-cones',
        slug: 'rolling-papers-cones',
        name: 'Rolling Papers & Cones',
        shortDescription: 'King-size papers, unrefined pre-rolled cones, filter tips, and rolling trays.',
        imageUrl: '',
        iconKey: 'scroll',
        sortOrder: 3,
        featured: true,
      },
      {
        id: 'cat-vapes',
        slug: 'vapes-accessories',
        name: 'Vapes & Devices',
        shortDescription: 'Retail display cases of compliant vapor devices, pods, batteries, and chargers.',
        imageUrl: '',
        iconKey: 'wind',
        sortOrder: 4,
        featured: true,
      },
      {
        id: 'cat-glass-hookah',
        slug: 'glass-hookah',
        name: 'Glass & Hookah Supplies',
        shortDescription: 'Hookah tobacco tubs, coconut charcoal cubes, hoses, foils, and durable glass displays.',
        imageUrl: '',
        iconKey: 'droplet',
        sortOrder: 5,
        featured: true,
      },
      {
        id: 'cat-lighters',
        slug: 'lighters-butane',
        name: 'Lighters, Torch & Butane',
        shortDescription: 'Standard tray lighters, windproof torches, refined butane canisters, and odor eliminators.',
        imageUrl: '',
        iconKey: 'sparkles',
        sortOrder: 6,
        featured: true,
      },
      {
        id: 'cat-snacks-bevs',
        slug: 'snacks-beverages',
        name: 'Snacks & Beverages',
        shortDescription: 'Energy shots, cold-case drinks, jerky, nuts, candy bars, and impulse grab-and-go packs.',
        imageUrl: '',
        iconKey: 'coffee',
        sortOrder: 7,
        featured: true,
      },
      {
        id: 'cat-store-supplies',
        slug: 'store-essentials',
        name: 'C-Store Essentials',
        shortDescription: 'Paper bags, cups, OTC travel packs, phone cables, air fresheners, and register supplies.',
        imageUrl: '',
        iconKey: 'store',
        sortOrder: 8,
        featured: true,
      },
    ],
    products: [
      {
        id: 'prd-01',
        categoryId: 'cat-tobacco',
        sku: 'KT-TB-101',
        name: 'Domestic Full-Flavor Cartons',
        brand: 'Leading National Brands',
        packSize: '10 Packs / Carton · 60 Cartons / Case',
        description: 'Everyday core tobacco cartons available in king and 100s styles for licensed Tennessee retailers.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-02',
        categoryId: 'cat-tobacco',
        sku: 'KT-TB-104',
        name: 'Value Pipe Tobacco Pouches (16 oz)',
        brand: 'Multi-Brand Selection',
        packSize: '6 Bags / Case',
        description: 'Resealable 1 lb economy tobacco bags in classic, gold, and menthol blends.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-03',
        categoryId: 'cat-tobacco',
        sku: 'KT-TB-108',
        name: 'Filtered Little Cigar Cartons',
        brand: 'Assorted Core Lines',
        packSize: '10 Packs / Carton',
        description: 'Fast-turning filtered cigar cartons packed for shelf rack merchandising.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-04',
        categoryId: 'cat-cigars-wraps',
        sku: 'KT-CW-201',
        name: '2-Pack Foil Cigarillo Boxes',
        brand: 'Top Retail Favorites',
        packSize: '30 Pouches / Box · 10 Boxes / Case',
        description: 'High-turn convenience counter cigarillo displays across popular sweet and classic profiles.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-05',
        categoryId: 'cat-cigars-wraps',
        sku: 'KT-CW-205',
        name: 'Natural Leaf Cigar Packs (5-Count)',
        brand: 'Heritage Leaf Lines',
        packSize: '8 Packs / Display Box',
        description: 'Aromatic natural leaf cigar packs stocked in sealed freshness boxes.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-06',
        categoryId: 'cat-cigars-wraps',
        sku: 'KT-CW-211',
        name: 'Slow-Burn Hemp Wraps (2-Pack)',
        brand: 'Assorted Flavors',
        packSize: '25 Pouches / Display Box',
        description: 'Tobacco-free herbal wraps in resealable foil pouches for smoke shop racks.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: true,
      },
      {
        id: 'prd-07',
        categoryId: 'cat-papers-cones',
        sku: 'KT-PC-301',
        name: 'Unrefined Classic Rolling Papers (1¼)',
        brand: 'Popular Paper Brands',
        packSize: '24 Booklets / Box',
        description: 'Ultra-thin unbleached rolling paper booklets with natural gum line.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-08',
        categoryId: 'cat-papers-cones',
        sku: 'KT-PC-306',
        name: 'Pre-Rolled King Size Cones (3-Pack)',
        brand: 'Core Display Line',
        packSize: '32 Packs / Display Box',
        description: 'Ready-to-fill unrefined cones packaged in protective tubes with packing tools.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: true,
      },
      {
        id: 'prd-09',
        categoryId: 'cat-papers-cones',
        sku: 'KT-PC-312',
        name: 'Metal Rolling Trays (Medium & Large)',
        brand: 'Graphic & Solid Series',
        packSize: '12 Trays / Carton',
        description: 'Rolled-edge steel display trays stocked in assorted finishes and seasonal artwork.',
        imageUrl: '',
        availability: 'low_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-10',
        categoryId: 'cat-vapes',
        sku: 'KT-VP-401',
        name: 'Countertop Vapor Device Displays',
        brand: 'Authorized Lines',
        packSize: '5–10 Units / Display Box',
        description: 'Compliant vapor devices and starter kits available for in-store licensed account pickup.',
        imageUrl: '',
        availability: 'call_ahead',
        featured: true,
        isNew: true,
      },
      {
        id: 'prd-11',
        categoryId: 'cat-vapes',
        sku: 'KT-VP-407',
        name: '510 Thread Variable Voltage Batteries',
        brand: 'Multi-Finish Pack',
        packSize: '20 Units / Counter Display',
        description: 'USB-C rechargeable pocket batteries with display box packaging for glass cases.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-12',
        categoryId: 'cat-glass-hookah',
        sku: 'KT-GH-501',
        name: 'Natural Coconut Hookah Charcoal Cubes',
        brand: 'Premium Burn Series',
        packSize: '10 Boxes (1 kg) / Case',
        description: 'Long-burning low-ash coconut shell charcoal cubes tailored for hookah lounges and shops.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-13',
        categoryId: 'cat-glass-hookah',
        sku: 'KT-GH-505',
        name: 'Heavy-Duty Hookah Foil Rolls',
        brand: 'Pre-Cut & Roll Options',
        packSize: '12 Packs / Case',
        description: 'Thick gauge aluminum hookah foil sheets and punch-ready wraps.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-14',
        categoryId: 'cat-glass-hookah',
        sku: 'KT-GH-512',
        name: 'Borosilicate Hand Pipes & Displays',
        brand: 'Assorted Artisan Stock',
        packSize: 'Individual & Tray Lots',
        description: 'Curated counter glass assortment inspected on site during your warehouse visit.',
        imageUrl: '',
        availability: 'call_ahead',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-15',
        categoryId: 'cat-lighters',
        sku: 'KT-LB-601',
        name: 'Classic Disposable Lighter Trays',
        brand: 'Top Trusted Brands',
        packSize: '50 Lighters / Tray',
        description: 'Standard child-resistant pocket lighters in high-visibility register counter trays.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-16',
        categoryId: 'cat-lighters',
        sku: 'KT-LB-606',
        name: 'Triple-Jet Butane Torch Displays',
        brand: 'Assorted Metallic',
        packSize: '12 Torches / Box',
        description: 'Refillable wind-resistant torch lighters built for high counter margins.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: true,
      },
      {
        id: 'prd-17',
        categoryId: 'cat-lighters',
        sku: 'KT-LB-610',
        name: 'Refined Butane Fuel Canisters (300 ml)',
        brand: 'High-Purity Formula',
        packSize: '12 Cans / Case',
        description: 'Universal adapter cap butane fuel canisters compatible with standard refillable torches.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-18',
        categoryId: 'cat-snacks-bevs',
        sku: 'KT-SB-701',
        name: 'Energy Shot Counter Displays (2 oz)',
        brand: 'Fast-Turn Assortment',
        packSize: '12 Bottles / Display · 12 Displays / Case',
        description: 'Compact checkout-lane energy shots in berry, grape, and extra-strength flavors.',
        imageUrl: '',
        availability: 'in_stock',
        featured: true,
        isNew: false,
      },
      {
        id: 'prd-19',
        categoryId: 'cat-snacks-bevs',
        sku: 'KT-SB-709',
        name: 'Assorted Jerky, Nuts & Trail Packs',
        brand: 'C-Store Snack Favorites',
        packSize: '12–24 Units / Peg Case',
        description: 'Single-serve protein snacks and sweet-salty impulse bags ready for end-cap hooks.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
      {
        id: 'prd-20',
        categoryId: 'cat-store-supplies',
        sku: 'KT-CS-801',
        name: 'Car Air Freshener Hanging Trees & Cans',
        brand: 'Popular Scents',
        packSize: '24 Units / Display Box',
        description: 'Register-side automotive scent packs stocked year-round for convenience traffic.',
        imageUrl: '',
        availability: 'in_stock',
        featured: false,
        isNew: false,
      },
    ],
    seo: {
      metaTitle: 'K-Town Wholesale – Tennessee Tobacco, Vape & Store Supplier',
      metaDescription:
        'Licensed Tennessee wholesale distributor for tobacco, cigars, wraps, vapes, glass, lighters, snacks & store supplies. Browse catalog and visit our warehouse.',
      keywords:
        'Knoxville wholesale tobacco, Tennessee smoke shop distributor, cash and carry wholesale TN, convenience store supplier Tennessee, wholesale cigars wraps vapes',
      serviceArea: 'Knoxville & East Tennessee',
      priceRange: '$$',
      openingHoursSchema: 'Mo-Fr 08:30-18:00, Sa 09:00-16:00',
      ogImageUrl: '/assets/aistudio/logo_with_bgc_a8d20d7d.png',
    },
    social: createDefaultSocial(),
    faq: createDefaultFaq(),
    legal: createDefaultLegal(),
    team: createDefaultTeam(),
    announcement: createDefaultAnnouncement(),
    newArrivals: createDefaultNewArrivals(),
    navigation: createDefaultNavigation(),
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultNavigation(): NavigationConfig {
  return {
    headerLinks: [
      { id: 'nav-home', label: 'Home', url: '/', enabled: true, openInNewTab: false },
      { id: 'nav-categories', label: 'Categories', url: '/categories', enabled: true, openInNewTab: false },
      { id: 'nav-services', label: 'Services', url: '/services', enabled: true, openInNewTab: false },
      { id: 'nav-about', label: 'About', url: '/about', enabled: true, openInNewTab: false },
      { id: 'nav-contact', label: 'Contact', url: '/contact', enabled: true, openInNewTab: false },
    ],
    footerLinks: [
      { id: 'ftr-home', label: 'Home', url: '/', enabled: true, openInNewTab: false },
      { id: 'ftr-categories', label: 'Categories', url: '/categories', enabled: true, openInNewTab: false },
      { id: 'ftr-services', label: 'Services', url: '/services', enabled: true, openInNewTab: false },
      { id: 'ftr-about', label: 'About Us', url: '/about', enabled: true, openInNewTab: false },
      { id: 'ftr-team', label: 'Our Team', url: '/team', enabled: true, openInNewTab: false },
      { id: 'ftr-contact', label: 'Contact & Map', url: '/contact', enabled: true, openInNewTab: false },
    ],
    legalLinks: [
      { id: 'lgl-privacy', label: 'Privacy Policy', url: '/privacy-policy', enabled: true, openInNewTab: false },
      { id: 'lgl-terms', label: 'Terms & Conditions', url: '/terms', enabled: true, openInNewTab: false },
      { id: 'lgl-cookie', label: 'Cookie Policy', url: '/cookie-policy', enabled: true, openInNewTab: false },
    ],
  };
}
