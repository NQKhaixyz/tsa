import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-primary-700">TSA Master</h1>
        <div className="space-x-4">
          <Link href="/login" className="px-4 py-2 text-primary-600 hover:text-primary-800 font-medium">Đăng nhập</Link>
          <Link href="/register" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium">Đăng ký</Link>
        </div>
      </header>
      <main className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">Luyện thi TSA & HSA</h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Hệ thống luyện thi thông minh với phân tích điểm yếu, theo dõi tiến độ và đề thi chất lượng.
        </p>
        <div className="space-x-4">
          <Link href="/register" className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg text-lg font-medium hover:bg-primary-700">Bắt đầu ngay</Link>
          <Link href="/exams" className="inline-block px-8 py-3 border-2 border-primary-600 text-primary-600 rounded-lg text-lg font-medium hover:bg-primary-50">Xem đề thi</Link>
        </div>
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-3xl mb-3">Đề thi chất lượng</div>
            <p className="text-gray-600">Ngân hàng đề thi TSA & HSA được biên soạn bởi đội ngũ chuyên gia</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-3xl mb-3">Phân tích thông minh</div>
            <p className="text-gray-600">Biết chính xác điểm yếu của bạn và nhận gợi ý ôn tập hiệu quả</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-3xl mb-3">Theo dõi tiến độ</div>
            <p className="text-gray-600">Biểu đồ tiến bộ theo thời gian, so sánh kết quả qua từng lần thi</p>
          </div>
        </div>
      </main>
    </div>
  )
}
