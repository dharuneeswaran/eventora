
import { Link } from 'react-router-dom'
import { CreditCard } from 'lucide-react'

function Payment() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <div className="bg-[#1F2937] border border-[#374151] rounded-2xl shadow-sm p-8 max-w-lg w-full text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-violet-500/15 text-violet-300"><CreditCard size={28} /></div>

        <h1 className="text-3xl font-bold text-purple-800">
          Payment Management
        </h1>

        <p className="text-gray-600 mt-4">
          Online payment integration is coming soon.
          Your bookings will remain pending until a payment
          gateway is integrated and payment is verified.
        </p>

        <Link
          to="/bookings"
          className="inline-block bg-purple-700 text-white px-7 py-3 rounded-lg mt-7">
          View My Bookings
        </Link>
      </div>
    </div>
  )
}

export default Payment