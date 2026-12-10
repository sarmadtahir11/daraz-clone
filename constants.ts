
export const UI_STYLES = {
  // Common styles
  page: "min-h-screen bg-gray-100 text-gray-800",
  container: "mx-auto max-w-7xl px-4 sm:px-6",
  section: "mt-10",
  heading: "mb-5 text-2xl font-bold text-gray-800",
  mutedText: "text-sm text-gray-500",

  input:
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200",

  card:
    "overflow-hidden rounded-lg bg-white shadow-sm transition duration-200 hover:shadow-md",

  productImage:
    "flex h-40 items-center justify-center bg-gray-50",

  productImageContent: "h-full w-full object-contain",
  productContent: "p-3",
  productName: "font-medium",
  placeholderIcon: "text-6xl",
  price: "mt-2 font-bold text-orange-600",
  category: "mt-1 text-sm text-gray-500",

  errorText: "text-red-500",
  emptyText: "col-span-full text-gray-600",

  footer: "mt-12 bg-gray-800 px-6 py-6 text-center text-white",

  // Loading
  loading:
    "flex min-h-screen items-center justify-center bg-gray-100 text-gray-800",

  // Cart styles
  cartEmpty:
    "rounded-lg bg-white p-10 text-center shadow-sm",

  cartItem:
    "flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-5 shadow-sm",

  cartProductImage:
    "flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded bg-blue-100",

  cartProductImageContent: "h-full w-full object-contain",
  cartProductName: "font-semibold",
  cartQuantityControls: "flex items-center gap-3",
  cartQuantity: "font-semibold",
  cartItemDetails: "text-right",
  cartItemPrice: "font-bold",

  cartSummary: "h-fit rounded-lg bg-white p-6 shadow-sm",
  cartSummaryRow: "mt-5 flex justify-between",
  cartSummaryTotal:
    "mt-4 flex justify-between border-t border-gray-200 pt-4",

  cartTotalLabel: "font-semibold text-gray-800",
  cartTotalPrice: "font-bold text-orange-600",

  removeButton:
    "mt-2 text-sm text-red-500 hover:text-red-700",

  clearCartButton:
    "text-sm font-medium text-red-500 hover:text-red-700",

  // Admin styles
  adminPage: "min-h-screen bg-gray-100 p-8",
  adminContainer: "mx-auto max-w-5xl",

  adminFormCard: "mb-10 rounded-xl bg-white p-6 shadow",
  adminListCard: "rounded-xl bg-white p-6 shadow",

  adminProduct:
    "flex flex-col justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center",

  adminProductInfo: "flex items-center gap-4",
  adminProductImage: "h-16 w-16 rounded-lg object-contain",
  adminProductName: "font-semibold text-gray-900",
  adminProductCategory: "text-sm text-gray-600",
  adminProductPrice: "font-medium text-orange-600",
  adminActions: "flex gap-2",

  adminMessage:
    "mb-5 rounded-lg bg-white p-4 text-sm font-medium text-gray-700",

  adminTextarea:
    "w-full rounded-lg border border-gray-300 p-3 text-gray-900",

  adminLabel:
    "mb-1 block text-sm font-medium text-gray-700",

  adminError: "mt-1 text-sm text-red-500",
  adminLoading: "text-gray-600",
  adminEmpty: "text-gray-600",

  // Checkout styles
  checkoutPage: "min-h-screen bg-gray-100 px-4 py-10 text-gray-800",
  checkoutContainer: "mx-auto max-w-5xl",
  checkoutTitle: "mb-8 text-3xl font-bold text-gray-900",
  checkoutGrid: "grid gap-8 md:grid-cols-2",

  checkoutForm: "rounded-lg bg-white p-6 shadow",
  checkoutSectionTitle:
    "mb-6 text-xl font-semibold text-gray-900",

  checkoutField: "mb-4",
  checkoutLastField: "mb-6",

  checkoutTextareaLabel:
    "mb-2 block font-medium text-gray-700",

  checkoutTextarea:
    "w-full rounded border border-gray-300 p-3 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none",

  checkoutError: "text-sm text-red-500",
  checkoutMessage: "mt-4 text-center text-red-600",

  checkoutSummaryItem:
    "mb-4 flex justify-between gap-3 border-b border-gray-200 pb-3",

  checkoutItemName: "font-medium text-gray-900",
  checkoutItemQuantity: "text-sm text-gray-600",
  checkoutItemPrice: "font-semibold text-gray-900",
  checkoutPayment: "mt-4 text-sm text-gray-600",

  checkoutSuccessWrapper:
    "flex min-h-screen items-center justify-center bg-gray-100 px-4",

  checkoutSuccessCard:
    "w-full max-w-lg rounded-lg bg-white p-8 text-center shadow",

  checkoutSuccessTitle:
    "text-2xl font-bold text-green-600",

  checkoutSuccessText: "mt-4 text-gray-700",
  checkoutOrderId: "mt-3 break-all text-sm text-gray-600",
  checkoutSuccessPayment: "mt-3 font-medium text-gray-800",

  checkoutEmpty:
    "min-h-screen bg-gray-100 p-10 text-center text-gray-800",

  checkoutEmptyTitle: "text-2xl font-bold",
  checkoutEmptyLink: "mt-4 inline-block text-orange-600",

  // Product details styles
  productDetailsPage: "min-h-screen bg-gray-100 p-8",

  productDetailsContainer:
    "mx-auto grid max-w-5xl gap-8 rounded-lg bg-white p-8 shadow md:grid-cols-2",

  productDetailsImage:
    "flex h-80 items-center justify-center overflow-hidden rounded-lg bg-blue-100",

  productDetailsImageContent:
    "h-full w-full object-contain",

  productDetailsPlaceholder: "text-8xl",
  productDetailsInfo: "",
  productDetailsTitle: "text-3xl font-bold text-gray-800",
  productDetailsPrice: "mt-4 text-2xl font-bold text-orange-600",
  productDetailsCategory: "mt-2 text-sm text-gray-500",
  productDetailsDescription: "mt-6 text-gray-600",
  productDetailsError: "p-8 text-gray-800",
};

export const LAYOUT_STYLES = {
  // Header
  header: "bg-orange-500 px-4 py-4 text-white",

  headerInner:
    "mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4",

  logo: "text-3xl font-bold",

  search:
    "w-full rounded-md bg-white px-4 py-3 text-gray-800 outline-none md:w-1/2",

  navLinks: "flex items-center gap-5 font-medium",
  navLink: "font-medium hover:text-orange-100",

  // Home page
  main: "mx-auto max-w-7xl px-4 py-8 sm:px-6",

  hero: "rounded-xl bg-orange-100 px-8 py-12",
  heroTitle: "text-3xl font-bold text-orange-600",
  heroText: "mt-3 text-gray-600",
  heroButton: "mt-6",

  categoryGrid: "grid grid-cols-2 gap-4",

  productsGrid:
    "grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",

  showAllButton: "mt-4 text-sm",

  // Cart page
  cartHeader: "bg-orange-500 px-6 py-5 text-white",

  cartHeaderInner:
    "mx-auto flex max-w-7xl items-center justify-between",

  cartMain: "mx-auto max-w-7xl px-6 py-8",
  cartGrid: "grid gap-8 md:grid-cols-3",
  cartProducts: "space-y-4 md:col-span-2",
  cartProductInfo: "flex items-center gap-4",

  cartQuantityButton:
    "rounded bg-gray-200 px-3 py-1 hover:bg-gray-300",

  cartSummaryTitle: "text-xl font-bold",

  // Admin page
  adminHeader:
    "mb-8 flex flex-wrap items-center justify-between gap-4",

  adminTitle: "mb-2 text-3xl font-bold text-gray-900",
  adminSubtitle: "text-gray-600",

  adminSectionTitle:
    "mb-6 text-xl font-semibold text-gray-900",

  adminForm: "space-y-4",
  adminFormActions: "flex flex-wrap gap-3",
};

export const BUTTON_STYLES = {
  primary:
    "rounded-md bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600",

  secondary:
    "rounded-md border border-orange-500 px-5 py-2 font-medium text-orange-600 transition hover:bg-orange-50",

  link: "font-medium text-orange-600 hover:underline",

  categoryActive:
    "rounded-lg bg-orange-500 p-5 text-center font-medium text-white shadow-sm",

  categoryInactive:
    "rounded-lg bg-white p-5 text-center font-medium text-gray-800 shadow-sm",

  addToCart:
    "mt-3 w-full rounded bg-orange-500 py-2 text-sm font-medium text-white transition hover:bg-orange-600",

  shopNow:
    "mt-6 inline-block rounded-md bg-orange-500 px-6 py-3 text-white hover:bg-orange-600",

  checkout:
    "mt-6 w-full rounded-md bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600",

  adminLogout:
    "rounded-lg bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600 disabled:opacity-50",

  adminSubmit:
    "rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50",

  adminCancel:
    "rounded-lg bg-gray-500 px-6 py-3 font-semibold text-white hover:bg-gray-600",

  adminEdit:
    "rounded-lg bg-blue-500 px-5 py-2 font-medium text-white hover:bg-blue-600",

  adminDelete:
    "rounded-lg bg-red-500 px-5 py-2 font-medium text-white hover:bg-red-600 disabled:opacity-50",
};

export const FORM_STYLES = {
  wrapper:
    "flex min-h-screen items-center justify-center p-4",

  card:
    "w-full max-w-md rounded-xl bg-white p-8 shadow-lg",

  title:
    "mb-2 text-center text-3xl font-bold text-gray-900",

  subtitle:
    "mb-6 text-center text-gray-600",

  form: "space-y-4",

  message: "text-center text-sm text-blue-700",

  footer: "mt-6 text-center text-sm text-gray-700",

  link: "font-semibold text-orange-600 hover:underline",

  submitButton: "w-full disabled:opacity-50",
};

// Root layout styles
export const ROOT_STYLES = {
  html: "h-full antialiased",
  body: "flex min-h-full flex-col",
};
