import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { financeApi } from '../services/api';
import { useAppContext } from '../context/AppContext';
import { IExpense } from '../types/finance';

const ExpenseApp = forwardRef((props, ref) => {
  const { user } = useAppContext();
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [loading, setLoading] = useState(false);
  const [expenseCategories] = useState([
    'Văn phòng phẩm',
    'Tiền thuê',
    'Điện nước',
    'Lương nhân viên',
    'Marketing',
    'Vận chuyển',
    'Bảo trì',
    'Công cụ & Phần mềm',
    'Đào tạo',
    'Du lịch công tác',
    'Khác'
  ]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vendor: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    category: '',
    description: '',
    status: 'pending' as 'pending' | 'paid',
    paymentMethod: 'bank_transfer' as 'cash' | 'bank_transfer' | 'credit_card' | 'check' | 'other'
  });

  useEffect(() => {
    if (user?.appId) {
      loadData();
    }
  }, [user?.appId]);

  const loadData = async () => {
    if (!user?.appId) return;
    setLoading(true);
    try {
      const data = await financeApi.getExpenses({ appId: user.appId });
      setExpenses(data);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setShowModal(true);
    setFormData({
      vendor: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      category: '',
      description: '',
      status: 'pending',
      paymentMethod: 'bank_transfer'
    });
  };

  useImperativeHandle(ref, () => ({
    openModal
  }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user?.appId) {
      alert('Không tìm thấy thông tin ứng dụng');
      return;
    }

    try {
      const newExpense = await financeApi.createExpense({
        appId: user.appId,
        vendor: formData.vendor,
        amount: Number(formData.amount),
        category: formData.category,
        status: formData.status,
        paymentMethod: formData.paymentMethod,
        date: formData.date,
        dueDate: formData.dueDate || undefined,
        description: formData.description,
      });

      setExpenses([...expenses, newExpense]);
      setShowModal(false);
      // Reset form
      setFormData({
        vendor: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: '',
        category: '',
        description: '',
        status: 'pending',
        paymentMethod: 'bank_transfer'
      });
    } catch (error) {
      console.error('Error creating expense:', error);
      alert('Có lỗi xảy ra khi tạo phiếu chi. Vui lòng thử lại.');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'paid': return 'Đã thanh toán';
      case 'pending': return 'Chưa thanh toán';
      default: return status;
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nhà cung cấp</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Danh mục</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ngày tạo</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Hạn thanh toán</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Số tiền</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Trạng thái</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Đang tải...
                </td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Chưa có phiếu chi nào
                </td>
              </tr>
            ) : (
              expenses.map(expense => {
                const expenseId = expense._id || expense.id;
                const expenseDate = typeof expense.date === 'string' ? expense.date : expense.date?.toISOString().split('T')[0] || '';
                const dueDate = expense.dueDate ? (typeof expense.dueDate === 'string' ? expense.dueDate : expense.dueDate?.toISOString().split('T')[0] || '') : '';
                return (
                  <tr key={expenseId} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{expense.vendor}</td>
                    <td className="px-4 py-3 text-sm">{expense.category}</td>
                    <td className="px-4 py-3 text-sm">{expenseDate}</td>
                    <td className="px-4 py-3 text-sm">{dueDate}</td>
                    <td className="px-4 py-3 text-sm text-right text-red-600">{expense.amount?.toLocaleString('vi-VN')}đ</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(expense.status)}`}>
                        {getStatusText(expense.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{expense.description || expense.notes || ''}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold">Tạo phiếu chi mới</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Nhà cung cấp</label>
                <input
                  type="text"
                  required
                  value={formData.vendor}
                  onChange={(e) => setFormData({...formData, vendor: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Tên nhà cung cấp"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Danh mục chi phí</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {expenseCategories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Số tiền</label>
                <input
                  type="number"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
                <span className="text-sm text-gray-500">{Number(formData.amount)?.toLocaleString('vi-VN')}đ</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ngày tạo</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hạn thanh toán</label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái thanh toán</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value as 'pending' | 'paid'})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="pending">Chưa thanh toán</option>
                  <option value="paid">Đã thanh toán</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Phương thức thanh toán</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({...formData, paymentMethod: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="cash">Tiền mặt</option>
                  <option value="bank_transfer">Chuyển khoản</option>
                  <option value="credit_card">Thẻ tín dụng</option>
                  <option value="check">Séc</option>
                  <option value="other">Khác</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Mô tả chi tiết..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
});

ExpenseApp.displayName = 'ExpenseApp';

export default ExpenseApp;
