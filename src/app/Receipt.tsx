import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { financeApi } from '../services/api';
import { useAppContext } from '../context/AppContext';
import { IReceipt, IInvoice } from '../types/finance';

const ReceiptApp = forwardRef((props, ref) => {
  const { user } = useAppContext();
  const [receipts, setReceipts] = useState<IReceipt[]>([]);
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    invoiceId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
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
      const [receiptsData, invoicesData] = await Promise.all([
        financeApi.getReceipts({ appId: user.appId }),
        financeApi.getInvoices({ appId: user.appId })
      ]);
      setReceipts(receiptsData);
      setInvoices(invoicesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setShowModal(true);
    setFormData({
      invoiceId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      paymentMethod: 'bank_transfer'
    });
  };

  useImperativeHandle(ref, () => ({
    openModal
  }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user?.appId || !formData.invoiceId) {
      alert('Vui lòng chọn hóa đơn');
      return;
    }

    try {
      const invoice = invoices.find(inv => (inv._id || inv.id) === formData.invoiceId);
      if (!invoice) {
        alert('Không tìm thấy hóa đơn');
        return;
      }

      const newReceipt = await financeApi.createReceipt({
        appId: user.appId,
        invoiceId: formData.invoiceId,
        amount: Number(formData.amount),
        paymentMethod: formData.paymentMethod,
        date: formData.date,
        description: formData.description,
      });

      setReceipts([...receipts, newReceipt]);
      
      // Reload invoices to get updated paid/remaining amounts
      const updatedInvoices = await financeApi.getInvoices({ appId: user.appId });
      setInvoices(updatedInvoices);
      
      setShowModal(false);
      // Reset form
      setFormData({
        invoiceId: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        paymentMethod: 'bank_transfer'
      });
    } catch (error) {
      console.error('Error creating receipt:', error);
      alert('Có lỗi xảy ra khi tạo phiếu thu. Vui lòng thử lại.');
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ngày thu</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Hóa đơn liên kết</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Số tiền</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Đang tải...
                </td>
              </tr>
            ) : receipts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Chưa có phiếu thu nào
                </td>
              </tr>
            ) : (
              receipts.map(receipt => {
                const receiptId = receipt._id || receipt.id;
                const receiptDate = typeof receipt.date === 'string' ? receipt.date : receipt.date?.toISOString().split('T')[0] || '';
                const invoice = invoices.find(inv => (inv._id || inv.id) === receipt.invoiceId);
                return (
                  <tr key={receiptId} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{receiptDate}</td>
                    <td className="px-4 py-3 text-sm">{invoice?.customerName || receipt.customerName || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-right text-green-600">{receipt?.amount?.toLocaleString('vi-VN')}đ</td>
                    <td className="px-4 py-3 text-sm">{receipt.description || receipt.notes || ''}</td>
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
              <h3 className="text-xl font-semibold">Tạo phiếu thu mới</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Hóa đơn</label>
                <select
                  required
                  value={formData.invoiceId}
                  onChange={(e) => setFormData({...formData, invoiceId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Chọn hóa đơn --</option>
                  {invoices.filter(inv => inv.status !== 'paid').map(invoice => {
                    const invoiceId = invoice._id || invoice.id;
                    return (
                      <option key={invoiceId} value={invoiceId}>
                        {invoice.customerName} - Còn nợ: {invoice?.remaining?.toLocaleString('vi-VN')}đ
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Phương thức thanh toán</label>
                <select
                  required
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Số tiền</label>
                <input
                  type="number"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="text-sm text-gray-500">{Number(formData.amount)?.toLocaleString('vi-VN')}đ</span>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ngày thu</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

ReceiptApp.displayName = 'ReceiptApp';

export default ReceiptApp;
