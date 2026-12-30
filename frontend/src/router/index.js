import { createRouter, createWebHistory } from 'vue-router'
import { DASHBOARD_BY_ROLE, useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: 'Home - DUHAHE.ONLINE', requiresAuth: false },
  },
  {
    path: '/shop',
    name: 'Shop',
    component: () => import('@/views/Shop.vue'),
    meta: { title: 'Shop - DUHAHE.ONLINE', requiresAuth: false },
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetail.vue'),
    meta: { title: 'Product - DUHAHE.ONLINE', requiresAuth: false },
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('@/views/Cart.vue'),
    meta: { title: 'Cart - DUHAHE.ONLINE', requiresAuth: false },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: 'Login - DUHAHE.ONLINE', requiresGuest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: 'Register - DUHAHE.ONLINE', requiresGuest: true },
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/ForgotPassword.vue'),
    meta: { title: 'Forgot Password - DUHAHE.ONLINE', requiresGuest: true },
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/ResetPassword.vue'),
    meta: { title: 'Reset Password - DUHAHE.ONLINE', requiresGuest: true },
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('@/views/Checkout.vue'),
    meta: { title: 'Checkout - DUHAHE.ONLINE', requiresAuth: true },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    redirect: () => {
      const auth = useAuthStore()
      return DASHBOARD_BY_ROLE[auth.userRole] || '/login'
    },
  },
  {
    path: '/customer',
    name: 'CustomerDashboard',
    component: () => import('@/views/customer/Dashboard.vue'),
    meta: { title: 'Dashboard - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/orders',
    name: 'CustomerOrders',
    component: () => import('@/views/customer/Orders.vue'),
    meta: { title: 'Orders - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/orders/:id',
    name: 'CustomerOrderDetail',
    component: () => import('@/views/customer/OrderDetail.vue'),
    meta: { title: 'Order Details - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/addresses',
    name: 'CustomerAddresses',
    component: () => import('@/views/customer/Addresses.vue'),
    meta: { title: 'Addresses - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/wishlist',
    name: 'CustomerWishlist',
    component: () => import('@/views/customer/Wishlist.vue'),
    meta: { title: 'Wishlist - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/reviews',
    name: 'CustomerReviews',
    component: () => import('@/views/customer/Reviews.vue'),
    meta: { title: 'Reviews - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/customer/settings',
    name: 'CustomerSettings',
    component: () => import('@/views/customer/Settings.vue'),
    meta: { title: 'Settings - DUHAHE.ONLINE', requiresAuth: true, role: 'customer' },
  },
  {
    path: '/seller',
    name: 'SellerDashboard',
    component: () => import('@/views/seller/Dashboard.vue'),
    meta: { title: 'Seller Dashboard - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/products',
    name: 'SellerProducts',
    component: () => import('@/views/seller/Products.vue'),
    meta: { title: 'Products - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/products/add',
    name: 'SellerAddProduct',
    component: () => import('@/views/seller/AddProduct.vue'),
    meta: { title: 'Add Product - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/products/:id/edit',
    name: 'SellerEditProduct',
    component: () => import('@/views/seller/EditProduct.vue'),
    meta: { title: 'Edit Product - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/orders',
    name: 'SellerOrders',
    component: () => import('@/views/seller/Orders.vue'),
    meta: { title: 'Orders - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/store',
    name: 'SellerStore',
    component: () => import('@/views/seller/Store.vue'),
    meta: { title: 'Store - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/sales',
    name: 'SellerSales',
    component: () => import('@/views/seller/Sales.vue'),
    meta: { title: 'Sales - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/seller/notifications',
    name: 'SellerNotifications',
    component: () => import('@/views/seller/Notifications.vue'),
    meta: { title: 'Notifications - DUHAHE.ONLINE', requiresAuth: true, role: 'seller' },
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { title: 'Admin Dashboard - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/customers',
    name: 'AdminCustomers',
    component: () => import('@/views/admin/Customers.vue'),
    meta: { title: 'Customers - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/sellers',
    name: 'AdminSellers',
    component: () => import('@/views/admin/Sellers.vue'),
    meta: { title: 'Sellers - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/products',
    name: 'AdminProducts',
    component: () => import('@/views/admin/Products.vue'),
    meta: { title: 'Products - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/orders',
    name: 'AdminOrders',
    component: () => import('@/views/admin/Orders.vue'),
    meta: { title: 'Orders - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/payments',
    name: 'AdminPayments',
    component: () => import('@/views/admin/Payments.vue'),
    meta: { title: 'Payments - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/reports',
    name: 'AdminReports',
    component: () => import('@/views/admin/Reports.vue'),
    meta: { title: 'Reports - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/admin/settings',
    name: 'AdminSettings',
    component: () => import('@/views/admin/Settings.vue'),
    meta: { title: 'Settings - DUHAHE.ONLINE', requiresAuth: true, role: 'admin' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: 'Page Not Found - DUHAHE.ONLINE' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

router.beforeEach((to, from) => {
  document.title = to.meta.title || 'DUHAHE.ONLINE'
  const auth = useAuthStore()
  auth.load()

  if (to.meta.requiresGuest && auth.isAuthenticated) {
    return { path: auth.dashboardPath, replace: true }
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'Login', query: { redirect: to.fullPath }, replace: true }
  }

  if (to.meta.role && auth.isAuthenticated && auth.userRole !== to.meta.role) {
    return { path: auth.dashboardPath, replace: true }
  }

  return true
})

if (typeof window !== 'undefined') {
  window.addEventListener('duhahe:unauthorized', () => {
    const auth = useAuthStore()
    auth.clearAuth()
    if (router.currentRoute.value.meta.requiresAuth) {
      router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    }
  })
}

export default router
