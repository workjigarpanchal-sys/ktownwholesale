export type CategoryIconKey =
  | 'leaf'
  | 'flame'
  | 'wind'
  | 'scroll'
  | 'sparkles'
  | 'coffee'
  | 'package'
  | 'shield'
  | 'store'
  | 'droplet';

export interface SiteGeneral {
  businessName: string;
  tagline: string;
  logoUrl: string;
  ageNoticeText: string;
  inStoreOnlyLabel: string;
  copyrightText: string;
}

export interface StatHighlight {
  value: string;
  label: string;
  detail: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  enabled: boolean;
}

export interface MiniSlideItem {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  imageUrl: string;
  link: string;
  iconKey: CategoryIconKey;
  enabled: boolean;
}

export interface VideoSlideItem {
  id: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  thumbnailUrl: string;
  enabled: boolean;
}

export interface HomeSlidersConfig {
  showHeroSlider: boolean;
  heroAutoplay: boolean;
  heroIntervalSec: number;
  heroSlides: HeroSlide[];
  showTopProductsSlider: boolean;
  topProductsHeading: string;
  topProductsSubheading: string;
  topProductsAutoplay: boolean;
  topProductsSlides: MiniSlideItem[];
  showCategoriesSlider: boolean;
  categoriesSliderHeading: string;
  categoriesSliderSubheading: string;
  categoriesSliderAutoplay: boolean;
  showVideoSlider: boolean;
  videoSliderHeading: string;
  videoSliderSubheading: string;
  videoSliderAutoplay: boolean;
  videoSliderIntervalSec: number;
  videoSlides: VideoSlideItem[];
}

export interface HomePageContent {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  highlights: StatHighlight[];
  sliders?: HomeSlidersConfig;
  featuredCategoriesHeading: string;
  featuredCategoriesSubheading: string;
  whyChooseHeading: string;
  whyChooseSubheading: string;
  whyChoosePoints: ProcessStep[];
  ctaHeading: string;
  ctaSubheading: string;
  ctaButtonText: string;
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface AboutPageContent {
  heroHeading: string;
  heroSubheading: string;
  storyTitle: string;
  storyParagraphs: string[];
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  valuesHeading: string;
  values: ValueItem[];
  complianceTitle: string;
  complianceText: string;
  coverageHeading: string;
  coverageAreas: string[];
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  details: string[];
  highlight?: string;
}

export interface ServicesPageContent {
  heroHeading: string;
  heroSubheading: string;
  processHeading: string;
  processSubheading: string;
  processSteps: ProcessStep[];
  items: ServiceItem[];
  bottomNote: string;
}

export interface ContactHourRow {
  days: string;
  hours: string;
}

export interface ContactPageContent {
  heroHeading: string;
  heroSubheading: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  addressNote: string;
  latitude: number;
  longitude: number;
  phone: string;
  secondaryPhone: string;
  email: string;
  salesEmail: string;
  hours: ContactHourRow[];
  pickupNote: string;
  directionsNote: string;
  googleMapsUrl: string;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  imageUrl: string;
  iconKey: CategoryIconKey;
  sortOrder: number;
  featured: boolean;
}

export type ProductAvailability = 'in_stock' | 'low_stock' | 'call_ahead';

export interface ProductItem {
  id: string;
  categoryId: string;
  sku: string;
  name: string;
  brand: string;
  packSize: string;
  description: string;
  imageUrl: string;
  availability: ProductAvailability;
  featured: boolean;
  isNew: boolean;
}

export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  serviceArea: string;
  priceRange: string;
  openingHoursSchema: string;
  ogImageUrl: string;
}

export type SocialPlatformKey =
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'x'
  | 'linkedin'
  | 'whatsapp';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatformKey;
  label: string;
  url: string;
  enabled: boolean;
}

export interface SocialConfig {
  showIcons: boolean;
  showInFooter: boolean;
  showInContact: boolean;
  links: SocialLinkItem[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  enabled: boolean;
}

export interface FaqConfig {
  showSection: boolean;
  heading: string;
  subheading: string;
  items: FaqItem[];
}

export interface LegalSection {
  id: string;
  heading: string;
  body: string;
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export interface LegalConfig {
  privacyPolicy: LegalDocument;
  termsAndConditions: LegalDocument;
  cookiePolicy: LegalDocument;
}

export interface TeamFounder {
  showFounder: boolean;
  name: string;
  role: string;
  photoUrl: string;
  quote: string;
  bio: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  enabled: boolean;
}

export interface TeamConfig {
  heroHeading: string;
  heroSubheading: string;
  founder: TeamFounder;
  showTeamSection: boolean;
  teamHeading: string;
  teamSubheading: string;
  members: TeamMember[];
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: string;
  linkText: string;
  linkUrl: string;
}

export interface NewArrivalsConfig {
  showSection: boolean;
  heading: string;
  subheading: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
  openInNewTab?: boolean;
}

export interface NavigationConfig {
  headerLinks: NavLinkItem[];
  footerLinks: NavLinkItem[];
  legalLinks: NavLinkItem[];
}

export interface SiteData {
  general: SiteGeneral;
  home: HomePageContent;
  about: AboutPageContent;
  services: ServicesPageContent;
  contact: ContactPageContent;
  categories: CategoryItem[];
  products: ProductItem[];
  seo: SeoConfig;
  social?: SocialConfig;
  faq?: FaqConfig;
  legal?: LegalConfig;
  team?: TeamConfig;
  announcement?: AnnouncementConfig;
  newArrivals?: NewArrivalsConfig;
  navigation?: NavigationConfig;
  updatedAt: string;
}

export type InquiryStatus = 'new' | 'contacted' | 'archived';

export type InquiryEmailStatus = 'sent' | 'not_configured' | 'failed';

export interface InquiryItem {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  inquiryType: string;
  productRef: string;
  message: string;
  ageConfirmed: boolean;
  status: InquiryStatus;
  createdAt: string;
  emailStatus?: InquiryEmailStatus;
  emailSentAt?: string;
  emailError?: string;
}

export interface EmailConfigStatus {
  configured: boolean;
  recipient: string;
  host: string;
  sender: string;
}

export interface AdminStatusResponse {
  configured: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
}
