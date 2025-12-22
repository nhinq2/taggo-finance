import React, { useState, useEffect, useRef } from 'react';
import { Plus, Receipt, DollarSign, Calendar, FileText, Package, TrendingUp } from 'lucide-react';
import { financeApi } from '../services/api';
import { useAppContext } from '../context/AppContext';
import InvoiceApp from './Invoice';
import ReceiptApp from './Receipt';
import ExpenseApp from './Expense';
import Account from '../base/Account';
const FinanceApp = () => {
  const { user } = useAppContext();
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    remaining: 0,
    totalExpenses: 0,
    paidExpenses: 0,
    pendingExpenses: 0,
    profit: 0,
    totalDebt: 0
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('invoices');
  const invoiceRef = useRef(null);
  const receiptRef = useRef(null);
  const expenseRef = useRef(null);

  useEffect(() => {
    if (user?.appId) {
      loadStats();
    }
  }, [user?.appId, activeTab]);

  const loadStats = async () => {
    if (!user?.appId) return;
    setLoading(true);
    try {
      const statistics = await financeApi.getStatistics({ appId: user.appId });
      setStats({
        total: statistics.totalRevenue || 0,
        paid: statistics.paidRevenue || 0,
        remaining: statistics.remainingRevenue || 0,
        totalExpenses: statistics.totalExpenses || 0,
        paidExpenses: statistics.paidExpenses || 0,
        pendingExpenses: statistics.pendingExpenses || 0,
        profit: statistics.profit || 0,
        totalDebt: statistics.totalDebt || 0
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClick = () => {
    if (activeTab === 'invoices' && invoiceRef.current) {
      (invoiceRef.current as any).openModal();
    } else if (activeTab === 'receipts' && receiptRef.current) {
      (receiptRef.current as any).openModal();
    } else if (activeTab === 'expenses' && expenseRef.current) {
      (expenseRef.current as any).openModal();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 max-w-6xl mx-auto">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản Lý Hóa Đơn</h1>
            <p className="text-gray-600">Theo dõi doanh thu và công nợ</p>
          </div>
          <Account />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng doanh thu</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total.toLocaleString('vi-VN')}đ</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã thu</p>
                <p className="text-2xl font-bold text-green-600">{stats.paid.toLocaleString('vi-VN')}đ</p>
              </div>
              <DollarSign className="w-10 h-10 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Còn phải thu</p>
                <p className="text-2xl font-bold text-orange-600">{stats.remaining.toLocaleString('vi-VN')}đ</p>
              </div>
              <Calendar className="w-10 h-10 text-orange-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng chi phí</p>
                <p className="text-2xl font-bold text-red-600">{stats.totalExpenses.toLocaleString('vi-VN')}đ</p>
              </div>
              <FileText className="w-10 h-10 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã chi</p>
                <p className="text-2xl font-bold text-red-600">{stats.paidExpenses.toLocaleString('vi-VN')}đ</p>
              </div>
              <DollarSign className="w-10 h-10 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Còn phải chi</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pendingExpenses.toLocaleString('vi-VN')}đ</p>
              </div>
              <Calendar className="w-10 h-10 text-orange-500" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-100">Lợi nhuận thực</p>
                <p className={`text-2xl font-bold ${stats.profit >= 0 ? 'text-white' : 'text-yellow-200'}`}>
                  {stats.profit.toLocaleString('vi-VN')}đ
                </p>
                <p className="text-xs text-purple-200 mt-1">Đã thu - Đã chi</p>
              </div>
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-100 mb-1">Tổng nợ phải thanh toán</p>
              <p className="text-3xl font-bold text-white mb-2">{stats.totalDebt.toLocaleString('vi-VN')}đ</p>
              <div className="flex gap-6 text-sm text-amber-100">
                <span>• Nợ khách hàng chưa trả: {stats.remaining.toLocaleString('vi-VN')}đ</span>
                <span>• Nợ công ty chưa chi: {stats.pendingExpenses.toLocaleString('vi-VN')}đ</span>
              </div>
            </div>
            <Receipt className="w-12 h-12 text-white" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('invoices')}
                className={`px-6 py-3 font-medium ${activeTab === 'invoices' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
              >
                <Receipt className="inline-block w-5 h-5 mr-2" />
                Hóa đơn
              </button>
              <button
                onClick={() => setActiveTab('receipts')}
                className={`px-6 py-3 font-medium ${activeTab === 'receipts' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
              >
                <DollarSign className="inline-block w-5 h-5 mr-2" />
                Phiếu thu
              </button>
              <button
                onClick={() => setActiveTab('expenses')}
                className={`px-6 py-3 font-medium ${activeTab === 'expenses' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
              >
                <FileText className="inline-block w-5 h-5 mr-2" />
                Phiếu chi
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {activeTab === 'invoices' && 'Danh sách hóa đơn'}
                {activeTab === 'receipts' && 'Danh sách phiếu thu'}
                {activeTab === 'expenses' && 'Danh sách phiếu chi'}
              </h2>
              <button
                onClick={handleCreateClick}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
              >
                <Plus className="w-5 h-5 mr-2" />
                Thêm mới
              </button>
            </div>

            {activeTab === 'invoices' && (
              <InvoiceApp ref={invoiceRef} />
            )}

            {activeTab === 'receipts' && (
              <ReceiptApp ref={receiptRef} />
            )}

            {activeTab === 'expenses' && (
              <ExpenseApp ref={expenseRef} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceApp;