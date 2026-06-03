import axios from 'axios'

const GATEWAY = 'http://localhost:8080'

axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

axios.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) { localStorage.clear(); window.location.href = '/login' }
  return Promise.reject(err)
})

// Auth
export const login    = (data) => axios.post(`${GATEWAY}/api/auth/login`, data)
export const register = (data) => axios.post(`${GATEWAY}/api/auth/register`, data)

// Wallet
export const getWallet    = (userId) => axios.get(`${GATEWAY}/api/wallets/${userId}`)
export const getBalance   = (userId) => axios.get(`${GATEWAY}/api/wallets/${userId}/balance`)
export const addMoney     = (userId, amount) => axios.put(`${GATEWAY}/api/wallets/${userId}/add`, { amount })
export const createWallet = (userId) => axios.post(`${GATEWAY}/api/wallets/create/${userId}`)

// Transactions
export const transfer        = (data) => axios.post(`${GATEWAY}/api/transactions/transfer`, data)
export const merchantPayment = (data) => axios.post(`${GATEWAY}/api/transactions/payment`, data)
export const getHistory      = (userId) => axios.get(`${GATEWAY}/api/transactions/history/${userId}`)

// Phone Transfer — goes through gateway to transaction service
export const transferByPhone = (data) => axios.post(`${GATEWAY}/api/transactions/phone/transfer`, data)

// Mobile Recharge
export const mobileRecharge = (data) => axios.post(`${GATEWAY}/api/transactions/payment`, {
  userId: data.userId, merchantId: 4, amount: data.amount,
  merchantName: data.operator, description: `Mobile Recharge - ${data.mobile} - ${data.plan}`
})

// Razorpay
export const razorpayCreateOrder = (data) => axios.post(`${GATEWAY}/api/razorpay/create-order`, data)
export const razorpayVerify      = (data) => axios.post(`${GATEWAY}/api/razorpay/verify`, data)

// Admin
export const updateProfile = (userId, data) => axios.put(`${GATEWAY}/api/users/${userId}/profile`, data)

export const adminGetAllUsers         = () => axios.get(`${GATEWAY}/api/admin/users`)
export const adminGetUserStats        = () => axios.get(`${GATEWAY}/api/admin/stats`)
export const adminDisableUser         = (id) => axios.put(`${GATEWAY}/api/admin/users/${id}/disable`)
export const adminEnableUser          = (id) => axios.put(`${GATEWAY}/api/admin/users/${id}/enable`)
export const adminGetAllWallets       = () => axios.get(`${GATEWAY}/api/admin/wallets/all`)
export const adminGetWalletStats      = () => axios.get(`${GATEWAY}/api/admin/wallets/stats`)
export const adminGetAllTransactions  = () => axios.get(`${GATEWAY}/api/admin/transactions/all`)
export const adminGetTransactionStats = () => axios.get(`${GATEWAY}/api/admin/transactions/stats`)
